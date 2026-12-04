import type { Authorship } from './contract.js';
import type { Schemas } from './operations.js';

/**
 * Resource shapes. Fields the SDK relies on are typed; everything else rides through untouched (the API grows
 * additively within `v1`, and an SDK that dropped unknown fields would hide new data from callers). The generated
 * OpenAPI types (`Schemas`, `ResponseBody<'operationId'>`) describe every operation in full.
 */

type Open = { readonly [key: string]: unknown };

/** `GET /partner/v1/app/me` — the application, its agency, the environment, this token's scopes and its rate limits. */
export interface ApplicationInfo extends Open {
  readonly application: {
    /** The application's public id (CUID/UUID): names the realtime channel. NOT the OAuth `client_id`. */
    readonly id: string;
    readonly name: string;
    readonly clientId: string;
    readonly status: string;
    /** `LIVE` | `SANDBOX`. */
    readonly environment: string;
    readonly allowedScopes: readonly string[];
    readonly createdAt: string;
    readonly lastUsedAt: string | null;
  };
  readonly agency: { readonly id: string };
  readonly environment: string;
  /** What THIS token may do: its scopes narrowed to the application's allowed scopes. */
  readonly scopes: readonly string[];
  readonly rateLimits?: Readonly<Record<string, unknown>>;
}

/** One entry of `GET /app/capabilities`: an operation the application may call and the scopes it needs. */
export interface CapabilityOperation {
  /** The OpenAPI operationId. */
  readonly operation: string;
  readonly method: string;
  readonly path: string;
  /** EVERY application scope the operation requires. */
  readonly scopes: readonly string[];
  /** The operation acts on one creator (its path names `creatorId`). */
  readonly creatorScoped?: boolean;
  /** Executes only after a person approved it, when no automatic limit covers it (`202 APPROVAL_REQUIRED`). */
  readonly conditional?: boolean;
}

/** `GET /partner/v1/app/capabilities`. */
export interface ApplicationCapabilities extends Open {
  readonly apiVersion: string;
  readonly principal: 'application';
  readonly operations: readonly CapabilityOperation[];
  readonly authentication: Readonly<Record<string, unknown>>;
  readonly limits?: Readonly<Record<string, unknown>>;
  /** Per granted creator, the scopes held there and every operation callable for it. */
  readonly creators?: readonly Readonly<Record<string, unknown>>[];
  /** Deprecated operations; their responses also carry `Deprecation` / `Sunset`. */
  readonly deprecations?: readonly Readonly<Record<string, unknown>>[];
}

/**
 * An assigned creator (`GET /accounts`). `creatorId` is the immutable key; `handle` is display-only, read-only for
 * applications, and may change.
 */
/**
 * A creator the application may act for (`GET /accounts`): `creatorId` is the immutable key to store; `handle` is display
 * only and may change; `scopes` are what the application may exercise for this creator now.
 */
export interface CreatorAccount extends Open {
  readonly creatorId: string;
  readonly handle: string;
  readonly displayName: string;
  readonly scopes: readonly string[];
}

export interface Conversation extends Open {
  readonly id: string;
  readonly lastMessageAt?: string | null;
  readonly createdAt?: string;
  readonly unreadCount?: number;
}

/**
 * A message exactly as the REST API names it (OpenAPI `DirectMessage`, generated). The status of one message uses the
 * same words in the REST response, `/events`, the realtime frame and the webhook payload:
 *   · `receipt`: `sent` (committed) | `delivered` (the fan's client acknowledged it) | `read` (the fan read it) |
 *     `null` (the fan's own message) — from real facts only;
 *   · `paid.purchased`: the PPV offer sold (commerce fact only; an application can never set it).
 * `senderBuyerRef` is the application's pairwise buyer pseudonym on a message the buyer wrote.
 */
export type Message = Schemas['DirectMessage'] & Open;

/** `receipt` values (`Message.receipt`, `MessageStatus.receipt`). */
export type MessageReceipt = NonNullable<Schemas['DirectMessage']['receipt']>;

/**
 * The one-word status of a creator-side message, derived from the DTO's own fields: `purchased` when `paid.purchased`
 * is true, else `receipt` (`sent` | `delivered` | `read`), else `null` (a fan's message). A convenience over the two
 * DTO fields, which stay the source of truth (the words are the DTO's own).
 */
export type MessageStatusWord = MessageReceipt | 'purchased';

export function messageStatusWord(message: {
  readonly receipt?: MessageReceipt | null;
  readonly paid?: { readonly purchased?: boolean | null } | null;
}): MessageStatusWord | null {
  if (message.paid?.purchased === true) return 'purchased';
  return message.receipt ?? null;
}

/** The message history page (`MessagePage`); forward paging is `listMessagesAfter`. */
export interface MessagePage extends Open {
  readonly messages: readonly Message[];
  readonly hasMore: boolean;
  readonly nextCursor: string | null;
  readonly conversation?: Conversation | null;
}

/**
 * `GET …/conversations/:id/context` (OpenAPI `BuyerContext`): `buyerRef` is the application's pairwise
 * pseudonym of the buyer — stable per (application, creator), different for every other application and creator; never a
 * name, avatar, slug, presence, amount, account id or e-mail.
 */
export type ConversationContext = Schemas['BuyerContext'] & Open;
export type BuyerContext = ConversationContext;

/** `GET …/messages/:id/status` (openapi `MessageStatus`): `receipt` and `paid` with the DTO's own names. */
export type MessageStatus = Schemas['MessageStatus'] & Open;

/** An attachment: a legacy id string (free sends only) or the canonical object. */
export type AttachmentInput =
  | string
  | {
      readonly mediaAssetId: string;
      readonly caption?: string;
      /** Paid messages only: this file is a free sample. */
      readonly freeSample?: boolean;
    };

export interface SendOptions {
  /**
   * how the message was written; default `AI_AUTOMATED` (needs the creator's `write:messages:automated`).
   * `HUMAN_AUTHORED` / `AI_DRAFTED_HUMAN_SENT` declare a live operator of the agency's CRM and need `operatorRef` and the
   * creator's `write:messages:operator`. The buyer sees an ordinary creator message either way.
   */
  readonly authorship?: Authorship;
  /** The external CRM's operator id (1..64 printable ASCII) for an operator-authored message; stored for audit only. */
  readonly operatorRef?: string;
  /**
   * Conditional send: written only while this is the conversation's newest message, else
   * `ConversationAdvancedError` (409 `CONVERSATION_ADVANCED`) — re-read the thread before replying.
   */
  readonly expectedLastMessageId?: string;
  /**
   * The conversation lease's fencing token, verbatim: a token that is no longer current answers
   * `StaleFencingTokenError`; a person's reply answers `AutomationPausedError` (never retried).
   */
  readonly fencingToken?: string;
  /** Override the generated `Idempotency-Key` (e.g. derive it from your own message id). */
  readonly idempotencyKey?: string;
  /** Re-send after a human approved it: the `approvalId` of the `ApprovalRequiredError`. */
  readonly approvalId?: string;
  readonly signal?: AbortSignal;
}

export interface SendMessageInput extends SendOptions {
  readonly text?: string;
  readonly attachments?: readonly AttachmentInput[];
  /** The message this one answers (in this conversation). */
  readonly replyToMessageRef?: string;
  /** The saved reply this message came from (counts one use). */
  readonly templateRef?: string;
  /** A free message the fan may open once — needs the creator's `write:messages:view_once` (not in the default consent). */
  readonly viewOnce?: boolean;
  /** ISO-8601: when the media stops being servable (5 minutes .. 30 days ahead), as `viewOnce`. */
  readonly expiresAt?: string;
  /** Your own reference for the automation run (kept in the agency's audit, never shown to the buyer). */
  readonly automationRunId?: string;
}

export interface SendResult {
  readonly message: Message;
  /** `false` when the server recognised the idempotency key and returned the original message (200 instead of 201). */
  readonly created: boolean;
  readonly requestId: string;
  readonly idempotencyKey: string;
}

/**
 * What a paid send answers (`sendPaidMessage`): the server's whole `PaidMessageSendResult` — `messageRef`, the
 * `authorship` it recorded, the `paid` terms (`priceMinor`, `currency`, `blurPreview`) and the `quote` — plus the call's
 * facts: `created` (`false` when the server recognised the key and answered the original, 200), `requestId`,
 * `idempotencyKey`.
 */
export type PaidSendResult = Schemas['PaidMessageSendResult'] & {
  readonly created: boolean;
  readonly requestId: string;
  readonly idempotencyKey: string;
};

export interface PriceInput {
  /** Whole minor units (cents). A string or bigint keeps precision; numbers must be safe integers. */
  readonly minor: string | bigint | number;
  /** Only `USD` today. */
  readonly currency?: 'USD';
}

/**
 * The `SendPaidMessageRequest` body plus call options: the authorship declaration (default `AI_AUTOMATED`), a conditional
 * send (`expectedLastMessageId`) and the lease's `fencingToken` work exactly as on a plain send.
 */
export interface SendPaidMessageInput extends SendOptions {
  readonly price: PriceInput;
  readonly attachments: readonly Exclude<AttachmentInput, string>[];
  readonly text?: string;
  readonly blurPreview?: boolean;
  readonly viewOnce?: boolean;
  /** ISO-8601 instant. */
  readonly expiresAt?: string;
  /** Your own reference for the automation run (kept in the agency's audit, never shown to the buyer). */
  readonly automationRunId?: string;
}

export interface MediaAsset extends Open {
  readonly id: string;
  readonly kind?: string;
  readonly mimeType?: string;
}

export type MediaLibrary = 'public' | 'private';

/** The `POST …/media/uploads` 201 body. */
export interface UploadSession extends Open {
  readonly uploadSession: {
    readonly id: string;
    readonly kind: string;
    readonly mimeType: string;
    readonly sizeBytes: number;
    readonly expiresAt: string;
  };
  /** One-part `PUT` target, or — when the create declared `supportsResumable` and the file is at or above the API's
   * threshold — a `MULTIPART` layout whose part URLs come from `signUploadParts`. */
  readonly upload: SinglePartUploadTarget | MultipartUploadLayout;
  readonly library?: MediaLibrary;
}

export interface SinglePartUploadTarget {
  readonly method: 'PUT';
  /** Short-lived signed URL — never log it. */
  readonly url: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly expiresInSec: number;
}

export interface MultipartUploadLayout {
  readonly method: 'MULTIPART';
  /** Every part except the last is exactly this size. */
  readonly partSizeBytes: number;
  readonly partCount: number;
  readonly maxConcurrency: number;
}

export interface FinalizeResult extends Open {
  readonly asset: MediaAsset;
}

/**
 * `POST …/media/assets/:id/fetch-grant` (OpenAPI `MediaFetchGrant`): a one-time byte grant for one delivery role.
 * `url` is an API path (`…/bytes?grant=…`) redeemed with the SAME credential (`media.downloadBytes`) — never a storage
 * URL, never logged.
 */
export type FetchGrant = Schemas['MediaFetchGrant'] & Open;

/**
 * The conversation lease as stream C1 serves it (`ConversationLease`). `fencingToken` is a decimal string — opaque,
 * monotonic per conversation, never reused: pass it back verbatim with every send made under the lease.
 */
export interface ConversationLease extends Open {
  readonly conversationId: string;
  readonly fencingToken: string;
  readonly expiresAt: string;
  /** `APPLICATION` or `STAFF`. */
  readonly holder: string;
  readonly heldByYou: boolean;
  readonly released: false;
}

/** A release (`ConversationLeaseReleased`). */
export interface LeaseReleased extends Open {
  readonly conversationId: string;
  readonly released: true;
}

/** `GET …/lease` (`ConversationCoordination`): who handles the conversation now. */
export interface ConversationCoordination extends Open {
  readonly conversationId: string;
  readonly lease: {
    readonly holder: string;
    readonly heldByYou: boolean;
    readonly applicationId: string | null;
    readonly expiresAt: string | null;
  } | null;
  /** `reason`: `HUMAN_REPLIED` (until `resumesAt`) or `HANDED_TO_HUMAN` (until a person hands it back). */
  readonly automation: { readonly paused: boolean; readonly reason: string | null; readonly resumesAt: string | null };
  readonly handoff: {
    readonly to: string;
    readonly applicationId: string | null;
    readonly requestedBy: string;
    readonly requestedAt: string;
    readonly reason: string | null;
  } | null;
}

/** `HandoffResult`: `status` `HANDED_TO_HUMAN` for an application's handoff. */
export interface HandoffResult extends Open {
  readonly conversationId: string;
  readonly status: string;
  readonly to: string;
  readonly applicationId: string | null;
}

/** One item of `POST /partner/v1/bulk/messages`: exactly a `sendMessage` body plus its target. */
export interface BulkMessageItem {
  readonly creatorId: string;
  readonly conversationId: string;
  /** Sent as `body` (1..2000 characters). */
  readonly text: string;
  /** Vault asset ids. */
  readonly attachments?: readonly string[];
  /** The authorship declaration; default `AI_AUTOMATED` (the only one bulk sends accept today). */
  readonly authorship?: Authorship;
  /** With an operator authorship only. */
  readonly operatorRef?: string;
  /**
   * The CURRENT fencing token when this application holds a live lease on the item's conversation: under a live lease
   * every item must carry it, or that item answers `409 LEASE_HELD` (`STALE_FENCING_TOKEN` for an old token).
   */
  readonly fencingToken?: string;
}

/**
 * Per-item outcome of `POST /partner/v1/bulk/messages` (A4, `207`): `status` is what the single send would have
 * answered — 201 sent, 200 replayed (same batch key and item), or the error's status with `error`.
 */
export interface BulkItemResult extends Open {
  readonly index: number;
  readonly status: number;
  readonly message?: Message;
  readonly error?: { readonly code: string; readonly error: string; readonly details?: unknown };
}

export interface BulkResult extends Open {
  /** One result per request item, in request order. */
  readonly items: readonly BulkItemResult[];
}
