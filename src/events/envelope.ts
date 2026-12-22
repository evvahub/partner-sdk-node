import { EVENT_FIELDS, EVENT_TYPES, type BuyerInterestSignal, type PartnerEventType } from '../contract.js';
import { EvvaError } from '../errors.js';

/**
 * Event envelope v1 — the same object on realtime, the durable feed and webhooks.
 *
 * Delivery is AT-LEAST-ONCE: deduplicate by `eventId`. ORDER: the durable feed delivers a creator's events in one
 * deterministic order, the same on every read, replay and takeover, and realtime keeps that order within a connection;
 * webhook deliveries are concurrent and retried, so they may arrive out of order — an integration that needs strict
 * order reads the feed. `occurredAt` is informational and never an ordering key on its own. The envelope carries no
 * global sequence number.
 *
 * `data` is minimal and never carries PII beyond the application's scopes; message bodies are read via REST.
 */
export interface PartnerEvent<TType extends string = PartnerEventType | (string & {}), TData = EventData<TType>> {
  /**
   * THE deduplication key: opaque and per application — the same event has the same id on the feed, realtime and
   * webhooks (it is a webhook's `webhook-id`), across retries and replays. Never parse or compare it.
   */
  readonly eventId: string;
  readonly type: TType;
  readonly schemaVersion: number;
  readonly occurredAt: string;
  readonly publishedAt: string;
  readonly applicationId: string;
  readonly agencyId: string;
  readonly creatorId: string | null;
  readonly conversationId: string | null;
  readonly correlationId: string | null;
  /**
   * Opaque, encrypted feed position just after THIS event; checkpoint it after handling. Never parse or compare it. In
   * a webhook delivery it is `whc1.`-prefixed and for correlation only — the feed refuses it as a resume point.
   */
  readonly cursor: string;
  readonly data: TData;
}

/**
 * Typed `data` per event type (minimal by design: references, closed words and instants — no bodies, no amounts; read
 * those over REST under their own scopes). Unknown types get a plain record.
 */
export interface EventDataMap {
  'conversation.created': { readonly conversationId: string; readonly createdAt?: string };
  'message.received': { readonly messageId: string; readonly conversationId: string; readonly senderRole?: string; readonly createdAt?: string };
  'message.sent': { readonly messageId: string; readonly conversationId: string; readonly authorship?: string; readonly createdAt?: string };
  // The fan's real read / client acknowledgement over the creator side's messages. `messageIds` are the covered ids (newest 40, oldest first);
  // `truncated` means more were covered — every creator-side message with `createdAt <= readThrough/deliveredThrough`
  // has the status.
  'message.read': {
    readonly conversationId: string;
    readonly messageIds: readonly string[];
    readonly truncated: boolean;
    readonly readThrough: string;
    readonly readAt: string;
  };
  'message.delivered': {
    readonly conversationId: string;
    readonly messageIds: readonly string[];
    readonly truncated: boolean;
    readonly deliveredThrough: string;
    readonly acknowledgedAt: string;
  };
  'ppv.purchased': { readonly messageId: string; readonly conversationId: string; readonly purchasedAt?: string };
  'ppv.refunded': { readonly messageId: string; readonly conversationId: string };
  'subscriber.started': { readonly buyerRef?: string | null };
  'subscriber.renewed': { readonly buyerRef?: string | null };
  'subscriber.ended': { readonly buyerRef?: string | null };
  // References, closed words and instants only: no amount, no currency, no buyer, no reason text — money and detail are
  // read over REST under their own scopes.
  'tip.received': {
    readonly orderId: string;
    readonly target: 'MESSAGE' | 'POST';
    readonly conversationId: string | null;
    readonly messageId: string | null;
    readonly paidAt: string;
  };
  'order.paid': { readonly orderId: string; readonly subject: string; readonly paidAt: string };
  'order.delivered': { readonly orderId: string; readonly subject: string; readonly deliveredAt: string };
  'order.accepted': { readonly orderId: string; readonly subject: string; readonly acceptanceKind: string; readonly acceptedAt: string };
  'order.claim_opened': {
    readonly orderId: string;
    readonly subject: string;
    readonly claimId: string;
    readonly claimKind: 'REVISION' | 'CANCELLATION' | 'DISPUTE';
    readonly reason: string;
    readonly sellerDueAt: string | null;
    readonly openedAt: string;
  };
  'order.claim_answered': {
    readonly orderId: string;
    readonly subject: string;
    readonly claimId: string;
    readonly claimKind: string;
    readonly answeredBy: 'RESPONSE' | 'REDELIVERY';
    readonly answeredAt: string;
  };
  'order.claim_resolved': {
    readonly orderId: string;
    readonly subject: string;
    readonly claimId: string;
    readonly claimKind: string;
    readonly resolution: 'NO_ACTION' | 'REVISION_GRANTED' | 'MONEY_RETURNED_ELSEWHERE';
    readonly resolvedAt: string;
  };
  'order.refund_requested': { readonly orderId: string; readonly subject: string; readonly requestId: string; readonly reason: string; readonly requestedAt: string };
  'order.refund_request_declined': { readonly orderId: string; readonly subject: string; readonly requestId: string; readonly declinedAt: string };
  'order.refunded': { readonly orderId: string; readonly subject: string; readonly full: boolean; readonly refundedAt: string };
  'marketplace.request.changed': { readonly requestId: string; readonly state: 'OPEN' | 'CLOSED'; readonly version: number; readonly changedAt: string };
  'marketplace.match.changed': { readonly matchId: string; readonly requestId: string; readonly state: string; readonly changedAt: string };
  'marketplace.proposal.changed': {
    readonly proposalId: string;
    readonly subjectKind: 'LISTING' | 'CUSTOM_REQUEST';
    readonly subjectId: string;
    readonly state: 'OPEN' | 'ACCEPTED' | 'DECLINED' | 'WITHDRAWN';
    readonly version: number;
    readonly changedAt: string;
  };
  'marketplace.deal.accepted': {
    readonly dealId: string;
    readonly proposalId: string;
    readonly subjectKind: 'LISTING' | 'CUSTOM_REQUEST';
    readonly subjectId: string;
    readonly agreedAt: string;
  };
  'content.published': { readonly contentId: string; readonly via: 'MANUAL' | 'SCHEDULED'; readonly publishedAt: string };
  'content.retracted': { readonly contentId: string; readonly reason: 'ARCHIVED' | 'DELETED'; readonly retractedAt: string };
  'content.removed': { readonly contentId: string; readonly removedAt: string };
  'content.review_decided': { readonly contentId: string; readonly decision: 'APPROVED' | 'REJECTED'; readonly revision: number; readonly decidedAt: string };
  'comment.created': {
    readonly commentId: string;
    readonly targetKind: 'CONTENT' | 'CREATOR';
    readonly contentId: string | null;
    readonly authorRole: 'CREATOR' | 'FAN';
    readonly createdAt: string;
  };
  'comment.deleted': { readonly commentId: string; readonly targetKind: 'CONTENT' | 'CREATOR'; readonly contentId: string | null; readonly deletedAt: string };
  'media.quarantined': { readonly mediaAssetId: string; readonly quarantinedAt: string };
  'media.released': { readonly mediaAssetId: string; readonly releasedAt: string };
  'media.bytes_lost': { readonly mediaAssetId: string; readonly recoverability: 'REGENERABLE' | 'IRRECOVERABLE'; readonly detectedAt: string };
  // `outcome` SENT (delivered) or PARTIALLY_FAILED (failed): the server's shape.
  'mass_message.delivered': { readonly massMessageId: string; readonly outcome?: 'SENT'; readonly completedAt?: string };
  'mass_message.failed': { readonly massMessageId: string; readonly outcome?: 'PARTIALLY_FAILED'; readonly completedAt?: string };
  'automation.paused': { readonly reason?: string };
  // Conversation coordination.
  'lease.lost': { readonly conversationId: string; readonly fencingToken?: string; readonly reason?: string; readonly lostAt?: string };
  'lease.acquired': {
    readonly conversationId: string;
    readonly holderKind?: string;
    readonly applicationId?: string | null;
    readonly expiresAt?: string;
    readonly acquiredAt?: string;
  };
  'handoff.requested': {
    readonly conversationId: string;
    readonly to?: string;
    readonly applicationId?: string | null;
    readonly requestedByKind?: string;
    readonly requestedAt?: string;
  };
  'automation.resumed': { readonly conversationId: string; readonly resumedByKind?: string; readonly resumedAt?: string };
  'handoff.completed': {
    readonly conversationId: string;
    readonly to?: string;
    readonly applicationId?: string | null;
    readonly completedByKind?: string;
    readonly completedAt?: string;
  };
  'grant.changed': { readonly creatorId?: string; readonly scopes?: readonly string[] };
  'access.revoked': { readonly creatorId?: string; readonly reason?: string };
  // The approval id to send back as `Partner-Approval-Id` — never the payload, an amount or who decided.
  'approval.requested': {
    readonly approvalId: string;
    readonly creatorId: string;
    readonly operation: string;
    readonly status: 'PENDING';
    readonly reason: 'NO_POLICY' | 'POLICY_REQUIRES_APPROVAL' | 'LIMIT_EXCEEDED';
    readonly requestedAt: string;
    readonly expiresAt: string;
  };
  'approval.decided': {
    readonly approvalId: string;
    readonly creatorId: string;
    readonly operation: string;
    readonly decision: 'APPROVED' | 'DECLINED' | 'REVOKED';
    /** Set for REVOKED: POLICY_REPLACED | APPLICATION_NOT_ACTIVE | AGENCY_SUSPENDED | ACCESS_WITHDRAWN | CREATOR_INTEGRATIONS_HELD | CREATOR_RESTRICTED | OPERATION_NOT_EXPOSED. */
    readonly reason?: string;
    readonly decidedAt: string;
    readonly expiresAt: string;
  };
  // The endpoint's id, the stage, when the episode began and how long it has lasted; never the URL or a response.
  'webhook.endpoint_unreachable': {
    readonly endpointId: string;
    readonly stage: 'WARNING' | 'CRITICAL' | 'DISABLED' | 'RECOVERED';
    readonly failingSince: string;
    readonly hoursUnreachable: number;
    /** Hours from `failingSince` at which the endpoint is disabled; `null` once it is, and for RECOVERED. */
    readonly disablesAfterHours: number | null;
  };
  // A buyer showed interest in the creator (`read:buyer_interest`). A profile view is reported at most once per buyer,
  // creator and UTC day; at most 20 per buyer, creator and UTC day reach an application (the summary of
  // `buyerInterest.list` still counts the rest). The envelope's `conversationId` is null, and its `occurredAt` and
  // `publishedAt` are rounded down to the start of the UTC hour.
  'buyer.interest': {
    /** What the buyer did (`BUYER_INTEREST_SIGNALS`). New signals can be added within v1: ignore one you do not know. */
    readonly signal: BuyerInterestSignal | (string & {});
    /** The creator's post a like, save or comment (or a like on a comment under it) concerns; otherwise null. */
    readonly contentId: string | null;
    /** The application's own pairwise buyer pseudonym — present even when the buyer has no conversation with the creator. */
    readonly buyerRef: string | null;
    /** Present (true) only on an event about a synthetic sandbox creator. */
    readonly sandbox?: true;
  };
}

/**
 * On every creator event `data.buyerRef` is the READING application's pairwise buyer pseudonym (stable per
 * (application, creator), different for every other application and creator), computed when the event is served — the
 * same value the REST responses carry (`BuyerContext.buyerRef`, `DirectMessage.senderBuyerRef`, a buyer-interest
 * summary's `buyerRef`). `subscriber.*`, `buyer.interest`, and `comment.created` / `comment.deleted` of a comment a fan
 * wrote name their buyer even when the buyer has no conversation with the creator (a comment the creator wrote has
 * `null`); every other event names its buyer only through the creator's conversation with them, so `null` there means
 * "this event does not name the buyer", never "another buyer". Access events carry none.
 */
export interface CommonEventData {
  readonly buyerRef?: string | null;
}

export type EventData<T extends string> = T extends keyof EventDataMap
  ? EventDataMap[T] & CommonEventData & { readonly [key: string]: unknown }
  : CommonEventData & { readonly [key: string]: unknown };

/** Compile-time pin: every event of `EVENT_TYPES` has a typed `data` shape (asyncapi `IntegrationEventType`). */
type UntypedEvents = Exclude<PartnerEventType, keyof EventDataMap>;
export const EVERY_EVENT_IS_TYPED: [UntypedEvents] extends [never] ? true : UntypedEvents = true;

export function isKnownEventType(type: string): type is PartnerEventType {
  return (EVENT_TYPES as readonly string[]).includes(type);
}

/** Narrow an event to one type: `if (isEventType(event, 'message.received')) event.data.messageId`. */
export function isEventType<T extends PartnerEventType>(event: PartnerEvent, type: T): event is PartnerEvent<T, EventData<T>> {
  return event.type === type;
}

export class InvalidEventError extends EvvaError {
  constructor(reason: string) {
    super(`invalid event envelope: ${reason}`, 'INVALID_EVENT');
  }
}

function str(record: Record<string, unknown>, key: string, nullable = false): string | null {
  const value = record[key];
  if (typeof value === 'string' && value.length > 0) return value;
  if (nullable && (value === null || value === undefined)) return null;
  throw new InvalidEventError(`${key} must be a non-empty string${nullable ? ' or null' : ''}`);
}

/**
 * Validate an envelope. Unknown extra fields are tolerated (the contract grows additively); unknown event
 * TYPES are tolerated too — a consumer must not crash on a type added after it was built.
 */
export function parseEventEnvelope(raw: unknown): PartnerEvent {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new InvalidEventError('not an object');
  const record = raw as Record<string, unknown>;
  const schemaVersion = record[EVENT_FIELDS.schemaVersion];
  if (typeof schemaVersion !== 'number' || !Number.isSafeInteger(schemaVersion) || schemaVersion < 1) {
    throw new InvalidEventError('schemaVersion must be a positive integer');
  }
  const data = record[EVENT_FIELDS.data];
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new InvalidEventError('data must be an object');
  // `sequence` is not a field of the v1 envelope (ordering is the `cursor`'s): a stale one is dropped, never surfaced.
  const { sequence: _staleSequence, ...fields } = record;
  return {
    ...fields,
    eventId: str(record, EVENT_FIELDS.eventId)!,
    type: str(record, EVENT_FIELDS.type)!,
    schemaVersion,
    occurredAt: str(record, EVENT_FIELDS.occurredAt)!,
    publishedAt: str(record, EVENT_FIELDS.publishedAt)!,
    applicationId: str(record, EVENT_FIELDS.applicationId)!,
    agencyId: str(record, EVENT_FIELDS.agencyId)!,
    creatorId: str(record, EVENT_FIELDS.creatorId, true),
    conversationId: str(record, EVENT_FIELDS.conversationId, true),
    correlationId: str(record, EVENT_FIELDS.correlationId, true),
    cursor: str(record, EVENT_FIELDS.cursor)!,
    data: data as Record<string, unknown>,
  } as PartnerEvent;
}
