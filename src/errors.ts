import { BUYER_CONTACT_REFUSALS, ERROR_CODES, RATE_LIMIT_LEVELS, type BuyerContactRefusal, type RateLimitLevel } from './contract.js';
import { redactString } from './redact.js';

/**
 * Typed errors. Every error the SDK raises is an `EvvaError`; every HTTP error is an `EvvaApiError` carrying
 * the server's `{code, error, details?, requestId}` envelope, the HTTP status and the request id (the one the
 * server returned, or the `X-Request-Id` the SDK sent when the server returned none).
 *
 * Messages are redacted: an error is the thing most likely to end up in a log.
 */
export class EvvaError extends Error {
  /** Stable machine-readable code (server `code`, OAuth `error`, or an SDK code). */
  readonly code: string;

  constructor(message: string, code: string, options?: { cause?: unknown }) {
    super(redactString(message), options?.cause === undefined ? undefined : { cause: options.cause });
    this.name = new.target.name;
    this.code = code;
  }
}

export interface ApiErrorInit {
  readonly status: number;
  readonly code: string;
  readonly message: string;
  readonly requestId?: string | undefined;
  readonly details?: unknown;
  readonly retryAfterMs?: number | null | undefined;
  readonly cause?: unknown;
}

export class EvvaApiError extends EvvaError {
  readonly status: number;
  readonly requestId: string | undefined;
  readonly details: unknown;
  /** Server-requested wait before retrying, from `Retry-After`, when present. */
  readonly retryAfterMs: number | null;

  constructor(init: ApiErrorInit) {
    super(init.message, init.code, { cause: init.cause });
    this.status = init.status;
    this.requestId = init.requestId;
    this.details = init.details;
    this.retryAfterMs = init.retryAfterMs ?? null;
  }
}

/** 400 / 422 — the request was refused as malformed or invalid. Never retried. */
export class ValidationError extends EvvaApiError {}

/** 401, or a token endpoint refusal (`OAUTH_TOKEN_ERRORS`: `invalid_client`, `unauthorized_client`, `invalid_scope`, …). */
export class AuthError extends EvvaApiError {}

/** 403 — authenticated but not allowed (scope, grant, creator consent, suspended agency, kill switch). */
export class PermissionError extends EvvaApiError {}

/** 404 — no such resource, or not visible to this application (the two are indistinguishable by design). */
export class NotFoundError extends EvvaApiError {}

/** 409 — a state conflict (stale lease, `expectedLastMessageId` mismatch, …). */
export class ConflictError extends EvvaApiError {}

/**
 * 409 `IDEMPOTENCY_KEY_REUSED` (same key, different request) or `IDEMPOTENCY_IN_PROGRESS` (a concurrent
 * attempt holds the key). The second is retried automatically while attempts remain.
 */
export class IdempotencyConflictError extends ConflictError {
  get inProgress(): boolean {
    return this.code === ERROR_CODES.idempotencyInProgress;
  }
}

/**
 * `202 APPROVAL_REQUIRED` — the call was NOT executed: a person must approve it first (a conditional operation — a price
 * or another financial commitment over the agency's automatic limit, `money:*`, `delete:*`, blocks, reports,
 * fulfilment). Re-send the same call with `approvalId` (header `Partner-Approval-Id`) once it is approved. Raised
 * although the status is 2xx, so a call that did nothing can never be mistaken for one that succeeded.
 */
export class ApprovalRequiredError extends EvvaApiError {
  /** `apr_…` — send it back as `Partner-Approval-Id` (`CallOptions.approvalId`) with the SAME payload once approved. */
  readonly approvalId: string;
  /** The approval request's status (`PENDING`, or `APPROVED` when an earlier request for the same action was approved). */
  readonly approvalStatus: string | null;
  /** Why it was not automatic: `NO_POLICY` | `POLICY_REQUIRES_APPROVAL` | `LIMIT_EXCEEDED`. */
  readonly approvalReason: string | null;
  /** When the request lapses (24 hours by default). */
  readonly expiresAt: string | null;
  /**
   * The `Idempotency-Key` the refused call was sent with (the caller's or the one the SDK generated), `null` when it
   * carried none. The approved re-send must go under the SAME key with the same payload (`CallOptions.idempotencyKey`
   * + `CallOptions.approvalId`): the approval names that action.
   */
  readonly idempotencyKey: string | null;

  constructor(
    init: ApiErrorInit & {
      readonly approvalId: string;
      readonly approvalStatus?: string | null;
      readonly approvalReason?: string | null;
      readonly expiresAt?: string | null;
      readonly idempotencyKey?: string | null;
    }
  ) {
    super(init);
    this.approvalId = init.approvalId;
    this.approvalStatus = init.approvalStatus ?? null;
    this.approvalReason = init.approvalReason ?? null;
    this.expiresAt = init.expiresAt ?? null;
    this.idempotencyKey = init.idempotencyKey ?? null;
  }
}

/** 409 `LEASE_HELD` — another holder leases the conversation; `retryAfterMs` says when its lease ends, if known. */
export class LeaseHeldError extends ConflictError {}

/** 409 `STALE_FENCING_TOKEN` — the lease this token named is gone (taken over, lapsed, a person replied). */
export class StaleFencingTokenError extends ConflictError {}

/** 409 `CONVERSATION_ADVANCED` — the conditional send's `expectedLastMessageId` is no longer the newest message. */
export class ConversationAdvancedError extends ConflictError {}

/**
 * 409 `AUTOMATION_PAUSED` — a person replied (automation pauses, 5 min by default, 1–60 min per agency;
 * `retryAfterMs` = the pause's end) or handed the conversation to a person (no end). The SDK NEVER retries it; come
 * back after `retryAfterMs`, or leave the conversation to the person.
 */
export class AutomationPausedError extends ConflictError {}

/**
 * The lease a `withLease` held is gone: renewal answered 409, the `lease.lost` event named it, or it lapsed while
 * renewal kept failing. `reason`: `STALE_FENCING_TOKEN`, `LEASE_HELD`, `AUTOMATION_PAUSED`, `TAKEN_OVER`,
 * `HUMAN_REPLIED`, `EXPIRED`, … Stop sending under its token.
 */
export class LeaseLostError extends EvvaError {
  readonly reason: string;
  readonly conversationId: string;

  constructor(conversationId: string, reason: string, cause?: unknown) {
    super(`conversation lease lost (${reason})`, 'LEASE_LOST', { cause });
    this.reason = reason;
    this.conversationId = conversationId;
  }
}

/** 410 `CURSOR_EXPIRED` — the durable-feed cursor fell out of retention; resync from REST. */
export class CursorExpiredError extends EvvaApiError {}

/**
 * 410 `WEBHOOKS_MOVED` — the retired legacy webhook registration registers nothing any more. Webhook endpoints belong to
 * an application's configuration and are managed in the Partner Hub; an application only RECEIVES deliveries
 * (`WebhookHandler`). Not retried.
 */
export class WebhooksMovedError extends EvvaApiError {}

/**
 * 429 — rate limited: `RATE_LIMIT_EXCEEDED` (request limiters) or `TOO_MANY_MESSAGES` (the direct-message send limits).
 * `retryAfterMs` carries the server's `Retry-After`; `level` names the limit that refused (`details.level`:
 * conversation | sender | creator | application | agency | platform), `null` for any other 429. A temporary excess:
 * wait and the work resumes by itself — nothing is suspended.
 */
export class RateLimitedError extends EvvaApiError {
  readonly level: RateLimitLevel | null;

  constructor(init: ApiErrorInit) {
    super(init);
    const details = typeof init.details === 'object' && init.details !== null ? (init.details as Record<string, unknown>) : {};
    const level = details['level'];
    this.level = typeof level === 'string' && (RATE_LIMIT_LEVELS as readonly string[]).includes(level) ? (level as RateLimitLevel) : null;
  }
}

/** 5xx. */
export class ServerError extends EvvaApiError {}

/** The request never produced an HTTP response: DNS, connect, reset, TLS, or a timeout. */
export class NetworkError extends EvvaError {
  readonly timedOut: boolean;
  readonly requestId: string | undefined;

  constructor(message: string, options: { timedOut?: boolean; requestId?: string; cause?: unknown } = {}) {
    super(message, options.timedOut === true ? 'TIMEOUT' : 'NETWORK_ERROR', { cause: options.cause });
    this.timedOut = options.timedOut === true;
    this.requestId = options.requestId;
  }
}

/** The SDK was configured in a way that cannot work (missing credential, bad URL, assertion TTL > 5 min). */
export class ConfigurationError extends EvvaError {
  constructor(message: string) {
    super(message, 'CONFIGURATION_ERROR');
  }
}

export type WebhookVerificationFailure =
  | 'missing_headers'
  | 'invalid_secret'
  | 'invalid_timestamp'
  | 'timestamp_too_old'
  | 'timestamp_too_new'
  | 'no_matching_signature'
  | 'invalid_payload';

/**
 * A webhook failed Standard Webhooks verification. Do NOT process it; answer `WEBHOOK_RESPONSE_STATUS[reason]`
 * (401 for the signature/timestamp, 400 for a malformed body, 500 for your own unusable secret) — `WebhookHandler` does.
 */
export class WebhookVerificationError extends EvvaError {
  readonly reason: WebhookVerificationFailure;

  constructor(reason: WebhookVerificationFailure, message: string) {
    super(message, `WEBHOOK_${reason.toUpperCase()}`);
    this.reason = reason;
  }
}

/** A realtime failure that stops the client (non-retryable close, repeated auth failure). */
export class RealtimeError extends EvvaError {
  readonly closeCode: number | undefined;

  constructor(message: string, code: string, closeCode?: number) {
    super(message, code);
    this.closeCode = closeCode;
  }
}

/** Build the typed error for an HTTP response. */
export function apiErrorFromResponse(init: ApiErrorInit): EvvaApiError {
  const { status, code } = init;
  if (status === 400 || status === 422) return new ValidationError(init);
  if (status === 401) return new AuthError(init);
  if (status === 403) return new PermissionError(init);
  if (status === 404) return new NotFoundError(init);
  if (status === 409) {
    if (code === ERROR_CODES.idempotencyKeyReused || code === ERROR_CODES.idempotencyInProgress) {
      return new IdempotencyConflictError(init);
    }
    if (code === ERROR_CODES.leaseHeld) return new LeaseHeldError(init);
    if (code === ERROR_CODES.staleFencingToken) return new StaleFencingTokenError(init);
    if (code === ERROR_CODES.conversationAdvanced) return new ConversationAdvancedError(init);
    if (code === ERROR_CODES.automationPaused) return new AutomationPausedError(init);
    return new ConflictError(init);
  }
  if (status === 410 && code === ERROR_CODES.cursorExpired) return new CursorExpiredError(init);
  if (status === 410 && code === ERROR_CODES.webhooksMoved) return new WebhooksMovedError(init);
  if (status === 429) return new RateLimitedError(init);
  if (status >= 500) return new ServerError(init);
  return new EvvaApiError(init);
}

/**
 * Why a first contact was refused: the `reason` of a 409 `BUYER_NOT_CONTACTABLE` from `buyerInterest.openConversation`
 * (a `ConflictError`) — `NO_RECENT_INTEREST` (no interest within the first-contact window), `ACTIVITY_SHARING_OFF`,
 * `BLOCKED` (either direction), `MUTED` or `PROMOTIONAL_OPT_OUT` (`BUYER_CONTACT_REFUSALS`). `null` for any other error,
 * and for a reason this SDK version does not know (the raw value stays in `error.details`). Nothing was opened; the SDK
 * never retries it. The buyer-interest summary's `contact` gives the same answer beforehand.
 *
 * A daily first-contact limit answers 429 `COLD_CONTACT_LIMIT_REACHED` instead: a `RateLimitedError` with that `code`
 * and `retryAfterMs` (`Retry-After`), never retried by the SDK either.
 */
export function buyerContactRefusalOf(error: unknown): BuyerContactRefusal | null {
  if (!(error instanceof ConflictError) || error.code !== ERROR_CODES.buyerNotContactable) return null;
  const details = typeof error.details === 'object' && error.details !== null ? (error.details as Record<string, unknown>) : {};
  const reason = details['reason'];
  return typeof reason === 'string' && (BUYER_CONTACT_REFUSALS as readonly string[]).includes(reason) ? (reason as BuyerContactRefusal) : null;
}
