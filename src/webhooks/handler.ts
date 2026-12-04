import { EVENT_RETENTION_MS } from '../contract.js';
import { WebhookVerificationError, type WebhookVerificationFailure } from '../errors.js';
import type { PartnerEvent } from '../events/envelope.js';
import { InMemoryDedupStore, type DedupStore } from '../events/stores.js';
import { parseVerifiedWebhook, verifyWebhook, type HeaderBag } from './verify.js';

/**
 * A framework-agnostic webhook receiver: verify (Standard Webhooks, every configured secret), parse the envelope v1,
 * DEDUPLICATE on `eventId` with the same pluggable `DedupStore` the feed consumer uses, run your handler, and tell you
 * which HTTP status to answer.
 *
 * Delivery semantics:
 *
 *   · AT-LEAST-ONCE. A delivery your endpoint does not answer 2xx is retried — up to 12 attempts within 24 h with
 *     exponential backoff and full jitter, a `Retry-After` on your 429/503 honoured within safe bounds —
 *     then dead-lettered; the agency can replay it from the Partner Hub. 429, 5xx, timeouts and connection failures are retried; ANY OTHER
 *     non-2xx is permanent (no retry). Hence the statuses below: a duplicate answers 2xx, your own failure 500.
 *   · ONE ENDPOINT, ALL CREATORS. An endpoint receives the events of every creator the application is granted;
 *     each envelope names its `creatorId` — route on it, never on the URL.
 *   · ORDER IS NOT GUARANTEED. Deliveries are concurrent and a retry can land after a later event of the same
 *     creator. The envelope carries no sequence number and `occurredAt` is not an ordering key on its own: an
 *     integration that needs strict order reads the durable feed (one deterministic order, the same on every replay)
 *     and uses webhooks as the signal to read it.
 *   · ONE EVENT, ONE ID. `webhook-id` = `eventId` across retries, manual replays, the feed and realtime: share ONE
 *     durable `DedupStore` between this handler and your `FeedConsumer`/`EventStream` and an event is handled once
 *     whichever transport brings it first. A replay of an event you already completed answers 2xx as a duplicate.
 *
 * Dedup is recorded AFTER the handler succeeded. Two deliveries of the same `eventId` reaching THIS handler at once run
 * one after the other (the second is then a duplicate); across processes, the store decides — make the handler
 * idempotent where a duplicate would hurt. An unreadable store means "maybe new" (the event is handled, never
 * skipped); a record that cannot be written leaves the delivery handled and reports `dedupError`.
 */

/** What became of one delivery. */
export type WebhookOutcome = 'handled' | 'duplicate' | 'handler_failed' | WebhookVerificationFailure;

/**
 * The HTTP status to answer per outcome — the SAME in every official EVVA Partner SDK, pinned by the shared webhook test
 * vectors (`test/fixtures/webhook-vectors.json`, `responses`).
 */
export const WEBHOOK_RESPONSE_STATUS: Readonly<Record<WebhookOutcome, number>> = {
  handled: 204,
  duplicate: 204,
  missing_headers: 401,
  invalid_timestamp: 401,
  timestamp_too_old: 401,
  timestamp_too_new: 401,
  no_matching_signature: 401,
  invalid_payload: 400,
  // Your own secret is unusable: a configuration fault on the receiver — answer so that EVVA retries until it is fixed.
  invalid_secret: 500,
  handler_failed: 500,
};

export interface WebhookResult {
  /** Answer the delivery with this status (no body is needed). */
  readonly status: number;
  readonly outcome: WebhookOutcome;
  /** The dedup key (`webhook-id` = `eventId`) once the delivery verified, else null. */
  readonly eventId: string | null;
  /** The parsed event (handled or duplicate), else null. */
  readonly event: PartnerEvent | null;
  /** The verification error or the handler's error. */
  readonly error?: unknown;
  /** The dedup record could not be written after the handler succeeded: the event may be handled again. */
  readonly dedupError?: unknown;
}

export interface WebhookHandlerOptions {
  /** One `whsec_…` secret, or several through a rotation (old and new). */
  readonly secret: string | readonly string[];
  /** Your handler. Throwing (or rejecting) answers 500 and the delivery is retried. */
  readonly onEvent: (event: PartnerEvent) => void | Promise<void>;
  /**
   * Default: an in-memory store (NOT durable, per handler instance). Pass the store your feed consumer uses — a durable,
   * shared one for more than one process.
   */
  readonly dedupStore?: DedupStore;
  /** Default: the feed's retention (7 days), as for the feed consumer. */
  readonly dedupTtlMs?: number;
  /** Default 300 s. */
  readonly toleranceSeconds?: number;
  /** Clock in ms (tests). */
  readonly now?: () => number;
}

export interface WebhookRequest {
  readonly headers: HeaderBag;
  /** The raw request body, exactly as received. */
  readonly body: string | Uint8Array;
}

export class WebhookHandler {
  private readonly dedup: DedupStore;
  /** Deliveries in progress per eventId: a second delivery of the same event waits for the first. */
  private readonly inFlight = new Map<string, Promise<unknown>>();

  constructor(private readonly options: WebhookHandlerOptions) {
    this.dedup = options.dedupStore ?? new InMemoryDedupStore();
  }

  /** Handle one delivery; never throws for anything a delivery can cause. */
  async handle(request: WebhookRequest): Promise<WebhookResult> {
    let event: PartnerEvent;
    try {
      const verified = verifyWebhook({
        secret: this.options.secret,
        headers: request.headers,
        body: request.body,
        ...(this.options.toleranceSeconds === undefined ? {} : { toleranceSeconds: this.options.toleranceSeconds }),
        ...(this.options.now === undefined ? {} : { now: this.options.now }),
      });
      event = parseVerifiedWebhook(verified);
    } catch (error) {
      if (!(error instanceof WebhookVerificationError)) throw error;
      return { status: WEBHOOK_RESPONSE_STATUS[error.reason], outcome: error.reason, eventId: null, event: null, error };
    }
    return this.exclusive(event.eventId, () => this.deliver(event));
  }

  private async deliver(event: PartnerEvent): Promise<WebhookResult> {
    let seen = false;
    try {
      seen = await this.dedup.seen(event.eventId);
    } catch {
      // At-least-once: an unreadable store means "maybe new", never "skip".
      seen = false;
    }
    if (seen) return this.result('duplicate', event);
    try {
      await this.options.onEvent(event);
    } catch (error) {
      return { ...this.result('handler_failed', event), error };
    }
    try {
      await this.dedup.remember(event.eventId, this.options.dedupTtlMs ?? EVENT_RETENTION_MS);
    } catch (dedupError) {
      return { ...this.result('handled', event), dedupError };
    }
    return this.result('handled', event);
  }

  private result(outcome: WebhookOutcome, event: PartnerEvent): WebhookResult {
    return { status: WEBHOOK_RESPONSE_STATUS[outcome], outcome, eventId: event.eventId, event };
  }

  private async exclusive<T>(key: string, run: () => Promise<T>): Promise<T> {
    const previous = this.inFlight.get(key) ?? Promise.resolve();
    const current = previous.then(run, run);
    const tail = current.then(
      () => undefined,
      () => undefined
    );
    this.inFlight.set(key, tail);
    try {
      return await current;
    } finally {
      if (this.inFlight.get(key) === tail) this.inFlight.delete(key);
    }
  }
}
