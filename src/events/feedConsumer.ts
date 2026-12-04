import { EVENT_RETENTION_MS } from '../contract.js';
import {
  AuthError,
  CursorExpiredError,
  EvvaError,
  NotFoundError,
  PermissionError,
  ValidationError,
} from '../errors.js';
import { abortReason, fullJitterDelay, isAbortError, sleep, type BackoffPolicy } from '../internal/util.js';
import { safeLogger, type Logger } from '../redact.js';
import type { PartnerEvent } from './envelope.js';
import { InMemoryCheckpointStore, InMemoryDedupStore, type CheckpointStore, type DedupStore } from './stores.js';

export interface EventContext {
  /** Where the event came from. */
  readonly source: 'feed' | 'realtime';
  /**
   * Aborted only when a graceful stop's deadline passes while this handler is still running. A stop does
   * NOT abort a handler that finishes in time — the in-flight event is completed and checkpointed.
   */
  readonly signal: AbortSignal;
  /** 1 for the first try, then 2, 3… while the handler keeps failing and the policy says retry. */
  readonly attempt: number;
}

export type EventHandler = (event: PartnerEvent, context: EventContext) => Promise<void> | void;

export type HandlerErrorDecision = 'retry' | 'skip' | 'stop';

export interface FeedPage {
  readonly items: readonly PartnerEvent[];
  readonly nextCursor: string | null;
  readonly hasMore: boolean;
}

/** What the consumer needs from the API: one page of the feed after a cursor. */
export interface FeedSource {
  list(options: { after?: string; limit?: number; signal?: AbortSignal }): Promise<FeedPage>;
}

export interface FeedConsumerOptions {
  /** Checkpoint key. One running consumer per id. */
  readonly consumerId: string;
  readonly handler: EventHandler;
  /** Default: in-memory (NOT durable — a restart replays the whole retention window; a warning is logged). */
  readonly checkpointStore?: CheckpointStore;
  /** Default: in-memory (NOT durable). */
  readonly dedupStore?: DedupStore;
  /** How long a handled eventId is remembered. Default: the feed retention (7 days). */
  readonly dedupTtlMs?: number;
  /** Page size. Default 100. */
  readonly pageSize?: number;
  /** Wait between polls when the feed is drained. Default 2 s. */
  readonly idleDelayMs?: number;
  /** Save the checkpoint after every N handled events (and always at a page end and on stop). Default 1. */
  readonly checkpointEvery?: number;
  /** Where to start when the store has no checkpoint. Default: the oldest retained event. */
  readonly initialCursor?: string | null;
  /** Backoff for failed polls and failing handlers. Default 500 ms … 30 s, full jitter. */
  readonly backoff?: BackoffPolicy;
  /**
   * The checkpoint fell out of retention (`410 CURSOR_EXPIRED`): events were missed and cannot be replayed.
   * Resync from REST here (`conversations.iterate` with `sort: 'recent'`, `messages.iterateBefore`), then return
   * the cursor to continue from — or `null` to continue from the oldest retained event. Without this callback the
   * consumer stops with the `CursorExpiredError`.
   */
  readonly onCursorExpired?: (info: { expiredCursor: string | null; error: CursorExpiredError }) => Promise<string | null | void>;
  /** Decide what a failing handler means. Default: `retry` with backoff (at-least-once; the event blocks). */
  readonly onHandlerError?: (error: unknown, event: PartnerEvent, attempt: number) => HandlerErrorDecision | Promise<HandlerErrorDecision>;
  /** Observe transient poll failures (the consumer keeps going). */
  readonly onPollError?: (error: unknown) => void;
  readonly logger?: Logger;
}

export class ConsumerStoppedByHandlerError extends EvvaError {
  constructor(readonly eventId: string, cause: unknown) {
    super(`handler asked the consumer to stop at event ${eventId}`, 'CONSUMER_STOPPED_BY_HANDLER', { cause });
  }
}

/**
 * Durable feed consumer — `GET /partner/v1/events?after=&limit=` in a loop.
 *
 * GUARANTEES
 *   · AT-LEAST-ONCE: the checkpoint advances only AFTER the handler resolved (and after the dedup record was
 *     written), so a crash at any point re-delivers rather than loses.
 *   · DEDUP: an eventId already in the DedupStore is skipped (and checkpointed past) without calling the
 *     handler — this is what makes at-least-once tolerable, and it is only as durable as the store.
 *   · ORDER: events are handled one at a time, in feed order.
 *   · GRACEFUL STOP: `stop()` cancels polling and waits for the in-flight handler, then saves the checkpoint.
 */
export class FeedConsumer {
  private stopping = false;
  private runPromise: Promise<void> | null = null;
  private loopAbort = new AbortController();
  private handlerAbort = new AbortController();
  private cursorValue: string | null = null;
  private dirty = false;
  private sinceSave = 0;
  private readonly checkpoints: CheckpointStore;
  private readonly dedup: DedupStore;
  private readonly logger: Logger;
  /** Events the handler completed (dedup skips excluded). */
  handledCount = 0;
  skippedDuplicates = 0;

  constructor(private readonly source: FeedSource, private readonly options: FeedConsumerOptions) {
    if (!options.consumerId) throw new TypeError('consumerId is required');
    if (typeof options.handler !== 'function') throw new TypeError('handler is required');
    this.logger = safeLogger(options.logger);
    if (options.checkpointStore === undefined) {
      this.logger.warn('FeedConsumer is using an IN-MEMORY checkpoint store: a restart replays the retention window');
    }
    this.checkpoints = options.checkpointStore ?? new InMemoryCheckpointStore();
    this.dedup = options.dedupStore ?? new InMemoryDedupStore();
  }

  get cursor(): string | null {
    return this.cursorValue;
  }

  get running(): boolean {
    return this.runPromise !== null;
  }

  /** Run until `stop()` (resolves) or a fatal error (rejects). Calling it twice returns the same run. */
  start(): Promise<void> {
    if (this.runPromise === null) {
      this.stopping = false;
      this.loopAbort = new AbortController();
      this.handlerAbort = new AbortController();
      const run = this.loop(false).finally(() => {
        if (this.runPromise === run) this.runPromise = null;
      });
      this.runPromise = run;
    }
    return this.runPromise;
  }

  /**
   * Catch up once: handle everything currently in the feed after the checkpoint, then resolve with the
   * number of events handled. Used for "replay from checkpoint" and by the realtime fallback.
   */
  async drain(): Promise<number> {
    if (this.runPromise !== null) throw new EvvaError('consumer is already running', 'CONSUMER_RUNNING');
    this.stopping = false;
    this.loopAbort = new AbortController();
    this.handlerAbort = new AbortController();
    const before = this.handledCount;
    const run = this.loop(true);
    this.runPromise = run.then(
      () => undefined,
      () => undefined
    );
    try {
      await run;
    } finally {
      this.runPromise = null;
    }
    return this.handledCount - before;
  }

  /**
   * Graceful stop: no new poll, no new event; the in-flight handler is allowed `timeoutMs` (default 30 s)
   * to finish before its `signal` is aborted. Resolves after the checkpoint is saved.
   */
  async stop(options: { timeoutMs?: number } = {}): Promise<void> {
    const run = this.runPromise;
    this.stopping = true;
    this.loopAbort.abort(stopReason());
    if (run === null) return;
    const deadline = setTimeout(() => this.handlerAbort.abort(stopReason()), options.timeoutMs ?? 30_000);
    deadline.unref?.();
    try {
      await run.catch(() => undefined);
    } finally {
      clearTimeout(deadline);
    }
  }

  private async loop(drainOnce: boolean): Promise<void> {
    const consumerId = this.options.consumerId;
    this.cursorValue = (await this.checkpoints.load(consumerId)) ?? this.options.initialCursor ?? null;
    const backoff = this.options.backoff ?? { baseMs: 500, maxMs: 30_000 };
    let failures = 0;
    try {
      while (!this.stopping) {
        let page: FeedPage;
        try {
          // Without `after` the feed starts at the oldest retained event.
          page = await this.source.list({
            ...(this.cursorValue === null ? {} : { after: this.cursorValue }),
            limit: this.options.pageSize ?? 100,
            signal: this.loopAbort.signal,
          });
          failures = 0;
        } catch (error) {
          if (this.stopping && (isAbortError(error) || this.loopAbort.signal.aborted)) break;
          if (error instanceof CursorExpiredError) {
            await this.recoverExpiredCursor(error);
            continue;
          }
          if (isFatal(error)) throw error;
          failures += 1;
          this.options.onPollError?.(error);
          this.logger.warn('event feed poll failed; backing off', { error, failures });
          if (!(await this.pause(fullJitterDelay(failures - 1, backoff)))) break;
          continue;
        }

        for (const event of page.items) {
          if (this.stopping) break;
          const outcome = await this.process(event);
          if (outcome === 'interrupted') break;
        }
        if (this.stopping) break;
        // Every item of the page was handled. The server's nextCursor may lie past rows this application
        // cannot see (filtered by grants at read time); adopting it keeps the next poll from re-reading them.
        if (page.nextCursor !== null && page.nextCursor !== this.cursorValue) {
          this.cursorValue = page.nextCursor;
          this.dirty = true;
        }
        await this.flush();
        if (!page.hasMore) {
          if (drainOnce) break;
          if (!(await this.pause(this.options.idleDelayMs ?? 2000))) break;
        }
      }
    } finally {
      await this.flush();
    }
  }

  private async process(event: PartnerEvent): Promise<'done' | 'interrupted'> {
    if (await this.dedup.seen(event.eventId)) {
      this.skippedDuplicates += 1;
      await this.advance(event.cursor);
      return 'done';
    }
    const backoff = this.options.backoff ?? { baseMs: 500, maxMs: 30_000 };
    for (let attempt = 1; ; attempt += 1) {
      try {
        await this.options.handler(event, { source: 'feed', signal: this.handlerAbort.signal, attempt });
        break;
      } catch (error) {
        const decision = (await this.options.onHandlerError?.(error, event, attempt)) ?? 'retry';
        if (decision === 'skip') {
          this.logger.warn('handler failed; event skipped by policy', { eventId: event.eventId, type: event.type, error });
          break;
        }
        if (decision === 'stop') throw new ConsumerStoppedByHandlerError(event.eventId, error);
        this.logger.warn('handler failed; retrying', { eventId: event.eventId, type: event.type, attempt, error });
        if (this.stopping) return 'interrupted';
        if (!(await this.pause(fullJitterDelay(attempt - 1, backoff)))) return 'interrupted';
      }
    }
    // Dedup record FIRST, checkpoint second: a crash between them re-delivers an event the store already
    // knows, which is skipped — the reverse order could skip an event that was never recorded.
    await this.dedup.remember(event.eventId, this.options.dedupTtlMs ?? EVENT_RETENTION_MS);
    this.handledCount += 1;
    await this.advance(event.cursor);
    return 'done';
  }

  private async advance(cursor: string): Promise<void> {
    this.cursorValue = cursor;
    this.dirty = true;
    this.sinceSave += 1;
    if (this.sinceSave >= Math.max(1, this.options.checkpointEvery ?? 1)) await this.flush();
  }

  private async flush(): Promise<void> {
    if (!this.dirty || this.cursorValue === null) return;
    await this.checkpoints.save(this.options.consumerId, this.cursorValue);
    this.dirty = false;
    this.sinceSave = 0;
  }

  private async recoverExpiredCursor(error: CursorExpiredError): Promise<void> {
    const expired = this.cursorValue;
    if (this.options.onCursorExpired === undefined) throw error;
    this.logger.warn('event cursor expired; resyncing from REST', { requestId: error.requestId });
    const next = await this.options.onCursorExpired({ expiredCursor: expired, error });
    this.cursorValue = typeof next === 'string' && next.length > 0 ? next : null;
    if (this.cursorValue !== null) {
      this.dirty = true;
      await this.flush();
    }
  }

  /** Sleep unless stopped. Returns false when the stop interrupted the wait. */
  private async pause(ms: number): Promise<boolean> {
    try {
      await sleep(ms, this.loopAbort.signal);
      return !this.stopping;
    } catch {
      return false;
    }
  }
}

function isFatal(error: unknown): boolean {
  return (
    error instanceof AuthError ||
    error instanceof PermissionError ||
    error instanceof ValidationError ||
    error instanceof NotFoundError ||
    (error instanceof EvvaError && error.code === 'INVALID_EVENT')
  );
}

function stopReason(): unknown {
  return abortReason(undefined);
}
