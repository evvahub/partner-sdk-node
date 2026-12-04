import { EVENT_RETENTION_MS } from '../contract.js';
import type { TokenProvider } from '../auth/tokenProvider.js';
import { safeLogger, type Logger } from '../redact.js';
import {
  RealtimeClient,
  type RealtimeClientOptions,
  type RealtimeEvent,
  type ResyncInfo,
} from '../realtime/realtimeClient.js';
import type { EventsResource } from './eventsResource.js';
import { FeedConsumer, type EventHandler, type FeedConsumerOptions, type HandlerErrorDecision } from './feedConsumer.js';
import type { PartnerEvent } from './envelope.js';
import { InMemoryCheckpointStore, InMemoryDedupStore, type CheckpointStore, type DedupStore } from './stores.js';

export interface EventStreamOptions {
  readonly consumerId: string;
  readonly handler: EventHandler;
  /** Channels to hold on realtime, e.g. `[applicationChannel(app.applicationId)]`. */
  readonly channels: readonly string[];
  readonly checkpointStore?: CheckpointStore;
  readonly dedupStore?: DedupStore;
  readonly dedupTtlMs?: number;
  /**
   * Catch up from the feed this often even while realtime is healthy. Realtime publication is at-most-once
   * after commit, so a frame can be lost without leaving a sequence gap; the periodic catch-up is what turns
   * "usually instant" into "never lost". Default 60 s.
   */
  readonly catchUpIntervalMs?: number;
  /** Feed polling cadence once realtime has failed for good. Default 2 s. */
  readonly feedOnlyPollMs?: number;
  readonly onCursorExpired?: FeedConsumerOptions['onCursorExpired'];
  readonly onHandlerError?: (error: unknown, event: PartnerEvent, attempt: number) => HandlerErrorDecision | Promise<HandlerErrorDecision>;
  /** Realtime payloads that are not event envelopes (content-free invalidation signals). */
  readonly onSignal?: (event: RealtimeEvent) => void | Promise<void>;
  readonly onResync?: (info: ResyncInfo) => void;
  readonly onError?: (error: unknown) => void;
  /** Extra realtime settings (transport factory, heartbeat, backoff…). */
  readonly realtime?: Partial<Omit<RealtimeClientOptions, 'url' | 'tokenProvider' | 'channels' | 'handler'>>;
  readonly logger?: Logger;
}

/**
 * Realtime for latency + the durable feed for completeness, with ONE handler and ONE dedup store.
 *
 *   start: catch up from the checkpoint → open realtime → keep catching up every `catchUpIntervalMs`
 *   realtime event (envelope) → dedup → handler → remember (realtime never moves the feed checkpoint)
 *   RESUME_REJECTED / gap / refused resume → immediate catch-up from the last checkpoint
 *   realtime fails for good → feed-only polling
 *
 * Handlers never run concurrently, so an event arriving on both paths is handled once (dedup is checked
 * inside the critical section). Delivery is at-least-once; deduplicate side effects by `eventId`.
 */
export class EventStream {
  private readonly checkpoints: CheckpointStore;
  private readonly dedup: DedupStore;
  private readonly feed: FeedConsumer;
  private readonly realtime: RealtimeClient;
  private readonly logger: Logger;
  private chain: Promise<unknown> = Promise.resolve();
  private catchUpTimer: ReturnType<typeof setInterval> | null = null;
  private catchingUp: Promise<void> | null = null;
  private catchUpAgain = false;
  private stopped = false;
  private feedOnly = false;

  constructor(
    deps: { events: EventsResource; tokenProvider: TokenProvider; realtimeUrl: string },
    private readonly options: EventStreamOptions
  ) {
    this.logger = safeLogger(options.logger);
    if (options.checkpointStore === undefined) {
      this.logger.warn('EventStream is using an IN-MEMORY checkpoint store: a restart replays the retention window');
    }
    this.checkpoints = options.checkpointStore ?? new InMemoryCheckpointStore();
    this.dedup = options.dedupStore ?? new InMemoryDedupStore();
    const ttl = options.dedupTtlMs ?? EVENT_RETENTION_MS;

    this.feed = new FeedConsumer(deps.events, {
      consumerId: options.consumerId,
      checkpointStore: this.checkpoints,
      dedupStore: this.dedup,
      dedupTtlMs: ttl,
      ...(options.onCursorExpired === undefined ? {} : { onCursorExpired: options.onCursorExpired }),
      ...(options.onHandlerError === undefined ? {} : { onHandlerError: options.onHandlerError }),
      ...(options.logger === undefined ? {} : { logger: options.logger }),
      handler: (event, context) =>
        this.exclusive(async () => {
          // Re-checked INSIDE the critical section: realtime may have handled it while we waited.
          if (await this.dedup.seen(event.eventId)) return;
          await options.handler(event, context);
        }),
    });

    this.realtime = new RealtimeClient({
      ...(options.realtime ?? {}),
      url: deps.realtimeUrl,
      tokenProvider: deps.tokenProvider,
      channels: options.channels,
      ...(options.logger === undefined ? {} : { logger: options.logger }),
      ...(options.onHandlerError === undefined
        ? {}
        : {
            onHandlerError: async (error: unknown, event: RealtimeEvent, attempt: number) => {
              if (event.event === null) return 'skip';
              const decision = await options.onHandlerError!(error, event.event, attempt);
              // 'stop' is a feed-consumer decision; on realtime the event is simply left to the feed.
              return decision === 'retry' ? 'retry' : 'skip';
            },
          }),
      handler: async (event, context) => {
        const envelope = event.event;
        if (envelope === null) {
          await options.onSignal?.(event);
          return;
        }
        await this.exclusive(async () => {
          if (await this.dedup.seen(envelope.eventId)) return;
          await options.handler(envelope, { source: 'realtime', signal: context.signal, attempt: context.attempt });
          await this.dedup.remember(envelope.eventId, ttl);
        });
      },
      onResyncNeeded: (info) => {
        options.onResync?.(info);
        this.scheduleCatchUp();
      },
      onError: (error) => options.onError?.(error),
    });
  }

  get realtimeState(): string {
    return this.realtime.currentState;
  }

  /** Catch up, then open realtime. Resolves when realtime is open (or the stream fell back to feed-only). */
  async start(): Promise<void> {
    this.stopped = false;
    await this.catchUp();
    try {
      await this.realtime.start();
    } catch (error) {
      this.options.onError?.(error);
      this.logger.error('realtime unavailable; continuing on the durable feed only', { error });
      this.feedOnly = true;
    }
    this.realtime.closed().catch((error: unknown) => {
      if (this.stopped) return;
      this.options.onError?.(error);
      this.logger.error('realtime failed; continuing on the durable feed only', { error });
      this.feedOnly = true;
      this.rescheduleCatchUps();
    });
    this.rescheduleCatchUps();
  }

  /** Run a catch-up from the feed now (coalesced with one already running). */
  catchUp(): Promise<void> {
    if (this.catchingUp !== null) {
      this.catchUpAgain = true;
      return this.catchingUp;
    }
    const run = (async () => {
      do {
        this.catchUpAgain = false;
        try {
          const count = await this.feed.drain();
          if (count > 0) this.logger.debug('caught up from the feed', { events: count });
        } catch (error) {
          this.options.onError?.(error);
          this.logger.warn('feed catch-up failed', { error });
          throw error;
        }
      } while (this.catchUpAgain && !this.stopped);
    })().finally(() => {
      this.catchingUp = null;
    });
    this.catchingUp = run;
    return run;
  }

  async stop(options: { timeoutMs?: number } = {}): Promise<void> {
    this.stopped = true;
    if (this.catchUpTimer !== null) clearInterval(this.catchUpTimer);
    this.catchUpTimer = null;
    await Promise.all([this.realtime.stop(options), this.feed.stop(options)]);
    await this.chain.catch(() => undefined);
  }

  private scheduleCatchUp(): void {
    if (this.stopped) return;
    this.catchUp().catch(() => undefined);
  }

  private rescheduleCatchUps(): void {
    if (this.stopped) return;
    if (this.catchUpTimer !== null) clearInterval(this.catchUpTimer);
    const every = this.feedOnly ? (this.options.feedOnlyPollMs ?? 2000) : (this.options.catchUpIntervalMs ?? 60_000);
    this.catchUpTimer = setInterval(() => this.scheduleCatchUp(), every);
    this.catchUpTimer.unref?.();
  }

  /** Serialise handler invocations across both paths. */
  private exclusive<T>(task: () => Promise<T>): Promise<T> {
    const next = this.chain.then(task, task);
    this.chain = next.catch(() => undefined);
    return next;
  }
}
