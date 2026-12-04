import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { HEADERS, OPERATIONS, pathFor } from '../contract.js';
import { ConfigurationError, EvvaError, NetworkError, ServerError } from '../errors.js';
import type { HttpClient } from '../http/httpClient.js';
import { fullJitterDelay, linkSignals, sleep, uuidv4 } from '../internal/util.js';
import { paginateOperation, type PageItem, type Paginator } from '../pagination.js';
import { redactUrl, safeLogger, type Logger } from '../redact.js';
import type { FetchGrant, FinalizeResult, MediaLibrary, MultipartUploadLayout, SinglePartUploadTarget, UploadSession } from '../types.js';
import type { CallOptions, QueryParams, RequestBody, ResponseBody } from '../operations.js';
import { waitFor, type WaitForOptions } from '../poll.js';
import { Resource, callOptions, invokeOperation } from './base.js';
import { ProviderAssetsResource } from './chat.js';

/** Terminal states of `getMediaAssetStatuses` (`ready | processing | failed | unavailable`): everything but `processing`. */
export const MEDIA_TERMINAL_STATES: readonly string[] = ['ready', 'failed', 'unavailable'];

/** Polling knobs for the status waiters (`waitFor` without `until`, which the waiter decides). */
export type PollOptions<T> = Omit<WaitForOptions<T>, 'until'>;

/**
 * Upload input. Re-readable sources (bytes, Blob, file path) are hashed and sized by the SDK and the PUT is
 * retried on transient failure. One-shot streams cannot be re-read, so their `sha256` and `sizeBytes` are
 * REQUIRED up front (the API signs the upload against the declared digest) and the PUT is attempted once.
 */
export type UploadSource =
  | Uint8Array
  | ArrayBuffer
  | Blob
  | { readonly path: string }
  | AsyncIterable<Uint8Array>
  | ReadableStream<Uint8Array>;

export interface UploadInput {
  readonly source: UploadSource;
  readonly mimeType: string;
  /** `image` | `video` | `audio`; derived from `mimeType` when omitted. */
  readonly kind?: string;
  /** Required for streams; computed otherwise (and checked when given). */
  readonly sizeBytes?: number;
  /** Lowercase hex SHA-256 of the bytes. Required for streams; computed otherwise (and checked when given). */
  readonly sha256?: string;
  readonly library?: MediaLibrary;
  readonly signal?: AbortSignal;
  /** Timeout for each byte PUT (the whole file, or one part). Default 10 minutes. */
  readonly putTimeoutMs?: number;
  /**
   * Declare `supportsResumable` (default `true`): at or above the API's size threshold the upload then goes up in parts
   * automatically — part URLs are signed in batches (`signUploadParts`), each part (held in memory one at a time, so a
   * failed part is retried even from a one-shot stream) is PUT to storage, and the session is finalized; any failure
   * aborts the session (`abortUploadSession`) before the error is raised. `false` always asks for the one-part PUT.
   */
  readonly resumable?: boolean;
}

/** `signUploadParts` signs at most this many part numbers per call. */
const SIGN_PARTS_MAX = 64;
/** A signed part URL with less than this left is signed again before use. */
const PART_URL_MARGIN_MS = 5_000;


type ReReadable = { kind: 'bytes'; bytes: Uint8Array } | { kind: 'blob'; blob: Blob } | { kind: 'path'; path: string };

export class MediaResource extends Resource {
  /** albums of the creator's vault. */
  readonly albums: MediaAlbumsResource;
  /** the creator's vault tags. */
  readonly tags: MediaTagsResource;
  /** GIF/sticker providers (search, import into the vault). */
  readonly providerAssets: ProviderAssetsResource;

  constructor(
    http: HttpClient,
    private readonly fetchImpl: typeof fetch,
    private readonly logger: Logger = safeLogger(undefined)
  ) {
    super(http);
    this.albums = new MediaAlbumsResource(http);
    this.tags = new MediaTagsResource(http);
    this.providerAssets = new ProviderAssetsResource(http);
  }

  // ── One asset ──────────────────────────────────────────────────────────────────────────────────

  /** `getMediaAsset` — one asset of the vault (`read:media`). */
  get(creatorId: string, mediaAssetId: string, options?: CallOptions): Promise<ResponseBody<'getMediaAsset'>> {
    return this.invoke('getMediaAsset', { path: { creatorId, mediaAssetId } }, callOptions(options));
  }

  /**
   * `deleteMediaAsset` — CONDITIONAL (`delete:media`): may raise `ApprovalRequiredError`; re-send with
   * `{approvalId}` once a person approved. Attempted once.
   */
  delete(creatorId: string, mediaAssetId: string, options?: CallOptions): Promise<ResponseBody<'deleteMediaAsset'>> {
    return this.invoke('deleteMediaAsset', { path: { creatorId, mediaAssetId } }, callOptions(options));
  }

  /** `archiveMediaAsset`. */
  archive(creatorId: string, mediaAssetId: string, options?: CallOptions): Promise<ResponseBody<'archiveMediaAsset'>> {
    return this.invoke('archiveMediaAsset', { path: { creatorId, mediaAssetId } }, callOptions(options));
  }

  /** `restoreMediaAsset`. */
  restore(creatorId: string, mediaAssetId: string, options?: CallOptions): Promise<ResponseBody<'restoreMediaAsset'>> {
    return this.invoke('restoreMediaAsset', { path: { creatorId, mediaAssetId } }, callOptions(options));
  }

  /** `getMediaStorage` — the vault's quota and usage. */
  storage(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getMediaStorage'>> {
    return this.invoke('getMediaStorage', { path: { creatorId } }, callOptions(options));
  }

  /** `getMediaAssetStatuses` — processing state of up to many assets in one call (`ready | processing | failed | unavailable`). */
  statuses(creatorId: string, mediaAssetIds: readonly string[], options?: CallOptions): Promise<ResponseBody<'getMediaAssetStatuses'>> {
    if (mediaAssetIds.length === 0 || mediaAssetIds.some((id) => typeof id !== 'string' || id.length === 0 || id.includes(','))) {
      throw new TypeError('mediaAssetIds must be non-empty ids without commas');
    }
    return this.invoke('getMediaAssetStatuses', { path: { creatorId }, query: { ids: mediaAssetIds.join(',') } }, callOptions(options));
  }

  /**
   * Status waiter: polls `getMediaAssetStatuses` with backoff + full jitter until the asset is `ready`, `failed`
   * or `unavailable`, and returns that status entry. Prefer the `media.*` events where you consume the feed.
   */
  async waitUntilProcessed(
    creatorId: string,
    mediaAssetId: string,
    options: PollOptions<ResponseBody<'getMediaAssetStatuses'>> = {}
  ): Promise<{ readonly mediaAssetId: string; readonly state: string }> {
    const stateOf = (page: ResponseBody<'getMediaAssetStatuses'>): string | undefined =>
      page.assets.find((asset) => asset.mediaAssetId === mediaAssetId)?.state;
    const last = await waitFor((signal) => this.statuses(creatorId, [mediaAssetId], signal === undefined ? {} : { signal }), {
      ...options,
      until: (page) => {
        const state = stateOf(page);
        return state !== undefined && MEDIA_TERMINAL_STATES.includes(state);
      },
    });
    return { mediaAssetId, state: stateOf(last)! };
  }

  /** `listMediaAssetUsage` — where an asset is used, for one `kind` (required), keyset-paged (`cursor`, `limit`). */
  usage(creatorId: string, mediaAssetId: string, query: QueryParams<'listMediaAssetUsage'>, options?: CallOptions): Promise<ResponseBody<'listMediaAssetUsage'>> {
    return this.invoke('listMediaAssetUsage', { path: { creatorId, mediaAssetId }, query }, callOptions(options));
  }

  /**
   * `setMediaAssetAskingPrice` — a STANDING price (`money:media`): CONDITIONAL, may raise
   * `ApprovalRequiredError`. Attempted once.
   */
  setAskingPrice(
    creatorId: string,
    mediaAssetId: string,
    body: RequestBody<'setMediaAssetAskingPrice'>,
    options?: CallOptions
  ): Promise<ResponseBody<'setMediaAssetAskingPrice'>> {
    return this.invoke('setMediaAssetAskingPrice', { path: { creatorId, mediaAssetId }, body }, callOptions(options));
  }

  /** `getMediaAssetMaturity` — the asset's maturity classification (read-only for applications). */
  maturity(creatorId: string, mediaAssetId: string, options?: CallOptions): Promise<ResponseBody<'getMediaAssetMaturity'>> {
    return this.invoke('getMediaAssetMaturity', { path: { creatorId, mediaAssetId } }, callOptions(options));
  }

  /** `listMediaAssetTags` — the tags on one asset. */
  assetTags(creatorId: string, mediaAssetId: string, options?: CallOptions): Promise<ResponseBody<'listMediaAssetTags'>> {
    return this.invoke('listMediaAssetTags', { path: { creatorId, mediaAssetId } }, callOptions(options));
  }

  /** `assignMediaAssetTag`. */
  tagAsset(creatorId: string, mediaAssetId: string, tagId: string, options?: CallOptions): Promise<ResponseBody<'assignMediaAssetTag'>> {
    return this.invoke('assignMediaAssetTag', { path: { creatorId, mediaAssetId, tagId } }, callOptions(options));
  }

  /** `unassignMediaAssetTag` (204). */
  async untagAsset(creatorId: string, mediaAssetId: string, tagId: string, options?: CallOptions): Promise<void> {
    await this.invoke('unassignMediaAssetTag', { path: { creatorId, mediaAssetId, tagId } }, callOptions(options));
  }

  // ── Multipart uploads (very large files) ───────────────────────────────────────────────────────

  /** `signUploadParts` — signed PUT targets for parts of a resumable upload session (never log the URLs). */
  signUploadParts(
    creatorId: string,
    uploadSessionId: string,
    body: RequestBody<'signUploadParts'>,
    options?: CallOptions
  ): Promise<ResponseBody<'signUploadParts'>> {
    return this.invoke('signUploadParts', { path: { creatorId, uploadSessionId }, body }, callOptions(options));
  }

  /** `abortUploadSession` (204) — gives up an unfinished upload. */
  async abortUpload(creatorId: string, uploadSessionId: string, options?: CallOptions): Promise<void> {
    await this.invoke('abortUploadSession', { path: { creatorId, uploadSessionId } }, callOptions(options));
  }

  // ── Bytes through one-time grants ──────────────────────────────────────────────────────────────

  /**
   * `fetchMediaAssetBytes` — redeem a fetch grant (the `grant` query value of `FetchGrant.url`) with the SAME credential.
   * Returns the unread `Response`: stream `response.body` (the bytes are never buffered by the SDK). The grant is checked
   * again in full (a revoked token, link or grant is refused: 403 `MEDIA_FETCH_GRANT_INVALID`).
   */
  async downloadBytes(creatorId: string, mediaAssetId: string, grant: string, options?: CallOptions): Promise<Response> {
    if (typeof grant !== 'string' || grant.length === 0) throw new TypeError('grant must be a non-empty string');
    const response = await invokeOperation(
      this.http,
      'fetchMediaAssetBytes',
      { path: { creatorId, mediaAssetId }, query: { grant } },
      callOptions(options),
      { responseType: 'response' }
    );
    return response.data as unknown as Response;
  }

  /**
   * Grant + redeem in one call: `createMediaFetchGrant({role})`, then `fetchMediaAssetBytes` with the grant. The grant's
   * `url` must be this asset's bytes path on the API — anything else is refused, so the bearer token never leaves for
   * another URL.
   */
  async download(
    creatorId: string,
    mediaAssetId: string,
    input: { readonly role: string },
    options?: CallOptions
  ): Promise<{ readonly grant: FetchGrant; readonly response: Response }> {
    const grant = await this.fetchGrant(creatorId, mediaAssetId, input, options);
    const url = new URL(grant.url, 'https://api.invalid');
    const expected = pathFor('mediaFetchGrant', { creatorId, mediaAssetId }).replace(/\/fetch-grant$/u, '/bytes');
    const token = url.searchParams.get('grant');
    if (url.pathname !== expected || token === null || token.length === 0) {
      throw new EvvaError('the fetch grant does not name this asset\'s bytes path on the API', 'UNEXPECTED_GRANT_URL');
    }
    const { idempotencyKey: _ignored, approvalId: _alsoIgnored, ...readOptions } = callOptions(options);
    return { grant, response: await this.downloadBytes(creatorId, mediaAssetId, token, readOptions) };
  }

  /**
   * `listMediaAssets` — one page of the creator's media library (`read:media`), OFFSET-paged as the spec pages it:
   * `skip` / `take` (1..100), filtered by `library`, `kind`, `albumId`, `tagId`; the page carries `total`.
   */
  list(creatorId: string, query?: QueryParams<'listMediaAssets'>, options?: CallOptions): Promise<ResponseBody<'listMediaAssets'>> {
    return this.invoke('listMediaAssets', { path: { creatorId }, query }, callOptions(options));
  }

  /**
   * Every asset of the library, page after page: `skip` advances by the items received until `total` (`take` per page,
   * the server's default when omitted). The same walk as `client.iterate('listMediaAssets', …)`.
   */
  iterate(creatorId: string, query?: QueryParams<'listMediaAssets'>, options?: CallOptions): Paginator<PageItem<'listMediaAssets'>> {
    return paginateOperation(this.http, 'listMediaAssets', { path: { creatorId }, query }, callOptions(options));
  }

  /** Step 1 of an upload. Prefer `upload()`, which runs all three steps. */
  async createUpload(
    creatorId: string,
    input: { kind: string; mimeType: string; sizeBytes: number; sha256: string; library?: MediaLibrary; supportsResumable?: boolean },
    options: { signal?: AbortSignal; idempotencyKey?: string } = {}
  ): Promise<UploadSession> {
    const response = await this.http.request<UploadSession>({
      method: OPERATIONS.mediaUploadCreate.method,
      path: pathFor('mediaUploadCreate', { creatorId }),
      body: {
        kind: input.kind,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        sha256: input.sha256,
        ...(input.library === undefined ? {} : { library: input.library }),
        ...(input.supportsResumable === true ? { supportsResumable: true } : {}),
      },
      ...(options.idempotencyKey === undefined ? {} : { idempotencyKey: options.idempotencyKey }),
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    });
    return response.data;
  }

  /** Step 3 of an upload. Finalize is replay-safe on the server (`REPLAYED`). */
  async finalizeUpload(
    creatorId: string,
    uploadSessionId: string,
    input: { library?: MediaLibrary } = {},
    options: { signal?: AbortSignal; idempotencyKey?: string } = {}
  ): Promise<FinalizeResult> {
    const response = await this.http.request<FinalizeResult>({
      method: OPERATIONS.mediaUploadFinalize.method,
      path: pathFor('mediaUploadFinalize', { creatorId, uploadSessionId }),
      body: input.library === undefined ? {} : { library: input.library },
      ...(options.idempotencyKey === undefined ? {} : { idempotencyKey: options.idempotencyKey }),
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    });
    return response.data;
  }

  /**
   * Upload bytes into the creator's vault: create the session → PUT the bytes to the returned signed URL
   * (never with the API bearer token) → finalize. Returns the finalized asset.
   */
  async upload(creatorId: string, input: UploadInput): Promise<FinalizeResult> {
    if (typeof input.mimeType !== 'string' || !input.mimeType.includes('/')) {
      throw new TypeError('mimeType must be a MIME type such as image/jpeg');
    }
    const kind = input.kind ?? kindFromMime(input.mimeType);
    const reReadable = toReReadable(input.source);
    let sizeBytes: number;
    let sha256: string;
    if (reReadable !== null) {
      const measured = await measure(reReadable);
      if (input.sizeBytes !== undefined && input.sizeBytes !== measured.sizeBytes) {
        throw new RangeError(`sizeBytes ${input.sizeBytes} does not match the source (${measured.sizeBytes})`);
      }
      if (input.sha256 !== undefined && input.sha256.toLowerCase() !== measured.sha256) {
        throw new RangeError('sha256 does not match the source bytes');
      }
      sizeBytes = measured.sizeBytes;
      sha256 = measured.sha256;
    } else {
      if (input.sizeBytes === undefined || input.sha256 === undefined) {
        throw new ConfigurationError('streaming uploads must declare sizeBytes and sha256 (the API signs against them)');
      }
      sizeBytes = input.sizeBytes;
      sha256 = input.sha256.toLowerCase();
    }
    if (!/^[0-9a-f]{64}$/u.test(sha256)) throw new RangeError('sha256 must be 64 lowercase hex characters');

    // One key per logical upload, so a retried create/finalize can collapse onto the same session. Finalize is
    // replay-safe server-side (`REPLAYED`); a lost create answer leaves at most an orphaned session, which expires.
    const logicalKey = uuidv4();
    const session = await this.createUpload(
      creatorId,
      {
        kind,
        mimeType: input.mimeType,
        sizeBytes,
        sha256,
        ...(input.library === undefined ? {} : { library: input.library }),
        ...(input.resumable === false ? {} : { supportsResumable: true }),
      },
      { idempotencyKey: `${logicalKey}-create`, ...(input.signal === undefined ? {} : { signal: input.signal }) }
    );
    const target = session?.upload;
    if (target?.method === 'MULTIPART') {
      await this.putParts(creatorId, session.uploadSession.id, target, input, reReadable, sizeBytes);
    } else if (target?.method === 'PUT' && typeof target.url === 'string') {
      await this.putBytes(target, input, reReadable, sizeBytes);
    } else {
      throw new EvvaError('upload session returned neither a PUT target nor a MULTIPART layout', 'UNSUPPORTED_UPLOAD_TARGET');
    }
    return this.finalizeUpload(
      creatorId,
      session.uploadSession.id,
      input.library === undefined ? {} : { library: input.library },
      { idempotencyKey: `${logicalKey}-finalize`, ...(input.signal === undefined ? {} : { signal: input.signal }) }
    );
  }

  /**
   * `createMediaFetchGrant` — a one-time, short-lived grant to read one delivery `role` of an asset (never
   * `original`). Redeem it with `downloadBytes` (or use `download`). Attempted once (the route takes no key).
   */
  async fetchGrant(creatorId: string, mediaAssetId: string, input: { readonly role: string }, options?: CallOptions): Promise<FetchGrant> {
    if (typeof input?.role !== 'string' || input.role.length === 0) throw new TypeError('role must be a non-empty delivery role');
    return this.invoke('createMediaFetchGrant', { path: { creatorId, mediaAssetId }, body: { role: input.role } }, callOptions(options));
  }

  /**
   * The MULTIPART body of `upload()`: parts go up one at a time, in order, each read into memory (exactly
   * `partSizeBytes`, the last one shorter) so it can be retried whatever the source. Part URLs are signed in batches of
   * up to 64 and signed again when about to expire. Any failure aborts the session before the error is raised.
   */
  private async putParts(
    creatorId: string,
    uploadSessionId: string,
    layout: MultipartUploadLayout,
    input: UploadInput,
    source: ReReadable | null,
    sizeBytes: number
  ): Promise<void> {
    const partSize = layout.partSizeBytes;
    const partCount = layout.partCount;
    if (!Number.isSafeInteger(partSize) || partSize < 1 || !Number.isSafeInteger(partCount) || partCount < 1) {
      throw new EvvaError('the MULTIPART layout has no valid partSizeBytes / partCount', 'UNSUPPORTED_UPLOAD_TARGET');
    }
    if ((partCount - 1) * partSize >= sizeBytes || partCount * partSize < sizeBytes) {
      throw new EvvaError(`the MULTIPART layout (${partCount} x ${partSize} bytes) does not fit ${sizeBytes} bytes`, 'UNSUPPORTED_UPLOAD_TARGET');
    }
    const signal = input.signal;
    const urls = new Map<number, { url: string; expiresAt: number }>();
    try {
      let partNumber = 0;
      for await (const part of readParts(input.source, source, partSize, sizeBytes)) {
        partNumber += 1;
        if (partNumber > partCount) throw new EvvaError('the source holds more parts than the layout', 'UPLOAD_SIZE_MISMATCH');
        const known = urls.get(partNumber);
        if (known === undefined || known.expiresAt - Date.now() < PART_URL_MARGIN_MS) {
          const batch = Array.from({ length: Math.min(SIGN_PARTS_MAX, partCount - partNumber + 1) }, (_, i) => partNumber + i);
          const signed = await this.signUploadParts(creatorId, uploadSessionId, { partNumbers: batch }, signal === undefined ? {} : { signal });
          const now = Date.now();
          for (const entry of signed.parts ?? []) {
            if (typeof entry.url === 'string' && Number.isSafeInteger(entry.partNumber)) {
              urls.set(entry.partNumber, { url: entry.url, expiresAt: now + Math.max(0, entry.expiresInSec) * 1000 });
            }
          }
          if (!urls.has(partNumber)) throw new EvvaError(`signUploadParts returned no URL for part ${partNumber}`, 'UPLOAD_PART_UNSIGNED');
        }
        await this.putToStorage(urls.get(partNumber)!.url, { 'Content-Length': String(part.byteLength) }, () => part, 3, input);
      }
      if (partNumber !== partCount) throw new EvvaError(`the source held ${partNumber} of ${partCount} parts`, 'UPLOAD_SIZE_MISMATCH');
    } catch (error) {
      try {
        await this.abortUpload(creatorId, uploadSessionId);
      } catch (abortError) {
        this.logger.warn('aborting the upload session failed; it will expire', { error: abortError });
      }
      throw error;
    }
  }

  private async putBytes(target: SinglePartUploadTarget, input: UploadInput, source: ReReadable | null, sizeBytes: number): Promise<void> {
    const headers: Record<string, string> = { ...(target.headers ?? {}) };
    if (!Object.keys(headers).some((key) => key.toLowerCase() === 'content-type')) {
      headers[HEADERS.contentType] = input.mimeType;
    }
    headers['Content-Length'] = String(sizeBytes);
    // A one-shot stream cannot be re-read: it gets exactly one attempt.
    await this.putToStorage(
      target.url,
      headers,
      () => (source === null ? streamBody(input.source) : rereadBody(source)),
      source === null ? 1 : 3,
      input
    );
  }

  /**
   * PUT bytes to a signed storage URL — never with the API bearer token, never following a redirect. Retried (full jitter)
   * on network failures, 408, 429 and 5xx while attempts remain; `body` is called once per attempt.
   */
  private async putToStorage(
    url: string,
    headers: Record<string, string>,
    body: () => unknown,
    attempts: number,
    input: Pick<UploadInput, 'signal' | 'putTimeoutMs'>
  ): Promise<void> {
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const timeout = AbortSignal.timeout(input.putTimeoutMs ?? 10 * 60 * 1000);
      const linked = linkSignals(input.signal, timeout);
      try {
        const response = await this.fetchImpl(url, {
          method: 'PUT',
          headers,
          body: body() as RequestInit['body'],
          signal: linked.signal,
          redirect: 'error',
          // Required by fetch for a streamed request body.
          duplex: 'half',
        } as RequestInit);
        if (response.ok) {
          await response.arrayBuffer().catch(() => undefined);
          return;
        }
        await response.arrayBuffer().catch(() => undefined);
        const retryable = response.status >= 500 || response.status === 408 || response.status === 429;
        if (!retryable || attempt === attempts - 1) {
          throw new ServerError({
            status: response.status,
            code: 'UPLOAD_PUT_FAILED',
            message: `object storage refused the upload (${response.status})`,
          });
        }
      } catch (error) {
        if (input.signal?.aborted) throw error;
        if (error instanceof ServerError) throw error;
        if (attempt === attempts - 1) {
          throw new NetworkError('upload PUT failed', { timedOut: timeout.aborted, cause: error });
        }
      } finally {
        linked.dispose();
      }
      this.logger.debug('upload PUT failed; retrying', { target: redactUrl(url), attempt: attempt + 1 });
      await sleep(fullJitterDelay(attempt, { baseMs: 500, maxMs: 5000 }), input.signal);
    }
  }
}

/**
 * The source as consecutive parts of exactly `partSize` bytes (the last one shorter), each one in memory at a time.
 * A file is read by byte range; a Blob is sliced; bytes are viewed without copying; a stream is read once, in order.
 */
async function* readParts(raw: UploadSource, source: ReReadable | null, partSize: number, sizeBytes: number): AsyncGenerator<Uint8Array> {
  if (source?.kind === 'bytes') {
    for (let start = 0; start < source.bytes.byteLength; start += partSize) yield source.bytes.subarray(start, start + partSize);
    return;
  }
  if (source?.kind === 'blob') {
    for (let start = 0; start < source.blob.size; start += partSize) {
      yield new Uint8Array(await source.blob.slice(start, start + partSize).arrayBuffer());
    }
    return;
  }
  if (source?.kind === 'path') {
    for (let start = 0; start < sizeBytes; start += partSize) {
      const chunks: Buffer[] = [];
      for await (const chunk of createReadStream(source.path, { start, end: Math.min(sizeBytes, start + partSize) - 1 }) as AsyncIterable<Buffer>) {
        chunks.push(chunk);
      }
      yield new Uint8Array(Buffer.concat(chunks));
    }
    return;
  }
  // A one-shot stream: accumulate exactly one part at a time.
  const iterable: AsyncIterable<Uint8Array> =
    typeof (raw as ReadableStream<Uint8Array>).getReader === 'function'
      ? (Readable.fromWeb(raw as Parameters<typeof Readable.fromWeb>[0]) as AsyncIterable<Uint8Array>)
      : (raw as AsyncIterable<Uint8Array>);
  let pending: Uint8Array[] = [];
  let pendingBytes = 0;
  let total = 0;
  for await (const chunk of iterable) {
    let view = chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk as ArrayBufferLike);
    total += view.byteLength;
    while (view.byteLength > 0) {
      const take = Math.min(partSize - pendingBytes, view.byteLength);
      pending.push(view.subarray(0, take));
      pendingBytes += take;
      view = view.subarray(take);
      if (pendingBytes === partSize) {
        yield concatParts(pending, pendingBytes);
        pending = [];
        pendingBytes = 0;
      }
    }
  }
  if (pendingBytes > 0) yield concatParts(pending, pendingBytes);
  if (total !== sizeBytes) throw new EvvaError(`the stream held ${total} bytes, not the declared ${sizeBytes}`, 'UPLOAD_SIZE_MISMATCH');
}

function concatParts(chunks: readonly Uint8Array[], length: number): Uint8Array {
  const out = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

export function kindFromMime(mimeType: string): string {
  const major = mimeType.split('/')[0]?.toLowerCase() ?? '';
  if (major === 'image' || major === 'video' || major === 'audio') return major;
  throw new RangeError('cannot derive kind from mimeType; pass kind explicitly (image, video or audio)');
}

function toReReadable(source: UploadSource): ReReadable | null {
  if (source instanceof Uint8Array) return { kind: 'bytes', bytes: source };
  if (source instanceof ArrayBuffer) return { kind: 'bytes', bytes: new Uint8Array(source) };
  if (typeof Blob !== 'undefined' && source instanceof Blob) return { kind: 'blob', blob: source };
  if (typeof source === 'object' && source !== null && 'path' in source && typeof source.path === 'string') {
    return { kind: 'path', path: source.path };
  }
  return null;
}

async function measure(source: ReReadable): Promise<{ sizeBytes: number; sha256: string }> {
  const hash = createHash('sha256');
  if (source.kind === 'bytes') {
    hash.update(source.bytes);
    return { sizeBytes: source.bytes.byteLength, sha256: hash.digest('hex') };
  }
  if (source.kind === 'blob') {
    const bytes = new Uint8Array(await source.blob.arrayBuffer());
    hash.update(bytes);
    return { sizeBytes: bytes.byteLength, sha256: hash.digest('hex') };
  }
  const info = await stat(source.path);
  if (!info.isFile()) throw new TypeError('upload path is not a regular file');
  let size = 0;
  for await (const chunk of createReadStream(source.path) as AsyncIterable<Buffer>) {
    hash.update(chunk);
    size += chunk.byteLength;
  }
  return { sizeBytes: size, sha256: hash.digest('hex') };
}

function rereadBody(source: ReReadable): unknown {
  if (source.kind === 'bytes') return source.bytes;
  if (source.kind === 'blob') return source.blob;
  // Streamed from disk: the file is never held in memory whole.
  return Readable.toWeb(createReadStream(source.path));
}

function streamBody(source: UploadSource): unknown {
  if (typeof (source as ReadableStream).getReader === 'function') return source;
  return Readable.toWeb(Readable.from(source as AsyncIterable<Uint8Array>));
}

/** albums of the creator's vault (`read:media` / `write:media`). */
export class MediaAlbumsResource extends Resource {
  /** `listMediaAlbums` (`q`, `limit`, `cursor`, `archived`). */
  list(creatorId: string, query?: QueryParams<'listMediaAlbums'>, options?: CallOptions): Promise<ResponseBody<'listMediaAlbums'>> {
    return this.invoke('listMediaAlbums', { path: { creatorId }, query }, callOptions(options));
  }

  /** `createMediaAlbum` (attempted once: the route takes no key). */
  create(creatorId: string, body: RequestBody<'createMediaAlbum'>, options?: CallOptions): Promise<ResponseBody<'createMediaAlbum'>> {
    return this.invoke('createMediaAlbum', { path: { creatorId }, body }, callOptions(options));
  }

  /** `getMediaAlbum`. */
  get(creatorId: string, albumId: string, options?: CallOptions): Promise<ResponseBody<'getMediaAlbum'>> {
    return this.invoke('getMediaAlbum', { path: { creatorId, albumId } }, callOptions(options));
  }

  /** `updateMediaAlbum`. */
  update(creatorId: string, albumId: string, body: RequestBody<'updateMediaAlbum'>, options?: CallOptions): Promise<ResponseBody<'updateMediaAlbum'>> {
    return this.invoke('updateMediaAlbum', { path: { creatorId, albumId }, body }, callOptions(options));
  }

  /** `deleteMediaAlbum` (204; the assets stay in the vault). */
  async delete(creatorId: string, albumId: string, options?: CallOptions): Promise<void> {
    await this.invoke('deleteMediaAlbum', { path: { creatorId, albumId } }, callOptions(options));
  }

  /** `archiveMediaAlbum`. */
  archive(creatorId: string, albumId: string, options?: CallOptions): Promise<ResponseBody<'archiveMediaAlbum'>> {
    return this.invoke('archiveMediaAlbum', { path: { creatorId, albumId } }, callOptions(options));
  }

  /** `restoreMediaAlbum`. */
  restore(creatorId: string, albumId: string, options?: CallOptions): Promise<ResponseBody<'restoreMediaAlbum'>> {
    return this.invoke('restoreMediaAlbum', { path: { creatorId, albumId } }, callOptions(options));
  }

  /** `listMediaAlbumAssets` (`limit`, `cursor`). */
  assets(creatorId: string, albumId: string, query?: QueryParams<'listMediaAlbumAssets'>, options?: CallOptions): Promise<ResponseBody<'listMediaAlbumAssets'>> {
    return this.invoke('listMediaAlbumAssets', { path: { creatorId, albumId }, query }, callOptions(options));
  }

  /** `addMediaAlbumAsset`. */
  addAsset(creatorId: string, albumId: string, mediaAssetId: string, options?: CallOptions): Promise<ResponseBody<'addMediaAlbumAsset'>> {
    return this.invoke('addMediaAlbumAsset', { path: { creatorId, albumId, mediaAssetId } }, callOptions(options));
  }

  /** `removeMediaAlbumAsset` (204). */
  async removeAsset(creatorId: string, albumId: string, mediaAssetId: string, options?: CallOptions): Promise<void> {
    await this.invoke('removeMediaAlbumAsset', { path: { creatorId, albumId, mediaAssetId } }, callOptions(options));
  }
}

/** the creator's vault tags. */
export class MediaTagsResource extends Resource {
  /** `listMediaTags` (`q`, `limit`, `cursor`, `archived`). */
  list(creatorId: string, query?: QueryParams<'listMediaTags'>, options?: CallOptions): Promise<ResponseBody<'listMediaTags'>> {
    return this.invoke('listMediaTags', { path: { creatorId }, query }, callOptions(options));
  }

  /** `createMediaTag` (200 when the name exists, 201 created). */
  create(creatorId: string, body: RequestBody<'createMediaTag'>, options?: CallOptions): Promise<ResponseBody<'createMediaTag'>> {
    return this.invoke('createMediaTag', { path: { creatorId }, body }, callOptions(options));
  }

  /** `renameMediaTag`. */
  rename(creatorId: string, tagId: string, body: RequestBody<'renameMediaTag'>, options?: CallOptions): Promise<ResponseBody<'renameMediaTag'>> {
    return this.invoke('renameMediaTag', { path: { creatorId, tagId }, body }, callOptions(options));
  }

  /** `deleteMediaTag` (204). */
  async delete(creatorId: string, tagId: string, options?: CallOptions): Promise<void> {
    await this.invoke('deleteMediaTag', { path: { creatorId, tagId } }, callOptions(options));
  }
}
