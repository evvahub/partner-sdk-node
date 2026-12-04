import { ERROR_CODES, ERROR_FIELDS, HEADERS, RESERVED_HEADERS, type HttpMethod } from '../contract.js';
import {
  ApprovalRequiredError,
  AuthError,
  ConfigurationError,
  IdempotencyConflictError,
  NetworkError,
  apiErrorFromResponse,
  type EvvaApiError,
} from '../errors.js';
import type { TokenProvider } from '../auth/tokenProvider.js';
import { safeLogger, type Logger } from '../redact.js';
import {
  fullJitterDelay,
  joinUrl,
  linkSignals,
  parseRetryAfter,
  retryAfterDelay,
  sleep,
  uuidv4,
  type BackoffPolicy,
  type RandomSource,
} from '../internal/util.js';
import { SDK_USER_AGENT } from '../version.js';

/**
 * The one HTTP path every resource goes through.
 *
 * RETRY POLICY — the load-bearing rule: a request is retried ONLY when repeating it cannot duplicate an
 * effect:
 *   · safe methods (GET, HEAD) — always eligible;
 *   · mutations (POST, PUT, PATCH, DELETE) — eligible ONLY when they carry an `Idempotency-Key`. By default
 *     the SDK generates one UUID v4 per LOGICAL call (reused across that call's attempts) so the server can
 *     collapse duplicates; pass `idempotencyKey` to supply your own (e.g. derived from your
 *     message id) or `idempotencyKey: false` to send none — such a call is attempted exactly once.
 * Retryable outcomes: network failure/timeout, 408, 429, 500, 502, 503, 504, and 409
 * `IDEMPOTENCY_IN_PROGRESS`. Waits honour `Retry-After` (capped by `maxRetryAfterMs`), otherwise
 * exponential backoff with full jitter.
 *
 * RE-AUTH — a 401 drops the token that was used and the call is repeated ONCE with a fresh token. A 401 is
 * an authentication refusal, so the request was not processed and the repeat is safe for any method.
 */

export type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  readonly method: HttpMethod;
  /** Absolute API path, e.g. `/partner/v1/app/me` (from `pathFor`). */
  readonly path: string;
  readonly query?: Readonly<Record<string, QueryValue>>;
  /** JSON body. */
  readonly body?: unknown;
  /**
   * Mutations only. `undefined` → a generated UUID v4 per logical call; a string → that key; `false` → no
   * key, and therefore no retries.
   */
  readonly idempotencyKey?: string | false;
  /** Re-send a call a human approved (`ApprovalRequiredError.approvalId`) — header `Partner-Approval-Id`. */
  readonly approvalId?: string;
  /**
   * Extra request headers (e.g. the optional `X-Creator-Id` echo). Naming one of `RESERVED_HEADERS` (any letter case) is
   * a usage error (`TypeError`) raised before anything is sent.
   */
  readonly headers?: Readonly<Record<string, string>>;
  readonly signal?: AbortSignal;
  /** Per-attempt timeout; overrides the client default. */
  readonly timeoutMs?: number;
  /** Total attempts for this call; overrides the client default. */
  readonly maxAttempts?: number;
  /** Send without `Authorization` (public endpoints). Default false. */
  readonly anonymous?: boolean;
  /**
   * `json` (default): the body is read and parsed. `response`: a 2xx answer is returned UNREAD as `data` (a `Response`
   * whose body the caller streams — `fetchMediaAssetBytes`); errors are still read and typed.
   */
  readonly responseType?: 'json' | 'response';
}

export interface ApiResponse<T> {
  readonly data: T;
  readonly status: number;
  readonly headers: Headers;
  /** The server's request id (response header), else the `X-Request-Id` the SDK sent. */
  readonly requestId: string;
  readonly attempts: number;
}

export interface HttpClientOptions {
  readonly baseUrl: string;
  readonly tokenProvider?: TokenProvider;
  readonly fetch?: typeof fetch;
  /** Per-attempt timeout. Default 30 s. */
  readonly timeoutMs?: number;
  /** Total attempts per logical call (first try included). Default 4. */
  readonly maxAttempts?: number;
  readonly backoff?: BackoffPolicy;
  /** The longest `Retry-After` the SDK will wait out by itself; longer → the error surfaces. Default 60 s. */
  readonly maxRetryAfterMs?: number;
  readonly userAgent?: string;
  /** Pin an API version (`API-Version` header). */
  readonly apiVersion?: string;
  readonly logger?: Logger;
  readonly random?: RandomSource;
  readonly now?: () => number;
  /** Injectable for tests. */
  readonly sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
}

const SAFE_METHODS: ReadonlySet<HttpMethod> = new Set(['GET', 'HEAD']);
/** `RESERVED_HEADERS`, lower-cased: a per-call extra header naming one is refused before anything is sent. */
const RESERVED: ReadonlySet<string> = new Set(RESERVED_HEADERS.map((name) => name.toLowerCase()));

/** Raise for a per-call extra header that names a reserved one (any letter case) — never dropped, never forwarded. */
export function assertNoReservedHeaders(headers: Readonly<Record<string, string>> | undefined): void {
  for (const name of Object.keys(headers ?? {})) {
    if (RESERVED.has(name.trim().toLowerCase())) {
      throw new TypeError(
        `${name} is reserved: the SDK sets it (use idempotencyKey / approvalId for the keys you choose); reserved headers: ${RESERVED_HEADERS.join(', ')}`
      );
    }
  }
}
const RETRYABLE_STATUS: ReadonlySet<number> = new Set([408, 429, 500, 502, 503, 504]);

export class HttpClient {
  private readonly fetchImpl: typeof fetch;
  private readonly logger: Logger;
  private readonly random: RandomSource;
  private readonly now: () => number;
  private readonly sleepImpl: (ms: number, signal?: AbortSignal) => Promise<void>;
  private readonly warnedDeprecations = new Set<string>();

  constructor(readonly options: HttpClientOptions) {
    if (!options.baseUrl) throw new ConfigurationError('baseUrl is required');
    let parsed: URL;
    try {
      parsed = new URL(options.baseUrl);
    } catch {
      throw new ConfigurationError('baseUrl must be an absolute URL');
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new ConfigurationError('baseUrl must be http(s)');
    }
    if (parsed.search.length > 0 || parsed.hash.length > 0) {
      throw new ConfigurationError('baseUrl must not carry a query string or fragment');
    }
    const fetchImpl = options.fetch ?? (globalThis.fetch as typeof fetch | undefined);
    if (typeof fetchImpl !== 'function') {
      throw new ConfigurationError('no fetch implementation: use Node >= 22 or pass options.fetch');
    }
    this.fetchImpl = fetchImpl;
    this.logger = safeLogger(options.logger);
    this.random = options.random ?? Math.random;
    this.now = options.now ?? Date.now;
    this.sleepImpl = options.sleep ?? sleep;
  }

  get baseUrl(): string {
    return this.options.baseUrl;
  }

  async request<T>(request: RequestOptions): Promise<ApiResponse<T>> {
    assertNoReservedHeaders(request.headers);
    const isMutation = !SAFE_METHODS.has(request.method);
    const idempotencyKey =
      isMutation && request.idempotencyKey !== false ? (request.idempotencyKey ?? uuidv4()) : undefined;
    const retryEligible = !isMutation || idempotencyKey !== undefined;
    const maxAttempts = Math.max(1, request.maxAttempts ?? this.options.maxAttempts ?? 4);
    const backoff = this.options.backoff ?? { baseMs: 250, maxMs: 20_000 };
    const maxRetryAfterMs = this.options.maxRetryAfterMs ?? 60_000;
    // One id per LOGICAL call: every attempt of it is traceable together in the server's logs.
    const requestId = uuidv4();

    let reauthenticated = false;
    let attempt = 0;
    for (;;) {
      attempt += 1;
      let token: string | undefined;
      if (!request.anonymous && this.options.tokenProvider !== undefined) {
        token = (await this.options.tokenProvider.getToken(request.signal === undefined ? {} : { signal: request.signal })).value;
      }

      let outcome: { response: Response } | { error: NetworkError };
      try {
        outcome = { response: await this.send(request, { requestId, idempotencyKey, token }) };
      } catch (error) {
        if (!(error instanceof NetworkError)) throw error;
        outcome = { error };
      }

      if ('error' in outcome) {
        if (retryEligible && attempt < maxAttempts) {
          const wait = fullJitterDelay(attempt - 1, backoff, this.random);
          this.logger.debug('request failed before a response; retrying', {
            method: request.method,
            path: request.path,
            attempt,
            waitMs: wait,
          });
          await this.sleepImpl(wait, request.signal);
          continue;
        }
        throw outcome.error;
      }

      const response = outcome.response;
      this.noteDeprecation(request, response);
      const serverRequestId = response.headers.get(HEADERS.requestId) ?? requestId;

      if (response.status === 202) {
        const data = await readBody(response);
        const approval = approvalRequired(data, serverRequestId, idempotencyKey);
        if (approval !== null) throw approval;
        return { data: data as T, status: response.status, headers: response.headers, requestId: serverRequestId, attempts: attempt };
      }

      if (response.ok) {
        if (request.responseType === 'response') {
          return { data: response as unknown as T, status: response.status, headers: response.headers, requestId: serverRequestId, attempts: attempt };
        }
        return {
          data: (await readBody(response)) as T,
          status: response.status,
          headers: response.headers,
          requestId: serverRequestId,
          attempts: attempt,
        };
      }

      const error = await toApiError(response, serverRequestId, this.now());

      if (error instanceof AuthError && token !== undefined && !reauthenticated && this.options.tokenProvider) {
        reauthenticated = true;
        this.options.tokenProvider.invalidate(token);
        this.logger.info('access token refused (401); re-authenticating once', { path: request.path });
        attempt -= 1; // the re-auth repeat does not consume a retry attempt
        continue;
      }

      const retryableStatus =
        RETRYABLE_STATUS.has(response.status) ||
        (error instanceof IdempotencyConflictError && error.inProgress);
      if (retryEligible && retryableStatus && attempt < maxAttempts) {
        const hinted = error.retryAfterMs;
        if (hinted !== null && hinted > maxRetryAfterMs) throw error;
        const wait = hinted === null ? fullJitterDelay(attempt - 1, backoff, this.random) : retryAfterDelay(hinted, backoff, this.random);
        this.logger.debug('retryable response; retrying', {
          method: request.method,
          path: request.path,
          status: response.status,
          code: error.code,
          attempt,
          waitMs: wait,
          requestId: error.requestId,
        });
        await this.sleepImpl(wait, request.signal);
        continue;
      }
      throw error;
    }
  }

  private async send(
    request: RequestOptions,
    ids: { requestId: string; idempotencyKey: string | undefined; token: string | undefined }
  ): Promise<Response> {
    const url = joinUrl(this.options.baseUrl, request.path);
    for (const [key, value] of Object.entries(request.query ?? {})) {
      if (value === undefined || value === null) continue;
      url.searchParams.set(key, String(value));
    }
    const headers: Record<string, string> = {
      [HEADERS.accept]: request.responseType === 'response' ? '*/*' : 'application/json',
      [HEADERS.userAgent]: this.options.userAgent ?? SDK_USER_AGENT,
    };
    // reserved names were refused in request(): what is left are the caller's own (e.g. X-Creator-Id)
    for (const [name, value] of Object.entries(request.headers ?? {})) headers[name] = value;
    headers[HEADERS.requestId] = ids.requestId;
    if (this.options.apiVersion !== undefined) headers[HEADERS.apiVersion] = this.options.apiVersion;
    if (ids.token !== undefined) headers[HEADERS.authorization] = `Bearer ${ids.token}`;
    if (ids.idempotencyKey !== undefined) headers[HEADERS.idempotencyKey] = ids.idempotencyKey;
    if (request.approvalId !== undefined) headers[HEADERS.approvalId] = request.approvalId;
    let body: string | undefined;
    if (request.body !== undefined) {
      headers[HEADERS.contentType] = 'application/json';
      body = JSON.stringify(request.body);
    }

    const timeout = AbortSignal.timeout(request.timeoutMs ?? this.options.timeoutMs ?? 30_000);
    const linked = linkSignals(request.signal, timeout);
    try {
      return await this.fetchImpl(url, {
        method: request.method,
        headers,
        ...(body === undefined ? {} : { body }),
        signal: linked.signal,
        // A redirect could carry the bearer to another origin; the API never redirects.
        redirect: 'error',
      });
    } catch (error) {
      if (request.signal?.aborted) throw request.signal.reason ?? error;
      throw new NetworkError(timeout.aborted ? `${request.method} ${request.path} timed out` : `${request.method} ${request.path} failed`, {
        timedOut: timeout.aborted,
        requestId: ids.requestId,
        cause: error,
      });
    } finally {
      linked.dispose();
    }
  }

  private noteDeprecation(request: RequestOptions, response: Response): void {
    const deprecation = response.headers.get(HEADERS.deprecation);
    if (deprecation === null) return;
    const key = `${request.method} ${request.path}`;
    if (this.warnedDeprecations.has(key)) return;
    this.warnedDeprecations.add(key);
    this.logger.warn('the API marked this operation deprecated', {
      operation: key,
      deprecation,
      sunset: response.headers.get(HEADERS.sunset),
    });
  }
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) return undefined;
  const text = await response.text();
  if (text.length === 0) return undefined;
  const type = response.headers.get(HEADERS.contentType) ?? '';
  if (type.includes('json')) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }
  return text;
}

/** `202 {code: 'APPROVAL_REQUIRED', approvalId, …}` → the typed error; any other 202 body is an ordinary success. */
function approvalRequired(data: unknown, requestId: string, idempotencyKey: string | undefined): ApprovalRequiredError | null {
  if (typeof data !== 'object' || data === null) return null;
  const body = data as Record<string, unknown>;
  if (body[ERROR_FIELDS.code] !== ERROR_CODES.approvalRequired || typeof body['approvalId'] !== 'string') return null;
  return new ApprovalRequiredError({
    status: 202,
    code: ERROR_CODES.approvalRequired,
    message: typeof body[ERROR_FIELDS.message] === 'string' ? (body[ERROR_FIELDS.message] as string) : 'approval required',
    requestId: typeof body[ERROR_FIELDS.requestId] === 'string' ? (body[ERROR_FIELDS.requestId] as string) : requestId,
    details: body[ERROR_FIELDS.details],
    approvalId: body['approvalId'],
    approvalStatus: typeof body['status'] === 'string' ? body['status'] : null,
    approvalReason: typeof body['reason'] === 'string' ? body['reason'] : null,
    expiresAt: typeof body['expiresAt'] === 'string' ? body['expiresAt'] : null,
    idempotencyKey: idempotencyKey ?? null,
  });
}

async function toApiError(response: Response, requestId: string, now: number): Promise<EvvaApiError> {
  const raw = await readBody(response).catch(() => undefined);
  const body = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const code = typeof body[ERROR_FIELDS.code] === 'string' ? (body[ERROR_FIELDS.code] as string) : `HTTP_${response.status}`;
  const message =
    typeof body[ERROR_FIELDS.message] === 'string'
      ? (body[ERROR_FIELDS.message] as string)
      : `${response.status} ${response.statusText || 'error'}`;
  const bodyRequestId = typeof body[ERROR_FIELDS.requestId] === 'string' ? (body[ERROR_FIELDS.requestId] as string) : undefined;
  let effectiveCode = code;
  if (response.status === 401) {
    const challenge = response.headers.get(HEADERS.wwwAuthenticate) ?? '';
    if (code === `HTTP_401` && challenge.includes(ERROR_CODES.invalidToken)) effectiveCode = ERROR_CODES.invalidToken;
  }
  return apiErrorFromResponse({
    status: response.status,
    code: effectiveCode,
    message,
    requestId: bodyRequestId ?? requestId,
    details: body[ERROR_FIELDS.details],
    retryAfterMs: parseRetryAfter(response.headers.get(HEADERS.retryAfter), now),
  });
}
