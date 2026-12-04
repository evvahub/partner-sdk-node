import { randomUUID } from 'node:crypto';

/** UUID v4 from the platform CSPRNG. Used for `Idempotency-Key`, `X-Request-Id`, assertion `jti`. */
export function uuidv4(): string {
  return randomUUID();
}

export type RandomSource = () => number;

export interface BackoffPolicy {
  /** First retry's ceiling, in ms. */
  readonly baseMs: number;
  /** Upper bound for any single wait, in ms. */
  readonly maxMs: number;
}

/**
 * Exponential backoff with FULL jitter: a uniform wait in `[0, min(max, base·2^attempt))`.
 *
 * Full jitter rather than "equal" or "decorrelated" jitter because the failure it exists for is many
 * clients retrying in lockstep after one shared outage (a deploy, a reconnect storm); spreading each
 * wait over the whole window is what de-synchronises them.
 */
/**
 * THE BACKOFF RULES (the same in every official EVVA Partner SDK):
 *   · a retry waits `random() · min(max, base · 2^attempt)` — FULL jitter, so clients that failed together (a restart,
 *     a load-shedding wave) do not come back together;
 *   · a server `Retry-After` (429/503 load shedding, 409 in progress) is a FLOOR: wait it, plus a full jitter over one
 *     base step (`retryAfterDelay`), so a fleet told "5 s" does not return in the same millisecond; one above the
 *     client's cap surfaces the error instead of sleeping;
 *   · realtime reconnects — the first one included — are jittered the same way (no storm after a mass disconnect).
 */
export function fullJitterDelay(attempt: number, policy: BackoffPolicy, random: RandomSource = Math.random): number {
  const exp = Math.min(policy.maxMs, policy.baseMs * 2 ** Math.max(0, attempt));
  return Math.floor(random() * exp);
}

/** The wait for a server `Retry-After` of `hintedMs`: the hint as a floor, plus a full jitter over one base step. */
export function retryAfterDelay(hintedMs: number, policy: BackoffPolicy, random: RandomSource = Math.random): number {
  return hintedMs + fullJitterDelay(0, policy, random);
}

/**
 * Parse `Retry-After`: delta-seconds or an HTTP-date. Returns ms, or `null` when absent/unusable.
 * A date in the past answers 0, never a negative wait.
 */
export function parseRetryAfter(value: string | null | undefined, nowMs: number = Date.now()): number | null {
  if (value === null || value === undefined) return null;
  const trimmed = value.trim();
  if (trimmed.length === 0) return null;
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    return Math.round(Number(trimmed) * 1000);
  }
  const at = Date.parse(trimmed);
  if (Number.isNaN(at)) return null;
  return Math.max(0, at - nowMs);
}

/** A promise-returning sleep that rejects with the signal's reason when aborted. */
export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortReason(signal));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, Math.max(0, ms));
    const onAbort = (): void => {
      clearTimeout(timer);
      reject(abortReason(signal));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function abortReason(signal: AbortSignal | undefined): unknown {
  if (signal?.reason !== undefined) return signal.reason;
  const error = new Error('The operation was aborted');
  error.name = 'AbortError';
  return error;
}

export function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    ((error as { name?: unknown }).name === 'AbortError' || (error as { name?: unknown }).name === 'TimeoutError')
  );
}

/**
 * Combine several optional signals into one. `AbortSignal.any` exists from Node 20.3; this keeps the
 * SDK's floor at 20.0 and lets the caller release the listeners when the operation ends.
 */
export function linkSignals(...signals: (AbortSignal | undefined)[]): { signal: AbortSignal; dispose: () => void } {
  const controller = new AbortController();
  const disposers: (() => void)[] = [];
  for (const signal of signals) {
    if (signal === undefined) continue;
    if (signal.aborted) {
      controller.abort(signal.reason);
      break;
    }
    const onAbort = (): void => controller.abort(signal.reason);
    signal.addEventListener('abort', onAbort, { once: true });
    disposers.push(() => signal.removeEventListener('abort', onAbort));
  }
  return {
    signal: controller.signal,
    dispose: () => {
      for (const dispose of disposers) dispose();
    },
  };
}

/** Base64url without padding (RFC 7515 section 2). */
export function base64url(input: Uint8Array | string): string {
  const buffer = typeof input === 'string' ? Buffer.from(input, 'utf8') : Buffer.from(input);
  return buffer.toString('base64').replace(/=+$/u, '').replace(/\+/gu, '-').replace(/\//gu, '_');
}

/** Join a base URL and an absolute API path without doubling or dropping a slash. */
export function joinUrl(baseUrl: string, path: string): URL {
  const base = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return new URL(`${base}${suffix}`);
}

/** Encode one path segment. Ids are opaque to the SDK, so every segment is escaped. */
export function seg(value: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new TypeError('path parameter must be a non-empty string');
  }
  return encodeURIComponent(value);
}

/** A promise with its resolvers exposed (Promise.withResolvers is Node 22+). */
export interface Deferred<T> {
  readonly promise: Promise<T>;
  resolve(value: T): void;
  reject(reason: unknown): void;
}

export function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
