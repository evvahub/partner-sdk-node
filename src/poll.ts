import { EvvaApiError, EvvaError, RateLimitedError } from './errors.js';
import { sleep as abortableSleep } from './internal/util.js';

/**
 * Polling with backoff — the FALLBACK for statuses that have no event (media processing, AI jobs, scheduled posts), so
 * that thousands of applications polling do not overload the API. Prefer the durable feed, realtime or webhooks
 * wherever an event exists.
 *
 * Wait i (1-based) is full jitter `random · min(maxDelay, initialDelay · factor^(i−1))`, never under `minDelay` (no
 * tight loop), and never past `maxWait` in total. A 429 or 503 the HTTP client gave up on is not fatal: the poll waits
 * at least its `Retry-After` and asks again. Every other error ends the poll. Cancellable with `signal`.
 * The same contract in all four SDKs (TypeScript `waitFor`, Python `wait_for` / `async_wait_for`, Go `WaitFor`, PHP).
 */
export interface WaitForOptions<T> {
  /** Stop when this says the value is terminal (ready, failed, published, …). */
  readonly until: (value: T) => boolean;
  /** Default 1000 ms. */
  readonly initialDelayMs?: number;
  /** Default 2. */
  readonly factor?: number;
  /** The interval ceiling. Default 30 000 ms. */
  readonly maxDelayMs?: number;
  /** The floor of every wait — never a tight loop. Default 500 ms. */
  readonly minDelayMs?: number;
  /** The total wait ceiling; `PollTimeoutError` past it. Default 600 000 ms (10 min). */
  readonly maxWaitMs?: number;
  readonly signal?: AbortSignal;
  /** Test seams. */
  readonly random?: () => number;
  readonly sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
  readonly now?: () => number;
}

export const POLL_DEFAULTS = {
  initialDelayMs: 1000,
  factor: 2,
  maxDelayMs: 30_000,
  minDelayMs: 500,
  maxWaitMs: 600_000,
} as const;

/** The status never became terminal within `maxWaitMs`. `lastValue` is what the last poll answered. */
export class PollTimeoutError<T = unknown> extends EvvaError {
  readonly lastValue: T | undefined;

  constructor(waitedMs: number, lastValue: T | undefined) {
    super(`the status did not become terminal within ${waitedMs} ms`, 'POLL_TIMEOUT');
    this.lastValue = lastValue;
  }
}

/** The wait before poll `attempt + 1` (attempt ≥ 1), and the Retry-After floor when the server sent one. */
export function pollDelay(attempt: number, options: Partial<WaitForOptions<unknown>> = {}, retryAfterMs: number | null = null): number {
  const initial = options.initialDelayMs ?? POLL_DEFAULTS.initialDelayMs;
  const factor = options.factor ?? POLL_DEFAULTS.factor;
  const max = Math.max(options.maxDelayMs ?? POLL_DEFAULTS.maxDelayMs, 0);
  const min = Math.min(options.minDelayMs ?? POLL_DEFAULTS.minDelayMs, max);
  const ceiling = Math.min(max, initial * factor ** Math.max(0, attempt - 1));
  const jittered = Math.max(min, (options.random ?? Math.random)() * ceiling);
  return retryAfterMs === null ? jittered : Math.max(jittered, retryAfterMs);
}

/**
 * Poll `fetch` until `until(value)` holds; returns that value. `fetch` receives the signal to pass to the SDK call.
 * Throws `PollTimeoutError` past `maxWaitMs`, the abort reason when `signal` aborts, and any non-429/503 error.
 */
export async function waitFor<T>(fetch: (signal?: AbortSignal) => Promise<T>, options: WaitForOptions<T>): Promise<T> {
  const now = options.now ?? Date.now;
  const sleep = options.sleep ?? abortableSleep;
  const maxWait = options.maxWaitMs ?? POLL_DEFAULTS.maxWaitMs;
  const started = now();
  let last: T | undefined;
  for (let attempt = 1; ; attempt += 1) {
    options.signal?.throwIfAborted();
    let retryAfterMs: number | null = null;
    try {
      last = await fetch(options.signal);
      if (options.until(last)) return last;
    } catch (error) {
      const overloaded = error instanceof RateLimitedError || (error instanceof EvvaApiError && error.status === 503);
      if (!overloaded) throw error;
      retryAfterMs = (error as EvvaApiError).retryAfterMs;
    }
    const delay = pollDelay(attempt, options as Partial<WaitForOptions<unknown>>, retryAfterMs);
    const waited = now() - started;
    if (waited + delay > maxWait) throw new PollTimeoutError<T>(waited, last);
    await sleep(delay, options.signal);
  }
}
