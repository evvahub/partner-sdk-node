import type { KeyObject, JsonWebKey } from 'node:crypto';
import { HEADERS, OAUTH, OPERATIONS } from '../contract.js';
import { AuthError, ConfigurationError, NetworkError, apiErrorFromResponse, type EvvaApiError } from '../errors.js';
import { safeLogger, type Logger } from '../redact.js';
import {
  abortReason,
  fullJitterDelay,
  isAbortError,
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
import { signClientAssertion, type AssertionAlgorithm } from './assertion.js';

/**
 * OAuth 2.0 `client_credentials` (RFC 6749 section 4.4) against `POST {baseUrl}/partner/v1/oauth/token`.
 *
 * Properties the rest of the SDK relies on:
 *   · CACHE — one live token per provider; callers never see the token endpoint.
 *   · PROACTIVE RENEWAL — a token within `renewBeforeSeconds` of expiry is renewed before use. If renewal
 *     fails while the old token is still valid, the old token is used and the failure is logged.
 *   · SINGLE-FLIGHT — concurrent callers share ONE in-flight token request.
 *   · RE-AUTH — `invalidate(token)` drops exactly that token (a 401 path), so the next `getToken` mints a new
 *     one; a late invalidate of an already-replaced token is a no-op, which is what makes concurrent 401s
 *     cost one token request, not N.
 *   · NO REFRESH TOKEN — the grant does not issue one; renewal is a new client_credentials call.
 *   · OPAQUE — the access token (`evpa_live_…` / `evpa_test_…`) is never parsed.
 *   · NEVER LOGGED — secrets, assertions and tokens go through the redacting logger only.
 */

export type ClientCredentials =
  | {
      /** RFC 6749 section 2.3.1 HTTP Basic (the default for secrets). */
      readonly method: 'client_secret_basic';
      readonly clientId: string;
      readonly clientSecret: string;
    }
  | {
      /** Secret in the form body. */
      readonly method: 'client_secret_post';
      readonly clientId: string;
      readonly clientSecret: string;
    }
  | {
      readonly method: 'private_key_jwt';
      readonly clientId: string;
      readonly privateKey: string | KeyObject | JsonWebKey;
      readonly keyId: string;
      readonly algorithm: AssertionAlgorithm;
      /** 1…300 seconds; default 60. */
      readonly assertionTtlSeconds?: number;
      /** Back-date `iat` to tolerate a server clock behind ours (0…60 s). Default 0. */
      readonly clockSkewSeconds?: number;
    };

export interface AccessToken {
  /** Opaque bearer value. Do not parse; do not log. */
  readonly value: string;
  readonly tokenType: string;
  /** Epoch ms at which the server says the token expires. */
  readonly expiresAt: number;
  readonly scopes: readonly string[];
}

export interface GetTokenOptions {
  readonly signal?: AbortSignal;
  /** Skip the cache (the token may still be shared with concurrent callers). */
  readonly forceRefresh?: boolean;
}

/** Anything that can hand out a bearer token. Inject your own to reuse an external token cache. */
export interface TokenProvider {
  getToken(options?: GetTokenOptions): Promise<AccessToken>;
  /** Forget `tokenValue` if it is the cached one (a 401 said it is dead). */
  invalidate(tokenValue: string): void;
}

export interface ClientCredentialsTokenProviderOptions {
  readonly baseUrl: string;
  readonly credentials: ClientCredentials;
  /** Requested scopes; omitted → the application's allowed scopes. */
  readonly scopes?: readonly string[];
  /** Renew this many seconds before `expires_in` runs out. Default 60, capped to half the token lifetime. */
  readonly renewBeforeSeconds?: number;
  readonly timeoutMs?: number;
  /** Total attempts for one token request (network errors, 429, 5xx). Default 3. */
  readonly maxAttempts?: number;
  readonly backoff?: BackoffPolicy;
  readonly fetch?: typeof fetch;
  readonly logger?: Logger;
  readonly now?: () => number;
  readonly random?: RandomSource;
  readonly userAgent?: string;
}

interface CachedToken extends AccessToken {
  /** Epoch ms the request that minted it was sent; bounds the renewal window to half the lifetime. */
  readonly issuedAt: number;
}

interface TokenResponseBody {
  access_token?: unknown;
  token_type?: unknown;
  expires_in?: unknown;
  scope?: unknown;
  error?: unknown;
  error_description?: unknown;
  code?: unknown;
  requestId?: unknown;
}

export class ClientCredentialsTokenProvider implements TokenProvider {
  #cached: CachedToken | null = null;
  readonly #options: ClientCredentialsTokenProviderOptions;
  private inFlight: Promise<CachedToken> | null = null;
  private readonly tokenUrl: string;
  private readonly fetchImpl: typeof fetch;
  private readonly logger: Logger;
  private readonly now: () => number;
  private readonly random: RandomSource;
  /** Number of token requests sent (attempts included). Exposed for diagnostics and tests. */
  requestCount = 0;

  constructor(options: ClientCredentialsTokenProviderOptions) {
    this.#options = options;
    if (!options.baseUrl) throw new ConfigurationError('baseUrl is required');
    const creds = options.credentials;
    if (!creds || typeof creds.clientId !== 'string' || creds.clientId.length === 0) {
      throw new ConfigurationError('credentials.clientId is required');
    }
    if ((creds.method === 'client_secret_basic' || creds.method === 'client_secret_post') && !creds.clientSecret) {
      throw new ConfigurationError('credentials.clientSecret is required for client_secret_* methods');
    }
    if (creds.method === 'private_key_jwt' && (!creds.privateKey || !creds.keyId)) {
      throw new ConfigurationError('credentials.privateKey and credentials.keyId are required for private_key_jwt');
    }
    this.tokenUrl = joinUrl(options.baseUrl, OPERATIONS.token.path).toString();
    const fetchImpl = options.fetch ?? (globalThis.fetch as typeof fetch | undefined);
    if (typeof fetchImpl !== 'function') {
      throw new ConfigurationError('no fetch implementation: use Node >= 22 or pass options.fetch');
    }
    this.fetchImpl = fetchImpl;
    this.logger = safeLogger(options.logger);
    this.now = options.now ?? Date.now;
    this.random = options.random ?? Math.random;
  }

  /** Never print credentials or tokens: `console.log(provider)` and `JSON.stringify(provider)` show this. */
  [Symbol.for('nodejs.util.inspect.custom')](): string {
    return `ClientCredentialsTokenProvider { method: ${this.#options.credentials.method}, endpoint: ${this.tokenUrl}, cached: ${this.#cached === null ? 'no' : 'yes'} }`;
  }

  toJSON(): Record<string, unknown> {
    return { method: this.#options.credentials.method, endpoint: this.tokenUrl };
  }

  /** The token endpoint URL (also the `aud` of client assertions). */
  get endpoint(): string {
    return this.tokenUrl;
  }

  async getToken(options: GetTokenOptions = {}): Promise<AccessToken> {
    const cached = this.#cached;
    if (!options.forceRefresh && cached !== null) {
      const now = this.now();
      if (now < this.renewAt(cached)) return cached;
      if (now < cached.expiresAt) {
        // Inside the renewal window but still valid: renew, and fall back to the live token if renewal fails.
        try {
          return await this.renew(options.signal);
        } catch (error) {
          if (this.now() < cached.expiresAt && !(error instanceof AuthError)) {
            this.logger.warn('token renewal failed; using the still-valid token', { error });
            return cached;
          }
          throw error;
        }
      }
    }
    return this.renew(options.signal);
  }

  invalidate(tokenValue: string): void {
    if (this.#cached !== null && this.#cached.value === tokenValue) {
      this.#cached = null;
    }
  }

  /** Drop the cache entirely (e.g. after rotating credentials). */
  clear(): void {
    this.#cached = null;
  }

  private renewAt(token: CachedToken): number {
    const lifetime = token.expiresAt - token.issuedAt;
    const before = Math.min((this.#options.renewBeforeSeconds ?? 60) * 1000, Math.max(0, lifetime / 2));
    return token.expiresAt - before;
  }

  /**
   * The shared flight runs WITHOUT any one caller's signal: a caller that gives up must not abort the token
   * request every other waiter is sharing. Each caller races its own signal against the shared promise.
   */
  private renew(signal?: AbortSignal): Promise<CachedToken> {
    let flight = this.inFlight;
    if (flight === null) {
      const started = this.requestWithRetry().then((token) => {
        this.#cached = token;
        return token;
      });
      const clear = (): void => {
        if (this.inFlight === started) this.inFlight = null;
      };
      started.then(clear, clear);
      this.inFlight = started;
      flight = started;
    }
    return raceSignal(flight, signal);
  }

  /**
   * RFC 7009 revocation of the cached token (`revokeToken`) — call it at shutdown when a token must not outlive the
   * process. The cache is dropped first, so no caller picks the token up again; a provider that never fetched a token
   * sends nothing. The client authenticates exactly as on the token endpoint (the assertion `aud` is the TOKEN endpoint
   * URL), and the request is retried like a token request (revocation is idempotent).
   */
  async revoke(options: { signal?: AbortSignal } = {}): Promise<void> {
    const cached = this.#cached;
    this.#cached = null;
    if (cached === null) return;
    const revokeUrl = joinUrl(this.#options.baseUrl, OPERATIONS.revoke.path).toString();
    await this.withRetry(async (signal) => {
      const form = new URLSearchParams();
      form.set(OAUTH.fields.token, cached.value);
      form.set(OAUTH.fields.tokenTypeHint, 'access_token');
      await this.postForm(revokeUrl, form, signal);
    }, options.signal);
  }

  private requestWithRetry(signal?: AbortSignal): Promise<CachedToken> {
    return this.withRetry((attemptSignal) => this.requestOnce(attemptSignal), signal);
  }

  private async withRetry<T>(attemptOnce: (signal?: AbortSignal) => Promise<T>, signal?: AbortSignal): Promise<T> {
    const maxAttempts = Math.max(1, this.#options.maxAttempts ?? 3);
    const backoff = this.#options.backoff ?? { baseMs: 250, maxMs: 5000 };
    let lastError: unknown;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        return await attemptOnce(signal);
      } catch (error) {
        lastError = error;
        if (isAbortError(error) && signal?.aborted) throw error;
        const retryable =
          error instanceof NetworkError ||
          (isApiError(error) && (error.status === 429 || error.status >= 500));
        if (!retryable || attempt === maxAttempts - 1) throw error;
        const hinted = isApiError(error) ? error.retryAfterMs : null;
        const wait = hinted === null ? fullJitterDelay(attempt, backoff, this.random) : retryAfterDelay(hinted, backoff, this.random);
        this.logger.debug('token endpoint request failed; retrying', { attempt: attempt + 1, waitMs: wait });
        await sleep(wait, signal);
      }
    }
    throw lastError;
  }

  /** Client authentication (RFC 6749 section 2.3, RFC 7523 section 2.2) — the same for the token and the revocation endpoint. */
  private authenticate(form: URLSearchParams, headers: Record<string, string>): void {
    const creds = this.#options.credentials;
    if (creds.method === 'client_secret_basic') {
      // RFC 6749 section 2.3.1: form-urlencode each part BEFORE base64.
      const user = encodeURIComponent(creds.clientId).replace(/%20/gu, '+');
      const pass = encodeURIComponent(creds.clientSecret).replace(/%20/gu, '+');
      headers[HEADERS.authorization] = `Basic ${Buffer.from(`${user}:${pass}`, 'utf8').toString('base64')}`;
    } else if (creds.method === 'client_secret_post') {
      form.set(OAUTH.fields.clientId, creds.clientId);
      form.set(OAUTH.fields.clientSecret, creds.clientSecret);
    } else {
      // A NEW assertion per attempt: the server records every jti, so a resend would be a replay.
      const { assertion } = signClientAssertion({
        clientId: creds.clientId,
        audience: this.tokenUrl,
        privateKey: creds.privateKey,
        keyId: creds.keyId,
        algorithm: creds.algorithm,
        ...(creds.assertionTtlSeconds === undefined ? {} : { ttlSeconds: creds.assertionTtlSeconds }),
        ...(creds.clockSkewSeconds === undefined ? {} : { clockSkewSeconds: creds.clockSkewSeconds }),
        now: this.now,
      });
      form.set(OAUTH.fields.clientId, creds.clientId);
      form.set(OAUTH.fields.clientAssertionType, OAUTH.clientAssertionType);
      form.set(OAUTH.fields.clientAssertion, assertion);
    }
  }

  /** One authenticated form POST; a non-2xx answer becomes the typed error. */
  private async postForm(
    url: string,
    form: URLSearchParams,
    signal?: AbortSignal
  ): Promise<{ response: Response; body: TokenResponseBody; requestId: string | undefined; sentAt: number }> {
    const headers: Record<string, string> = {
      [HEADERS.contentType]: 'application/x-www-form-urlencoded',
      [HEADERS.accept]: 'application/json',
      [HEADERS.userAgent]: this.#options.userAgent ?? SDK_USER_AGENT,
      [HEADERS.requestId]: uuidv4(),
    };
    this.authenticate(form, headers);

    const timeout = AbortSignal.timeout(this.#options.timeoutMs ?? 15_000);
    const linked = linkSignals(signal, timeout);
    const sentRequestId = headers[HEADERS.requestId];
    const sentAt = this.now();
    let response: Response;
    this.requestCount += 1;
    try {
      response = await this.fetchImpl(url, {
        method: 'POST',
        headers,
        body: form.toString(),
        signal: linked.signal,
        redirect: 'error',
      });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new NetworkError(timeout.aborted ? 'token endpoint request timed out' : 'token endpoint request failed', {
        timedOut: timeout.aborted,
        ...(sentRequestId === undefined ? {} : { requestId: sentRequestId }),
        cause: error,
      });
    } finally {
      linked.dispose();
    }

    const requestId = response.headers.get(HEADERS.requestId) ?? sentRequestId;
    let body: TokenResponseBody = {};
    try {
      const text = await response.text();
      body = text.length > 0 ? (JSON.parse(text) as TokenResponseBody) : {};
    } catch {
      body = {};
    }

    if (!response.ok) {
      // RFC 6749 section 5.2 `{error, error_description}`, or the platform envelope `{code, error}`.
      const oauthError = typeof body.error === 'string' ? body.error : undefined;
      const code = typeof body.code === 'string' ? body.code : oauthError ?? `HTTP_${response.status}`;
      const description =
        typeof body.error_description === 'string'
          ? body.error_description
          : typeof body.code === 'string' && typeof body.error === 'string'
            ? body.error
            : `token endpoint answered ${response.status}`;
      const retryAfterMs = parseRetryAfter(response.headers.get(HEADERS.retryAfter), this.now());
      const init = {
        status: response.status,
        code,
        message: description,
        requestId: typeof body.requestId === 'string' ? body.requestId : requestId,
        retryAfterMs,
      };
      // Every 4xx except 429 from the token endpoint is a credential/grant problem.
      if (response.status >= 400 && response.status < 500 && response.status !== 429) {
        throw new AuthError(init);
      }
      throw apiErrorFromResponse(init);
    }
    return { response, body, requestId, sentAt };
  }

  private async requestOnce(signal?: AbortSignal): Promise<CachedToken> {
    const form = new URLSearchParams();
    form.set(OAUTH.fields.grantType, OAUTH.grantType);
    // Omitting `scope` grants every scope the application is allowed; the response names the granted ones.
    if (this.#options.scopes !== undefined && this.#options.scopes.length > 0) {
      form.set(OAUTH.fields.scope, this.#options.scopes.join(' '));
    }
    const { response, body, requestId, sentAt: issuedAt } = await this.postForm(this.tokenUrl, form, signal);

    if (typeof body.access_token !== 'string' || body.access_token.length === 0) {
      throw new AuthError({ status: response.status, code: 'invalid_token_response', message: 'token response has no access_token', requestId });
    }
    // A fallback only for a response without `expires_in` (see OAUTH.defaultExpiresInSeconds).
    const expiresIn =
      typeof body.expires_in === 'number' && body.expires_in > 0 ? body.expires_in : OAUTH.defaultExpiresInSeconds;
    const token: CachedToken = {
      value: body.access_token,
      tokenType: typeof body.token_type === 'string' ? body.token_type : 'Bearer',
      expiresAt: issuedAt + expiresIn * 1000,
      scopes: typeof body.scope === 'string' ? body.scope.split(' ').filter((s) => s.length > 0) : [],
      issuedAt,
    };
    this.logger.debug('access token issued', { expiresInSeconds: expiresIn, scopes: token.scopes });
    return token;
  }
}

function raceSignal<T>(promise: Promise<T>, signal: AbortSignal | undefined): Promise<T> {
  if (signal === undefined) return promise;
  if (signal.aborted) return Promise.reject(abortReason(signal));
  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => reject(abortReason(signal));
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (error: unknown) => {
        signal.removeEventListener('abort', onAbort);
        reject(error);
      }
    );
  });
}

function isApiError(error: unknown): error is EvvaApiError {
  return typeof error === 'object' && error !== null && typeof (error as EvvaApiError).status === 'number';
}

/** A fixed token — for tests, sandboxes and callers that obtain tokens elsewhere. */
export class StaticTokenProvider implements TokenProvider {
  readonly #token: string;
  readonly #ttlMs: number;

  constructor(token: string, ttlMs = 15 * 60 * 1000) {
    if (!token) throw new ConfigurationError('token is required');
    this.#token = token;
    this.#ttlMs = ttlMs;
  }

  async getToken(): Promise<AccessToken> {
    return { value: this.#token, tokenType: 'Bearer', expiresAt: Date.now() + this.#ttlMs, scopes: [] };
  }

  [Symbol.for('nodejs.util.inspect.custom')](): string {
    return 'StaticTokenProvider { token: [REDACTED] }';
  }

  toJSON(): Record<string, unknown> {
    return { token: '[REDACTED]' };
  }

  invalidate(): void {
    // A static token cannot be renewed; a 401 surfaces as an AuthError.
  }
}
