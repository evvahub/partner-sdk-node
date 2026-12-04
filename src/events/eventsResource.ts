import { OPERATIONS, QUERY, pathFor } from '../contract.js';
import type { HttpClient } from '../http/httpClient.js';
import { Paginator, toPage } from '../pagination.js';
import type { Logger } from '../redact.js';
import { parseEventEnvelope, type PartnerEvent } from './envelope.js';
import { FeedConsumer, type FeedConsumerOptions, type FeedPage, type FeedSource } from './feedConsumer.js';

export interface ListEventsOptions {
  /** Exclusive cursor; omit for the oldest retained event. */
  readonly after?: string;
  /** 1…1000; default chosen by the server. */
  readonly limit?: number;
  readonly signal?: AbortSignal;
}

/** The durable event feed and its consumer-group checkpoints. */
export class EventsResource implements FeedSource {
  constructor(private readonly http: HttpClient, private readonly logger?: Logger) {}

  /** One page after `after`. A cursor out of retention raises `CursorExpiredError` (410). */
  async list(options: ListEventsOptions = {}): Promise<FeedPage> {
    // The API accepts 1…1000 events per page.
    if (options.limit !== undefined && (!Number.isInteger(options.limit) || options.limit < 1 || options.limit > 1000)) {
      throw new RangeError('limit must be an integer in 1…1000');
    }
    const response = await this.http.request<unknown>({
      method: OPERATIONS.eventsList.method,
      path: pathFor('eventsList', {}),
      query: { [QUERY.after]: options.after, [QUERY.limit]: options.limit },
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    });
    const page = toPage<unknown>(response.data);
    return { items: page.items.map((item) => parseEventEnvelope(item)), nextCursor: page.nextCursor, hasMore: page.hasMore };
  }

  /** Iterate every retained event after `after` (stops at the head; does not wait for new events). */
  iterate(options: Omit<ListEventsOptions, 'after'> & { after?: string } = {}): Paginator<PartnerEvent> {
    return new Paginator<PartnerEvent>(
      (cursor, signal) =>
        this.list({
          ...(cursor === null ? {} : { after: cursor }),
          ...(options.limit === undefined ? {} : { limit: options.limit }),
          ...(signal === undefined ? {} : { signal }),
        }),
      options.after ?? null,
      options.signal
    );
  }

  /** A long-running, checkpointing consumer of this feed. */
  consumer(options: FeedConsumerOptions): FeedConsumer {
    return new FeedConsumer(this, { ...(this.logger === undefined ? {} : { logger: this.logger }), ...options });
  }

  /**
   * Acquire, take over or renew a consumer group's partition lease (`GET /events/checkpoints`, served by E2): answers
   * the group's committed `cursor` and the lease's `fencingToken`. `409 LEASE_HELD` (with `Retry-After`) while another
   * member holds a requested partition; pass `fencingToken` back to renew. Python `events.get_checkpoint`, Go
   * `Events.GetCheckpoint` — the same parameters.
   */
  async getCheckpoint(
    consumer: string,
    options: { partitions?: readonly number[]; fencingToken?: string; signal?: AbortSignal } = {}
  ): Promise<{ consumer: string; cursor: string | null; fencingToken: string; leaseExpiresAt: string; partitions: number[] }> {
    const response = await this.http.request<{
      consumer: string;
      cursor: string | null;
      fencingToken: string;
      leaseExpiresAt: string;
      partitions: number[];
    }>({
      method: OPERATIONS.eventCheckpointGet.method,
      path: pathFor('eventCheckpointGet', {}),
      query: {
        [QUERY.consumer]: consumer,
        [QUERY.partitions]: options.partitions === undefined ? undefined : options.partitions.join(','),
        [QUERY.fencingToken]: options.fencingToken,
      },
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    });
    return response.data;
  }

  /**
   * Commit a consumer group's position under the lease's token (`POST /events/checkpoints`, served by E2). `409
   * STALE_FENCING_TOKEN` / `NOT_LEASED` when another member took the lease over. The token is the decimal string
   * `getCheckpoint` returned.
   */
  async commitCheckpoint(
    input: { consumer: string; cursor: string; fencingToken: string },
    options: { signal?: AbortSignal; idempotencyKey?: string } = {}
  ): Promise<void> {
    await this.http.request<unknown>({
      method: OPERATIONS.eventCheckpointCommit.method,
      path: pathFor('eventCheckpointCommit', {}),
      body: { consumer: input.consumer, cursor: input.cursor, fencingToken: input.fencingToken },
      ...(options.idempotencyKey === undefined ? {} : { idempotencyKey: options.idempotencyKey }),
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    });
  }
}
