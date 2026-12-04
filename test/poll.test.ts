import { describe, expect, it } from 'vitest';
import { EvvaApiError, NotFoundError, PollTimeoutError, RateLimitedError, ServerError, pollDelay, waitFor } from '../src/index.js';

/** A fake clock: `sleep` advances it and records every wait; nothing really waits. */
function fakeClock() {
  let now = 0;
  const waits: number[] = [];
  return {
    waits,
    now: () => now,
    sleep: async (ms: number, signal?: AbortSignal) => {
      signal?.throwIfAborted();
      waits.push(ms);
      now += ms;
    },
  };
}

const apiError = (Kind: typeof EvvaApiError, status: number, retryAfterMs: number | null) =>
  new Kind({ status, code: 'BUSY', message: 'busy', requestId: 'r', details: undefined, retryAfterMs });

describe('waitFor: polling with backoff for statuses without events', () => {
  it('backs off exponentially with full jitter under a 30 s ceiling and stops on the terminal state', async () => {
    const clock = fakeClock();
    const states = ['PROCESSING', 'PROCESSING', 'PROCESSING', 'PROCESSING', 'PROCESSING', 'PROCESSING', 'PROCESSING', 'READY'];
    let calls = 0;
    const result = await waitFor(async () => states[calls++]!, { until: (s) => s === 'READY', random: () => 1, ...clock });
    expect(result).toBe('READY');
    expect(calls).toBe(8);
    expect(clock.waits).toEqual([1000, 2000, 4000, 8000, 16000, 30000, 30000]); // random = 1: the ceiling itself
  });

  it('never a tight loop: a zero jitter draw still waits the floor', async () => {
    const clock = fakeClock();
    let calls = 0;
    await waitFor(async () => ++calls, { until: (n) => n === 3, random: () => 0, ...clock });
    expect(clock.waits).toEqual([500, 500]);
    expect(pollDelay(1, { random: () => 0.5 })).toBe(500);
    expect(pollDelay(3, { random: () => 0.5 })).toBe(2000);
  });

  it('a 429 or 503 is not fatal: it waits at least Retry-After and asks again; other errors end the poll', async () => {
    const clock = fakeClock();
    const answers: (string | Error)[] = [apiError(RateLimitedError, 429, 7000), apiError(ServerError, 503, 12_000), 'DONE'];
    let i = 0;
    const done = await waitFor(
      async () => {
        const next = answers[i++]!;
        if (next instanceof Error) throw next;
        return next;
      },
      { until: (s) => s === 'DONE', random: () => 0, ...clock }
    );
    expect(done).toBe('DONE');
    expect(clock.waits).toEqual([7000, 12_000]);
    const missing = apiError(NotFoundError, 404, null);
    await expect(waitFor(async () => Promise.reject(missing), { until: () => true, ...fakeClock() })).rejects.toBe(missing);
  });

  it('gives up past maxWait with the last value, and is cancellable', async () => {
    const clock = fakeClock();
    const timeout = await waitFor(async () => 'PROCESSING', { until: () => false, maxWaitMs: 10_000, random: () => 1, ...clock }).catch(
      (e: unknown) => e
    );
    expect(timeout).toBeInstanceOf(PollTimeoutError);
    expect((timeout as PollTimeoutError).lastValue).toBe('PROCESSING');
    expect(clock.waits.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(10_000);
    const controller = new AbortController();
    controller.abort(new Error('stopped'));
    await expect(waitFor(async () => 'x', { until: () => false, signal: controller.signal, ...fakeClock() })).rejects.toThrow('stopped');
  });
});
