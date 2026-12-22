/**
 * THE CONTRACT MODULE — every endpoint path, query/body field name, header, error code, event type and realtime
 * protocol constant the SDK speaks lives here and nowhere else.
 *
 * Every operation carries its OpenAPI `operationId` and a `status` for an APPLICATION (the principal this SDK
 * authenticates as):
 *   · `SERVED`   — the Partner API serves the operation to applications (some only after a person approved the call:
 *                  `conditional`, see `ApprovalRequiredError`);
 *   · `PROPOSED` — planned for applications but not open to them yet; its shape may still change (none today).
 * `contract-manifest.json` (next to `package.json`) is generated from this table by `contractManifest()`; every
 * official EVVA Partner SDK ships the same manifest, so their coverage can be compared mechanically.
 *
 * The realtime section mirrors the Partner API's realtime protocol (frame types, close codes, error codes).
 */

import { SDK_VERSION } from './version.js';

// ── HTTP ─────────────────────────────────────────────────────────────────────────────────────────────

export type ContractStatus = 'SERVED' | 'PROPOSED';

export const API_PREFIX = '/partner/v1';

export const HEADERS = {
  authorization: 'Authorization',
  contentType: 'Content-Type',
  accept: 'Accept',
  userAgent: 'User-Agent',
  /**
   * The API adopts a client id matching /^[A-Za-z0-9._-]{1,128}$/ and echoes it. The SDK sends one id per LOGICAL call,
   * reused by every retry, so the attempts can be found together.
   */
  requestId: 'X-Request-Id',
  /**
   * Accepted on the routes that declare it (`Operation.idempotency` `required` | `optional`); keys live in the
   * application's own key space (1..128 of `[A-Za-z0-9_-]` on most routes). A route that declares none is sent without
   * one and attempted once. The SDK generates a UUID v4 per logical call unless the caller passes a key.
   */
  idempotencyKey: 'Idempotency-Key',
  /**
   * A `conditional` operation (`Operation.conditional`) that needs a person's approval answers `202 {code:
   * 'APPROVAL_REQUIRED', approvalId: 'apr_…', status, reason, expiresAt}` — NOTHING was done (`ApprovalRequiredError`).
   * Once approved (the `approval.decided` event tells you), re-send the SAME payload with this header. An approval is
   * spent once, for exactly that application, creator, operation and payload; otherwise 403 `APPROVAL_INVALID` |
   * `APPROVAL_MISMATCH` | `APPROVAL_DECLINED` or 409 `APPROVAL_PENDING` | `APPROVAL_EXPIRED` | `APPROVAL_CONSUMED`. The
   * re-send is a new logical call with a fresh `Idempotency-Key` unless the caller passes one. Requests expire after 24 h.
   */
  approvalId: 'Partner-Approval-Id',
  retryAfter: 'Retry-After',
  /** API versioning and deprecation signalling: the SDK logs `Deprecation` / `Sunset` once per operation. */
  apiVersion: 'API-Version',
  deprecation: 'Deprecation',
  sunset: 'Sunset',
  wwwAuthenticate: 'WWW-Authenticate',
} as const;

/**
 * The request headers only the SDK (or the HTTP stack) sets — ONE list in every official SDK. A per-call extra header
 * (`CallOptions.headers`) naming one of them, in any letter case, is a usage error raised before anything is sent:
 * never dropped silently, never forwarded. Use `idempotencyKey` / `approvalId` for the two the caller may choose.
 */
export const RESERVED_HEADERS = [
  'Authorization',
  'Idempotency-Key',
  'Partner-Approval-Id',
  'X-Request-Id',
  'User-Agent',
  'Accept',
  'Content-Type',
  'Content-Length',
  'Transfer-Encoding',
  'Host',
  'Connection',
] as const;

/** OAuth 2.0 token endpoint vocabulary (RFC 6749 section 4.4, RFC 7523 section 2.2). */
/**
 * RFC 6749 section 5.2 `error` values of the token endpoint and of token revocation (`OAuthTokenError`): `AuthError.code`
 * carries one of them. `invalid_client` is 401; `temporarily_unavailable` is 503 with `Retry-After` (no token is issued
 * on doubt — retry later); the others are 400.
 */
export const OAUTH_TOKEN_ERRORS = [
  'invalid_request',
  'invalid_client',
  'unauthorized_client',
  'unsupported_grant_type',
  'invalid_scope',
  'temporarily_unavailable',
] as const;
export type OAuthTokenErrorCode = (typeof OAUTH_TOKEN_ERRORS)[number];

export const OAUTH = {
  grantType: 'client_credentials',
  clientAssertionType: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
  fields: {
    grantType: 'grant_type',
    scope: 'scope',
    clientId: 'client_id',
    clientSecret: 'client_secret',
    clientAssertion: 'client_assertion',
    clientAssertionType: 'client_assertion_type',
    token: 'token',
    tokenTypeHint: 'token_type_hint',
  },
  response: {
    accessToken: 'access_token',
    tokenType: 'token_type',
    expiresIn: 'expires_in',
    scope: 'scope',
    error: 'error',
    errorDescription: 'error_description',
  },
  /** The `exp` of a client assertion is at most five minutes after its `iat`. */
  maxAssertionLifetimeSeconds: 300,
  /** Used only when a token response omits `expires_in` (the API issues 15-minute tokens). */
  defaultExpiresInSeconds: 900,
} as const;

/**
 * Query parameter names of the hand-written helpers (the event feed and its checkpoints). Every other operation takes
 * its query typed from openapi.yaml (`QueryParams<'operationId'>`), so a name the spec does not declare cannot be sent
 * there; the paged lists walk the spec's own parameters (`src/generated/paging.ts`).
 */
export const QUERY = {
  /** `GET /events/checkpoints`: the consumer group, the partitions wanted, the lease to renew. */
  consumer: 'consumer',
  partitions: 'partitions',
  fencingToken: 'fencingToken',
  /** `listEvents`: exclusive cursor and page size. */
  after: 'after',
  limit: 'limit',
} as const;

/**
 * Field names of a cursor-paginated list: `{items, nextCursor, hasMore}` (`hasMore` absent ⇒ "more iff nextCursor").
 * Message history keeps its own shape `{messages, hasMore, nextCursor}`.
 */
export const LIST_FIELDS = {
  items: 'items',
  nextCursor: 'nextCursor',
  hasMore: 'hasMore',
  messages: 'messages',
} as const;

/** The error envelope every Partner API error uses: `{code, error, details?, requestId}`. */
export const ERROR_FIELDS = {
  code: 'code',
  message: 'error',
  details: 'details',
  requestId: 'requestId',
} as const;

/** Error codes the SDK reacts to. Anything else is surfaced as-is on the typed error. */
export const ERROR_CODES = {
  /** `202` — a person must approve the call first; re-send it with `HEADERS.approvalId`. */
  approvalRequired: 'APPROVAL_REQUIRED',
  /** Refusals of a `Partner-Approval-Id` re-send (403 / 409) — never retried by the SDK. */
  approvalInvalid: 'APPROVAL_INVALID',
  approvalMismatch: 'APPROVAL_MISMATCH',
  approvalDeclined: 'APPROVAL_DECLINED',
  approvalPending: 'APPROVAL_PENDING',
  approvalExpired: 'APPROVAL_EXPIRED',
  approvalConsumed: 'APPROVAL_CONSUMED',
  /** Refusals of an application's authorship declaration (400 / 403). */
  authorshipRequired: 'AUTHORSHIP_REQUIRED',
  authorshipInvalid: 'AUTHORSHIP_INVALID',
  authorshipNotPermitted: 'AUTHORSHIP_NOT_PERMITTED',
  operatorRefRequired: 'OPERATOR_REF_REQUIRED',
  operatorRefInvalid: 'OPERATOR_REF_INVALID',
  /** 429 from the request limiters (`Retry-After`, `X-RateLimit-*`). */
  rateLimitExceeded: 'RATE_LIMIT_EXCEEDED',
  /** 429 from the direct-message send limits — `details.level` names the limit that refused (`RATE_LIMIT_LEVELS`). */
  tooManyMessages: 'TOO_MANY_MESSAGES',
  /** Same key, different request. Never retried. */
  idempotencyKeyReused: 'IDEMPOTENCY_KEY_REUSED',
  /**
   * `400` — the route requires an `Idempotency-Key` and none was sent. The SDK always sends one where the contract
   * requires it, so this means a call made with `idempotencyKey: false` or a raw request.
   */
  idempotencyKeyRequired: 'IDEMPOTENCY_KEY_REQUIRED',
  /**
   * `409` — a QUEUED mass message's price can no longer change for an application: it was approved per recipient at
   * that price. Never retried; re-sending the stored price is accepted.
   */
  queuedPriceLocked: 'QUEUED_PRICE_LOCKED',
  /** A concurrent attempt holds the key; retried after `Retry-After`. */
  idempotencyInProgress: 'IDEMPOTENCY_IN_PROGRESS',
  /** `410` — the feed cursor fell out of retention. */
  cursorExpired: 'CURSOR_EXPIRED',
  /** `409` — another holder leases the conversation (`Retry-After` when its end is known). */
  leaseHeld: 'LEASE_HELD',
  /** `409` — the fencing token is not the conversation's current one (the lease was lost). */
  staleFencingToken: 'STALE_FENCING_TOKEN',
  /** `409` — a conditional send's `expectedLastMessageId` is no longer the newest message. */
  conversationAdvanced: 'CONVERSATION_ADVANCED',
  /**
   * `409` — a person replied (automation pauses, 5 minutes by default, 1–60 minutes as the agency configures it;
   * `Retry-After`) or the conversation was handed to a person. Never retried by the SDK.
   */
  automationPaused: 'AUTOMATION_PAUSED',
  /** `403` — an application may hand a conversation to a person only. */
  handoffNotPermitted: 'HANDOFF_NOT_PERMITTED',
  /**
   * `409` from `openBuyerConversation` (a `ConflictError`) — the buyer may not be contacted first; `details.reason` is
   * one of `BUYER_CONTACT_REFUSALS` (`buyerContactRefusalOf(error)`). Nothing was opened. Never retried.
   */
  buyerNotContactable: 'BUYER_NOT_CONTACTABLE',
  /**
   * `429` from `openBuyerConversation` (a `RateLimitedError`) — a daily first-contact limit (per creator, or per agency)
   * is reached; nothing was opened. Never retried by the SDK: try again after `retryAfterMs`.
   */
  coldContactLimitReached: 'COLD_CONTACT_LIMIT_REACHED',
  /** `404` from `simulateSandboxInterest` — `contentId` is not one of the sandbox creator's posts. */
  contentNotFound: 'CONTENT_NOT_FOUND',
  /**
   * `410` from the retired legacy webhook registration: webhook endpoints are managed in the Partner Hub, per
   * application; an application only receives deliveries.
   */
  webhooksMoved: 'WEBHOOKS_MOVED',
  /**
   * RFC 6750: the access token is expired, revoked or malformed. The HTTP client re-authenticates once on ANY 401 (a 401
   * means the request was not processed), not only on `invalid_token`.
   */
  invalidToken: 'invalid_token',
} as const;

export type HttpMethod = 'GET' | 'HEAD' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * How a mutation is made repeatable (the operation's `Idempotency-Key` header in the OpenAPI document):
 *   · `required` — the server refuses the call without a key; the SDK always sends one (generated per logical call);
 *   · `optional` — the server collapses a repeated key; the SDK sends one by default (overridable, or `false`);
 *   · `none`     — the route declares no key: the SDK sends NONE and attempts the call exactly once (a retry could
 *                  repeat the effect). Only safe operations are ever retried.
 * Safe methods (GET/HEAD) are `none` and always retryable.
 */
export type IdempotencyPolicy = 'required' | 'optional' | 'none';

export interface Operation<TParams extends readonly string[] = readonly string[]> {
  /** The OpenAPI `operationId` — the name every SDK's manifest uses. */
  readonly operationId: string;
  readonly method: HttpMethod;
  /** Path template, `:name` placeholders, always under `API_PREFIX`. */
  readonly path: string;
  readonly params: TParams;
  readonly status: ContractStatus;
  /**
   * The application scopes the operation needs, as the OpenAPI document lists them. Informational — the server decides,
   * and an SDK never widens a grant. Empty where the document does not list them yet.
   */
  readonly scopes: readonly string[];
  readonly idempotency: IdempotencyPolicy;
  /**
   * May need a person's approval before it runs (OpenAPI `x-requires-approval`): when no automatic limit of the agency
   * covers the call, the server answers `202 APPROVAL_REQUIRED` and does nothing (`ApprovalRequiredError`).
   */
  readonly conditional: boolean;
  /**
   * What the approval covers (`x-approval-scope`): `operation` — every call; `fields` — only a call that sets one of
   * `approvalFields` (`x-approval-fields`, e.g. a price or a view-once flag). `null` when the operation is not
   * conditional.
   */
  readonly approvalScope: ApprovalScope | null;
  readonly approvalFields: readonly string[];
}

/** `x-approval-scope` of a conditional operation. */
export type ApprovalScope = 'operation' | 'fields';

interface OpOptions {
  readonly scopes?: readonly string[];
  readonly idempotency?: IdempotencyPolicy;
  /** A conditional operation: `'operation'`, or the request fields whose presence makes the call conditional. */
  readonly approval?: 'operation' | { readonly fields: readonly string[] };
}

function op<const P extends readonly string[]>(
  operationId: string,
  method: HttpMethod,
  path: string,
  params: P,
  status: ContractStatus,
  options: OpOptions = {}
): Operation<P> {
  return {
    operationId,
    method,
    path,
    params,
    status,
    scopes: options.scopes ?? [],
    idempotency: options.idempotency ?? 'none',
    conditional: options.approval !== undefined,
    approvalScope: options.approval === undefined ? null : options.approval === 'operation' ? 'operation' : 'fields',
    approvalFields: options.approval === undefined || options.approval === 'operation' ? [] : options.approval.fields,
  };
}

const ACC = `${API_PREFIX}/accounts/:creatorId`;
const CONV = `${ACC}/conversations/:conversationId`;

/**
 * Every operation the SDK calls. Resources look operations up here (by key, or by operationId through `invoke`) and
 * never spell a path. Keys added after the first release EQUAL the operationId.
 */
export const OPERATIONS = {
  // ── Auth: OAuth 2.0 client credentials (client_secret_basic / client_secret_post / private_key_jwt with RS256 or ES256)
  // and RFC 7009 revocation.
  token: op('issueToken', 'POST', `${API_PREFIX}/oauth/token`, [], 'SERVED'),
  revoke: op('revokeToken', 'POST', `${API_PREFIX}/oauth/revoke`, [], 'SERVED'),

  // ── Discovery: the application, its capabilities, the creators it is granted.
  appMe: op('getApplicationMe', 'GET', `${API_PREFIX}/app/me`, [], 'SERVED'),
  appCapabilities: op('getApplicationCapabilities', 'GET', `${API_PREFIX}/app/capabilities`, [], 'SERVED'),
  accountsList: op('listAccounts', 'GET', `${API_PREFIX}/accounts`, [], 'SERVED'),

  // ── Inbox and messages. A buyer is named only by the application's pairwise pseudonym (`buyerRef`, `senderBuyerRef`).
  conversationsList: op('listConversations', 'GET', `${ACC}/conversations`, ['creatorId'], 'SERVED', { scopes: ['read:messages'] }),
  conversationContext: op('getBuyerContext', 'GET', `${CONV}/context`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['read:buyer_context'] }),
  messagesList: op('listMessages', 'GET', `${CONV}/messages`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['read:messages'] }),
  conversationRead: op('markConversationRead', 'POST', `${CONV}/read`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),
  messageSend: op('sendMessage', 'POST', `${CONV}/messages`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'], idempotency: 'optional', approval: { fields: ['viewOnce', 'expiresAt'] } }),
  messageStatus: op('getMessageStatus', 'GET', `${CONV}/messages/:messageId/status`, ['creatorId', 'conversationId', 'messageId'], 'SERVED', { scopes: ['read:messages'] }),
  paidMessageQuote: op('quotePaidMessage', 'POST', `${CONV}/paid-messages/quote`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:paid_messages'] }),
  creatorPaidPriceQuote: op('quoteCreatorPaidPrice', 'POST', `${ACC}/paid-messages/quote`, ['creatorId'], 'SERVED', { scopes: ['write:paid_messages'] }),
  paidMessageSend: op('sendPaidMessage', 'POST', `${CONV}/paid-messages`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:paid_messages', 'write:messages'], idempotency: 'required', approval: 'operation' }),

  // ── Conversation coordination: lease (acquire / renew / release with a fencing token) and handoff to a person. The
  // fencing token is a decimal string, passed back verbatim. An acquire is never retried; renew and release are
  // idempotent by token.
  conversationLeaseGet: op('getConversationLease', 'GET', `${CONV}/lease`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['read:messages'] }),
  conversationLease: op('manageConversationLease', 'POST', `${CONV}/lease`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),
  conversationHandoff: op('handoffConversation', 'POST', `${CONV}/handoff`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),

  // ── Subscribers and fan lists. A fan is named by the application's own pairwise `buyerRef`.
  subscribersList: op('listSubscribers', 'GET', `${ACC}/subscribers`, ['creatorId'], 'SERVED', { scopes: ['read:subscribers'] }),
  fanListsList: op('listFanLists', 'GET', `${ACC}/fan-lists`, ['creatorId'], 'SERVED', { scopes: ['read:subscribers'] }),
  fanListGet: op('getFanList', 'GET', `${ACC}/fan-lists/:listKey`, ['creatorId', 'listKey'], 'SERVED', { scopes: ['read:subscribers'] }),

  // ── Media uploads and byte grants. `media.upload()` keys its create and finalize steps itself: an orphaned upload
  // session expires, and finalize is replay-safe on the server.
  mediaAssetsList: op('listMediaAssets', 'GET', `${ACC}/media/assets`, ['creatorId'], 'SERVED', { scopes: ['read:media'] }),
  mediaUploadCreate: op('createUploadSession', 'POST', `${ACC}/media/uploads`, ['creatorId'], 'SERVED', { scopes: ['write:media'] }),
  mediaUploadFinalize: op('finalizeUploadSession', 'POST', `${ACC}/media/uploads/:uploadSessionId/finalize`, ['creatorId', 'uploadSessionId'], 'SERVED', { scopes: ['write:media'] }),
  mediaFetchGrant: op('createMediaFetchGrant', 'POST', `${ACC}/media/assets/:mediaAssetId/fetch-grant`, ['creatorId', 'mediaAssetId'], 'SERVED', { scopes: ['read:media'] }),

  // ── Content and profile. The creator's handle is read-only for applications.
  contentList: op('listContent', 'GET', `${ACC}/content`, ['creatorId'], 'SERVED', { scopes: ['read:content'] }),
  contentCreate: op('createContent', 'POST', `${ACC}/content`, ['creatorId'], 'SERVED', { scopes: ['write:content'], idempotency: 'optional', approval: { fields: ['priceCents', 'isGated', 'currency'] } }),
  contentUpdate: op('updateContent', 'PATCH', `${ACC}/content/:contentId`, ['creatorId', 'contentId'], 'SERVED', { scopes: ['write:content'], idempotency: 'optional', approval: { fields: ['priceCents', 'currency'] } }),
  contentAttachMedia: op('attachContentMedia', 'PUT', `${ACC}/content/:contentId/attachments/:mediaAssetId`, ['creatorId', 'contentId', 'mediaAssetId'], 'SERVED', { scopes: ['write:content'] }),
  profileGet: op('getAccountProfile', 'GET', `${ACC}/profile`, ['creatorId'], 'SERVED', { scopes: ['read:profile'] }),
  profileUpdate: op('updateAccountProfile', 'PATCH', `${ACC}/profile`, ['creatorId'], 'SERVED', { scopes: ['write:profile'] }),

  // ── Mass messages (the path parameter is `mid`).
  massMessagesList: op('listMassMessages', 'GET', `${ACC}/mass-messages`, ['creatorId'], 'SERVED', { scopes: ['read:mass_messages'] }),
  massMessageCreate: op('createMassMessage', 'POST', `${ACC}/mass-messages`, ['creatorId'], 'SERVED', { scopes: ['write:mass_messages'], idempotency: 'optional', approval: { fields: ['price', 'unlockPrice'] } }),
  massMessageQueue: op('queueMassMessage', 'POST', `${ACC}/mass-messages/:mid/queue`, ['creatorId', 'mid'], 'SERVED', { scopes: ['write:mass_messages'], idempotency: 'optional', approval: { fields: ['unlockPrice'] } }),
  massMessageCancel: op('cancelMassMessage', 'POST', `${ACC}/mass-messages/:mid/cancel`, ['creatorId', 'mid'], 'SERVED', { scopes: ['write:mass_messages'], idempotency: 'optional' }),

  // ── Message automations and the ice-breaker. The two upserts are not open to applications yet.
  automationsList: op('listMessageAutomations', 'GET', `${ACC}/message-automations`, ['creatorId'], 'SERVED', { scopes: ['read:automations'] }),
  automationGet: op('getMessageAutomation', 'GET', `${ACC}/message-automations/:trigger`, ['creatorId', 'trigger'], 'SERVED', { scopes: ['read:automations'] }),
  automationPut: op('upsertMessageAutomation', 'PUT', `${ACC}/message-automations/:trigger`, ['creatorId', 'trigger'], 'SERVED', { scopes: ['write:automations'], idempotency: 'optional', approval: { fields: ['unlockPrice'] } }),
  automationDelete: op('deleteMessageAutomation', 'DELETE', `${ACC}/message-automations/:trigger`, ['creatorId', 'trigger'], 'SERVED', { scopes: ['write:automations'] }),
  automationHistory: op('listMessageAutomationHistory', 'GET', `${ACC}/message-automations/:trigger/history`, ['creatorId', 'trigger'], 'SERVED', { scopes: ['read:automations'] }),
  iceBreakerGet: op('getIceBreaker', 'GET', `${ACC}/ice-breaker`, ['creatorId'], 'SERVED', { scopes: ['read:ice_breaker'] }),
  iceBreakerPut: op('upsertIceBreaker', 'PUT', `${ACC}/ice-breaker`, ['creatorId'], 'SERVED', { scopes: ['write:ice_breaker'], idempotency: 'optional', approval: { fields: ['unlockPrice'] } }),

  // ── Bulk send: up to 100 sends under ONE required batch Idempotency-Key (item `i` is sent with
  // `bulkItemIdempotencyKey(key, i)`), answering 207 with one result per item.
  bulkMessages: op('bulkSendMessages', 'POST', `${API_PREFIX}/bulk/messages`, [], 'SERVED', { scopes: ['write:messages'], idempotency: 'required' }),

  // ── Durable event feed and consumer-group checkpoints (partition lease with a fencing token).
  eventsList: op('listEvents', 'GET', `${API_PREFIX}/events`, [], 'SERVED'),
  eventCheckpointGet: op('getEventCheckpoint', 'GET', `${API_PREFIX}/events/checkpoints`, [], 'SERVED'),
  eventCheckpointCommit: op('commitEventCheckpoint', 'POST', `${API_PREFIX}/events/checkpoints`, [], 'SERVED'),

  // ── Mass messages: detail, update, opens, insights.
  getMassMessageInsights: op('getMassMessageInsights', 'GET', `${ACC}/mass-message-insights`, ['creatorId'], 'SERVED', { scopes: ['read:mass_messages'] }),
  getMassMessage: op('getMassMessage', 'GET', `${ACC}/mass-messages/:mid`, ['creatorId', 'mid'], 'SERVED', { scopes: ['read:mass_messages'] }),
  updateMassMessage: op('updateMassMessage', 'PATCH', `${ACC}/mass-messages/:mid`, ['creatorId', 'mid'], 'SERVED', { scopes: ['write:mass_messages'] }),
  getMassMessageOpens: op('getMassMessageOpens', 'GET', `${ACC}/mass-messages/:mid/opens`, ['creatorId', 'mid'], 'SERVED', { scopes: ['read:mass_messages'] }),

  // ── Ice-breaker.
  deleteIceBreaker: op('deleteIceBreaker', 'DELETE', `${ACC}/ice-breaker`, ['creatorId'], 'SERVED', { scopes: ['write:ice_breaker'] }),

  // ── Fan lists and counts.
  createFanList: op('createFanList', 'POST', `${ACC}/fan-lists`, ['creatorId'], 'SERVED', { scopes: ['write:subscribers'], idempotency: 'optional' }),
  renameFanList: op('renameFanList', 'PATCH', `${ACC}/fan-lists/:listKey`, ['creatorId', 'listKey'], 'SERVED', { scopes: ['write:subscribers'] }),
  deleteFanList: op('deleteFanList', 'DELETE', `${ACC}/fan-lists/:listKey`, ['creatorId', 'listKey'], 'SERVED', { scopes: ['write:subscribers'] }),
  getFanCounts: op('getFanCounts', 'GET', `${ACC}/fans/counts`, ['creatorId'], 'SERVED', { scopes: ['read:subscribers'] }),

  // ── Media lifecycle, multipart uploads and byte grants.
  signUploadParts: op('signUploadParts', 'POST', `${ACC}/media/uploads/:uploadSessionId/parts`, ['creatorId', 'uploadSessionId'], 'SERVED', { scopes: ['write:media'] }),
  abortUploadSession: op('abortUploadSession', 'POST', `${ACC}/media/uploads/:uploadSessionId/abort`, ['creatorId', 'uploadSessionId'], 'SERVED', { scopes: ['write:media'] }),
  archiveMediaAsset: op('archiveMediaAsset', 'POST', `${ACC}/media/assets/:mediaAssetId/archive`, ['creatorId', 'mediaAssetId'], 'SERVED', { scopes: ['write:media'] }),
  restoreMediaAsset: op('restoreMediaAsset', 'POST', `${ACC}/media/assets/:mediaAssetId/restore`, ['creatorId', 'mediaAssetId'], 'SERVED', { scopes: ['write:media'] }),
  deleteMediaAsset: op('deleteMediaAsset', 'DELETE', `${ACC}/media/assets/:mediaAssetId`, ['creatorId', 'mediaAssetId'], 'SERVED', { scopes: ['delete:media'], idempotency: 'required', approval: 'operation' }),
  fetchMediaAssetBytes: op('fetchMediaAssetBytes', 'GET', `${ACC}/media/assets/:mediaAssetId/bytes`, ['creatorId', 'mediaAssetId'], 'SERVED', { scopes: ['read:media'] }),

  // ── Media library: assets, storage, statuses, usage, asking price, maturity, albums, tags.
  getMediaAsset: op('getMediaAsset', 'GET', `${ACC}/media/assets/:mediaAssetId`, ['creatorId', 'mediaAssetId'], 'SERVED', { scopes: ['read:media'] }),
  getMediaStorage: op('getMediaStorage', 'GET', `${ACC}/media/storage`, ['creatorId'], 'SERVED', { scopes: ['read:media'] }),
  getMediaAssetStatuses: op('getMediaAssetStatuses', 'GET', `${ACC}/media/assets/status`, ['creatorId'], 'SERVED', { scopes: ['read:media'] }),
  listMediaAssetUsage: op('listMediaAssetUsage', 'GET', `${ACC}/media/assets/:mediaAssetId/usage`, ['creatorId', 'mediaAssetId'], 'SERVED', { scopes: ['read:media'] }),
  setMediaAssetAskingPrice: op('setMediaAssetAskingPrice', 'PUT', `${ACC}/media/assets/:mediaAssetId/asking-price`, ['creatorId', 'mediaAssetId'], 'SERVED', { scopes: ['write:media', 'money:media'], idempotency: 'required', approval: 'operation' }),
  getMediaAssetMaturity: op('getMediaAssetMaturity', 'GET', `${ACC}/media/assets/:mediaAssetId/maturity`, ['creatorId', 'mediaAssetId'], 'SERVED', { scopes: ['read:media'] }),
  listMediaAssetTags: op('listMediaAssetTags', 'GET', `${ACC}/media/assets/:mediaAssetId/tags`, ['creatorId', 'mediaAssetId'], 'SERVED', { scopes: ['read:media'] }),
  assignMediaAssetTag: op('assignMediaAssetTag', 'PUT', `${ACC}/media/assets/:mediaAssetId/tags/:tagId`, ['creatorId', 'mediaAssetId', 'tagId'], 'SERVED', { scopes: ['write:media'] }),
  unassignMediaAssetTag: op('unassignMediaAssetTag', 'DELETE', `${ACC}/media/assets/:mediaAssetId/tags/:tagId`, ['creatorId', 'mediaAssetId', 'tagId'], 'SERVED', { scopes: ['write:media'] }),
  listMediaAlbums: op('listMediaAlbums', 'GET', `${ACC}/media/albums`, ['creatorId'], 'SERVED', { scopes: ['read:media'] }),
  createMediaAlbum: op('createMediaAlbum', 'POST', `${ACC}/media/albums`, ['creatorId'], 'SERVED', { scopes: ['write:media'] }),
  getMediaAlbum: op('getMediaAlbum', 'GET', `${ACC}/media/albums/:albumId`, ['creatorId', 'albumId'], 'SERVED', { scopes: ['read:media'] }),
  updateMediaAlbum: op('updateMediaAlbum', 'PATCH', `${ACC}/media/albums/:albumId`, ['creatorId', 'albumId'], 'SERVED', { scopes: ['write:media'] }),
  deleteMediaAlbum: op('deleteMediaAlbum', 'DELETE', `${ACC}/media/albums/:albumId`, ['creatorId', 'albumId'], 'SERVED', { scopes: ['write:media'] }),
  archiveMediaAlbum: op('archiveMediaAlbum', 'POST', `${ACC}/media/albums/:albumId/archive`, ['creatorId', 'albumId'], 'SERVED', { scopes: ['write:media'] }),
  restoreMediaAlbum: op('restoreMediaAlbum', 'POST', `${ACC}/media/albums/:albumId/restore`, ['creatorId', 'albumId'], 'SERVED', { scopes: ['write:media'] }),
  listMediaAlbumAssets: op('listMediaAlbumAssets', 'GET', `${ACC}/media/albums/:albumId/assets`, ['creatorId', 'albumId'], 'SERVED', { scopes: ['read:media'] }),
  addMediaAlbumAsset: op('addMediaAlbumAsset', 'PUT', `${ACC}/media/albums/:albumId/assets/:mediaAssetId`, ['creatorId', 'albumId', 'mediaAssetId'], 'SERVED', { scopes: ['write:media'] }),
  removeMediaAlbumAsset: op('removeMediaAlbumAsset', 'DELETE', `${ACC}/media/albums/:albumId/assets/:mediaAssetId`, ['creatorId', 'albumId', 'mediaAssetId'], 'SERVED', { scopes: ['write:media'] }),
  listMediaTags: op('listMediaTags', 'GET', `${ACC}/media/tags`, ['creatorId'], 'SERVED', { scopes: ['read:media'] }),
  createMediaTag: op('createMediaTag', 'POST', `${ACC}/media/tags`, ['creatorId'], 'SERVED', { scopes: ['write:media'] }),
  renameMediaTag: op('renameMediaTag', 'PATCH', `${ACC}/media/tags/:tagId`, ['creatorId', 'tagId'], 'SERVED', { scopes: ['write:media'] }),
  deleteMediaTag: op('deleteMediaTag', 'DELETE', `${ACC}/media/tags/:tagId`, ['creatorId', 'tagId'], 'SERVED', { scopes: ['write:media'] }),

  // ── Content, comments, storefront and subscription plan.
  getContent: op('getContent', 'GET', `${ACC}/content/:contentId`, ['creatorId', 'contentId'], 'SERVED', { scopes: ['read:content'] }),
  deleteContent: op('deleteContent', 'DELETE', `${ACC}/content/:contentId`, ['creatorId', 'contentId'], 'SERVED', { scopes: ['delete:content'], idempotency: 'required', approval: 'operation' }),
  detachContentMedia: op('detachContentMedia', 'DELETE', `${ACC}/content/:contentId/attachments/:mediaAssetId`, ['creatorId', 'contentId', 'mediaAssetId'], 'SERVED', { scopes: ['write:content'] }),
  listContentAttachments: op('listContentAttachments', 'GET', `${ACC}/content/:contentId/attachments`, ['creatorId', 'contentId'], 'SERVED', { scopes: ['read:content'] }),
  reorderContentAttachments: op('reorderContentAttachments', 'PUT', `${ACC}/content/:contentId/attachments/order`, ['creatorId', 'contentId'], 'SERVED', { scopes: ['write:content'] }),
  scheduleContent: op('scheduleContent', 'PUT', `${ACC}/content/:contentId/schedule`, ['creatorId', 'contentId'], 'SERVED', { scopes: ['write:content'] }),
  unscheduleContent: op('unscheduleContent', 'DELETE', `${ACC}/content/:contentId/schedule`, ['creatorId', 'contentId'], 'SERVED', { scopes: ['write:content'] }),
  listContentComments: op('listContentComments', 'GET', `${ACC}/content/:contentId/comments`, ['creatorId', 'contentId'], 'SERVED', { scopes: ['read:content'] }),
  replyToContentComment: op('replyToContentComment', 'POST', `${ACC}/content/:contentId/comments`, ['creatorId', 'contentId'], 'SERVED', { scopes: ['write:content'], idempotency: 'optional' }),
  removeContentComment: op('removeContentComment', 'DELETE', `${ACC}/content/:contentId/comments/:commentId`, ['creatorId', 'contentId', 'commentId'], 'SERVED', { scopes: ['delete:comments'], idempotency: 'required', approval: 'operation' }),
  deleteOwnContentComment: op('deleteOwnContentComment', 'DELETE', `${ACC}/comments/:commentId`, ['creatorId', 'commentId'], 'SERVED', { scopes: ['write:content'] }),
  getStorefront: op('getStorefront', 'GET', `${ACC}/storefront`, ['creatorId'], 'SERVED', { scopes: ['read:profile'] }),
  updateStorefront: op('updateStorefront', 'PATCH', `${ACC}/storefront`, ['creatorId'], 'SERVED', { scopes: ['write:profile'], idempotency: 'optional', approval: { fields: ['defaultAmountCents', 'suggestedAmountsCents', 'minAmountCents', 'maxAmountCents', 'currency'] } }),
  rotateStorefrontLink: op('rotateStorefrontLink', 'POST', `${ACC}/storefront/rotate-link`, ['creatorId'], 'SERVED', { scopes: ['delete:storefront_link'], idempotency: 'required', approval: 'operation' }),
  getSubscriptionPlan: op('getSubscriptionPlan', 'GET', `${ACC}/subscription-plan`, ['creatorId'], 'SERVED', { scopes: ['read:profile'] }),
  createSubscriptionPlanVersion: op('createSubscriptionPlanVersion', 'POST', `${ACC}/subscription-plan/versions`, ['creatorId'], 'SERVED', { scopes: ['money:subscription'], idempotency: 'required', approval: 'operation' }),

  // ── Analytics. Money figures need `read:revenue`, separate from `read:analytics`.
  getEconomicsTerms: op('getEconomicsTerms', 'GET', `${ACC}/economics-terms`, ['creatorId'], 'SERVED', { scopes: ['read:revenue'] }),
  getInsights: op('getInsights', 'GET', `${ACC}/insights`, ['creatorId'], 'SERVED', { scopes: ['read:revenue'] }),
  listInsightsFeed: op('listInsightsFeed', 'GET', `${ACC}/insights/feed`, ['creatorId'], 'SERVED', { scopes: ['read:analytics'] }),
  getSalesSummary: op('getSalesSummary', 'GET', `${ACC}/sales-summary`, ['creatorId'], 'SERVED', { scopes: ['read:revenue'] }),
  getSubscriberCount: op('getSubscriberCount', 'GET', `${ACC}/subscriber-count`, ['creatorId'], 'SERVED', { scopes: ['read:analytics'] }),
  getEarningsGoal: op('getEarningsGoal', 'GET', `${ACC}/earnings-goal`, ['creatorId'], 'SERVED', { scopes: ['read:revenue'] }),
  setEarningsGoal: op('setEarningsGoal', 'PUT', `${ACC}/earnings-goal`, ['creatorId'], 'SERVED', { scopes: ['write:goals'] }),
  resetEarningsGoal: op('resetEarningsGoal', 'DELETE', `${ACC}/earnings-goal`, ['creatorId'], 'SERVED', { scopes: ['write:goals'] }),
  getAccountHealth: op('getAccountHealth', 'GET', `${ACC}/account-health`, ['creatorId'], 'SERVED', { scopes: ['read:analytics'] }),

  // ── Marketing links.
  listMarketingLinks: op('listMarketingLinks', 'GET', `${ACC}/links`, ['creatorId'], 'SERVED', { scopes: ['read:links'] }),
  createMarketingLink: op('createMarketingLink', 'POST', `${ACC}/links`, ['creatorId'], 'SERVED', { scopes: ['write:links'], idempotency: 'required' }),
  getMarketingLink: op('getMarketingLink', 'GET', `${ACC}/links/:ref`, ['creatorId', 'ref'], 'SERVED', { scopes: ['read:links'] }),
  updateMarketingLink: op('updateMarketingLink', 'PATCH', `${ACC}/links/:ref`, ['creatorId', 'ref'], 'SERVED', { scopes: ['write:links'] }),

  // ── Marketplace. Prices and financial commitments are conditional.
  listMarketplaceListings: op('listMarketplaceListings', 'GET', `${ACC}/marketplace/listings`, ['creatorId'], 'SERVED', { scopes: ['read:marketplace'] }),
  createMarketplaceListing: op('createMarketplaceListing', 'POST', `${ACC}/marketplace/listings`, ['creatorId'], 'SERVED', { scopes: ['money:marketplace'], idempotency: 'required', approval: 'operation' }),
  getMarketplaceListing: op('getMarketplaceListing', 'GET', `${ACC}/marketplace/listings/:listingRef`, ['creatorId', 'listingRef'], 'SERVED', { scopes: ['read:marketplace'] }),
  updateMarketplaceListingTerms: op('updateMarketplaceListingTerms', 'PATCH', `${ACC}/marketplace/listings/:listingRef/terms`, ['creatorId', 'listingRef'], 'SERVED', { scopes: ['write:marketplace'], idempotency: 'required', approval: { fields: ['terms.price'] } }),
  updateMarketplaceListingPresentation: op('updateMarketplaceListingPresentation', 'PATCH', `${ACC}/marketplace/listings/:listingRef/presentation`, ['creatorId', 'listingRef'], 'SERVED', { scopes: ['write:marketplace'], idempotency: 'required' }),
  getMarketplaceListingOffer: op('getMarketplaceListingOffer', 'GET', `${ACC}/marketplace/listings/:listingRef/offer`, ['creatorId', 'listingRef'], 'SERVED', { scopes: ['read:marketplace'] }),
  replaceMarketplaceListingOffer: op('replaceMarketplaceListingOffer', 'PUT', `${ACC}/marketplace/listings/:listingRef/offer`, ['creatorId', 'listingRef'], 'SERVED', { scopes: ['write:marketplace'], idempotency: 'required', approval: { fields: ['packages[].price', 'addons[].price'] } }),
  getMarketplaceListingSamples: op('getMarketplaceListingSamples', 'GET', `${ACC}/marketplace/listings/:listingRef/samples`, ['creatorId', 'listingRef'], 'SERVED', { scopes: ['read:marketplace'] }),
  replaceMarketplaceListingSamples: op('replaceMarketplaceListingSamples', 'PUT', `${ACC}/marketplace/listings/:listingRef/samples`, ['creatorId', 'listingRef'], 'SERVED', { scopes: ['write:marketplace'], idempotency: 'required' }),
  setMarketplaceListingCover: op('setMarketplaceListingCover', 'PUT', `${ACC}/marketplace/listings/:listingRef/cover`, ['creatorId', 'listingRef'], 'SERVED', { scopes: ['write:marketplace'], idempotency: 'required' }),
  publishMarketplaceListing: op('publishMarketplaceListing', 'POST', `${ACC}/marketplace/listings/:listingRef/publish`, ['creatorId', 'listingRef'], 'SERVED', { scopes: ['write:marketplace'], idempotency: 'required' }),
  pauseMarketplaceListing: op('pauseMarketplaceListing', 'POST', `${ACC}/marketplace/listings/:listingRef/pause`, ['creatorId', 'listingRef'], 'SERVED', { scopes: ['write:marketplace'], idempotency: 'required' }),
  archiveMarketplaceListing: op('archiveMarketplaceListing', 'POST', `${ACC}/marketplace/listings/:listingRef/archive`, ['creatorId', 'listingRef'], 'SERVED', { scopes: ['write:marketplace'], idempotency: 'required' }),
  listMarketplaceMatches: op('listMarketplaceMatches', 'GET', `${ACC}/marketplace/requests/matches`, ['creatorId'], 'SERVED', { scopes: ['read:marketplace'] }),
  getMarketplaceMatch: op('getMarketplaceMatch', 'GET', `${ACC}/marketplace/requests/matches/:matchRef`, ['creatorId', 'matchRef'], 'SERVED', { scopes: ['read:marketplace'] }),
  acceptMarketplaceMatch: op('acceptMarketplaceMatch', 'POST', `${ACC}/marketplace/requests/matches/:matchRef/accept`, ['creatorId', 'matchRef'], 'SERVED', { scopes: ['money:marketplace'], idempotency: 'required', approval: 'operation' }),
  declineMarketplaceMatch: op('declineMarketplaceMatch', 'POST', `${ACC}/marketplace/requests/matches/:matchRef/decline`, ['creatorId', 'matchRef'], 'SERVED', { scopes: ['write:marketplace'], idempotency: 'required' }),
  openMarketplaceNegotiation: op('openMarketplaceNegotiation', 'POST', `${ACC}/marketplace/proposals`, ['creatorId'], 'SERVED', { scopes: ['money:marketplace'], idempotency: 'required', approval: 'operation' }),
  counterMarketplaceNegotiation: op('counterMarketplaceNegotiation', 'POST', `${ACC}/marketplace/proposals/:proposalRef/counter`, ['creatorId', 'proposalRef'], 'SERVED', { scopes: ['money:marketplace'], idempotency: 'required', approval: 'operation' }),
  acceptMarketplaceNegotiation: op('acceptMarketplaceNegotiation', 'POST', `${ACC}/marketplace/proposals/:proposalRef/accept`, ['creatorId', 'proposalRef'], 'SERVED', { scopes: ['money:marketplace'], idempotency: 'required', approval: 'operation' }),
  withdrawMarketplaceNegotiation: op('withdrawMarketplaceNegotiation', 'POST', `${ACC}/marketplace/proposals/:proposalRef/withdraw`, ['creatorId', 'proposalRef'], 'SERVED', { scopes: ['money:marketplace'], idempotency: 'required', approval: 'operation' }),
  recordMarketplaceDeal: op('recordMarketplaceDeal', 'POST', `${ACC}/marketplace/deals`, ['creatorId'], 'SERVED', { scopes: ['money:marketplace'], idempotency: 'required', approval: 'operation' }),
  getMarketplaceDealOrder: op('getMarketplaceDealOrder', 'GET', `${ACC}/marketplace/deals/:dealRef/order`, ['creatorId', 'dealRef'], 'SERVED', { scopes: ['read:marketplace'] }),
  listMarketplaceNegotiationSummaries: op('listMarketplaceNegotiationSummaries', 'GET', `${ACC}/marketplace/negotiation-summaries`, ['creatorId'], 'SERVED', { scopes: ['read:marketplace'] }),
  getMarketplaceSellerDelivery: op('getMarketplaceSellerDelivery', 'GET', `${ACC}/marketplace/orders/:orderRef/delivery`, ['creatorId', 'orderRef'], 'SERVED', { scopes: ['read:marketplace'] }),
  getMarketplaceWorkspaceCounts: op('getMarketplaceWorkspaceCounts', 'GET', `${ACC}/marketplace/workspace/counts`, ['creatorId'], 'SERVED', { scopes: ['read:marketplace'] }),

  // ── AI: studio images, workflows, copilot, fan-reply suggestions, automations.
  listAiStudioPresets: op('listAiStudioPresets', 'GET', `${ACC}/ai/studio/presets`, ['creatorId'], 'SERVED', { scopes: ['read:ai'] }),
  createAiStudioImage: op('createAiStudioImage', 'POST', `${ACC}/ai/studio/images`, ['creatorId'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  rerollAiStudioImage: op('rerollAiStudioImage', 'POST', `${ACC}/ai/studio/images/:generationRef/rerolls`, ['creatorId', 'generationRef'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  varyAiStudioImage: op('varyAiStudioImage', 'POST', `${ACC}/ai/studio/images/:generationRef/variations`, ['creatorId', 'generationRef'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  cancelAiStudioImage: op('cancelAiStudioImage', 'POST', `${ACC}/ai/studio/images/:generationRef/cancel`, ['creatorId', 'generationRef'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  getAiStudioImage: op('getAiStudioImage', 'GET', `${ACC}/ai/studio/images/:generationRef`, ['creatorId', 'generationRef'], 'SERVED', { scopes: ['read:ai'] }),
  getAiStudioImageFamily: op('getAiStudioImageFamily', 'GET', `${ACC}/ai/studio/images/:generationRef/family`, ['creatorId', 'generationRef'], 'SERVED', { scopes: ['read:ai'] }),
  listAiWorkflows: op('listAiWorkflows', 'GET', `${ACC}/ai/workflows`, ['creatorId'], 'SERVED', { scopes: ['read:ai'] }),
  createAiWorkflow: op('createAiWorkflow', 'POST', `${ACC}/ai/workflows`, ['creatorId'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  remixAiWorkflow: op('remixAiWorkflow', 'POST', `${ACC}/ai/workflows/remixes`, ['creatorId'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  listAiWorkflowRuns: op('listAiWorkflowRuns', 'GET', `${ACC}/ai/workflows/runs`, ['creatorId'], 'SERVED', { scopes: ['read:ai'] }),
  startAiWorkflowRun: op('startAiWorkflowRun', 'POST', `${ACC}/ai/workflows/runs`, ['creatorId'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  getAiWorkflowRun: op('getAiWorkflowRun', 'GET', `${ACC}/ai/workflows/runs/:runRef`, ['creatorId', 'runRef'], 'SERVED', { scopes: ['read:ai'] }),
  rerunAiWorkflowRun: op('rerunAiWorkflowRun', 'POST', `${ACC}/ai/workflows/runs/:runRef/reruns`, ['creatorId', 'runRef'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  getAiWorkflow: op('getAiWorkflow', 'GET', `${ACC}/ai/workflows/:workflowRef`, ['creatorId', 'workflowRef'], 'SERVED', { scopes: ['read:ai'] }),
  getAiWorkflowRevision: op('getAiWorkflowRevision', 'GET', `${ACC}/ai/workflows/:workflowRef/revisions/:revision`, ['creatorId', 'workflowRef', 'revision'], 'SERVED', { scopes: ['read:ai'] }),
  publishAiWorkflowRevision: op('publishAiWorkflowRevision', 'POST', `${ACC}/ai/workflows/:workflowRef/revisions`, ['creatorId', 'workflowRef'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  submitAiCopilotTurn: op('submitAiCopilotTurn', 'POST', `${ACC}/ai/copilot/turns`, ['creatorId'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  approveAiCopilotProposal: op('approveAiCopilotProposal', 'POST', `${ACC}/ai/copilot/proposals/:proposalRef/approve`, ['creatorId', 'proposalRef'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  rejectAiCopilotProposal: op('rejectAiCopilotProposal', 'POST', `${ACC}/ai/copilot/proposals/:proposalRef/reject`, ['creatorId', 'proposalRef'], 'SERVED', { scopes: ['write:ai'], idempotency: 'required', approval: 'operation' }),
  submitAiVoice: op('submitAiVoice', 'POST', `${ACC}/ai/copilot/voice`, ['creatorId'], 'SERVED', { scopes: ['write:ai', 'write:ai:voice'], idempotency: 'required', approval: 'operation' }),
  createAiFanReplySuggestion: op('createAiFanReplySuggestion', 'POST', `${ACC}/ai/fan-replies/suggestions`, ['creatorId'], 'SERVED', { scopes: ['write:ai', 'read:messages'], idempotency: 'required', approval: 'operation' }),
  getAiFanReplySuggestion: op('getAiFanReplySuggestion', 'GET', `${ACC}/ai/fan-replies/suggestions/:suggestionRef`, ['creatorId', 'suggestionRef'], 'SERVED', { scopes: ['read:ai', 'read:messages'] }),
  sendAiFanReply: op('sendAiFanReply', 'POST', `${ACC}/ai/fan-replies/sends`, ['creatorId'], 'SERVED', { scopes: ['write:ai', 'write:messages'], idempotency: 'required', approval: 'operation' }),
  getAiAutomationCapabilities: op('getAiAutomationCapabilities', 'GET', `${ACC}/ai/automations/capabilities`, ['creatorId'], 'SERVED', { scopes: ['read:ai'] }),
  listAiAutomationRuns: op('listAiAutomationRuns', 'GET', `${ACC}/ai/automations/runs`, ['creatorId'], 'SERVED', { scopes: ['read:ai'] }),
  getAiAutomationRun: op('getAiAutomationRun', 'GET', `${ACC}/ai/automations/runs/:runRef`, ['creatorId', 'runRef'], 'SERVED', { scopes: ['read:ai'] }),
  cancelAiAutomationRun: op('cancelAiAutomationRun', 'POST', `${ACC}/ai/automations/runs/:runRef/cancel`, ['creatorId', 'runRef'], 'SERVED', { scopes: ['write:ai', 'write:automations'], idempotency: 'required', approval: 'operation' }),
  listAiAutomations: op('listAiAutomations', 'GET', `${ACC}/ai/automations`, ['creatorId'], 'SERVED', { scopes: ['read:ai'] }),
  createAiAutomation: op('createAiAutomation', 'POST', `${ACC}/ai/automations`, ['creatorId'], 'SERVED', { scopes: ['write:ai', 'write:automations'], idempotency: 'required', approval: 'operation' }),
  getAiAutomation: op('getAiAutomation', 'GET', `${ACC}/ai/automations/:automationRef`, ['creatorId', 'automationRef'], 'SERVED', { scopes: ['read:ai'] }),
  publishAiAutomationRevision: op('publishAiAutomationRevision', 'POST', `${ACC}/ai/automations/:automationRef/revisions`, ['creatorId', 'automationRef'], 'SERVED', { scopes: ['write:ai', 'write:automations'], idempotency: 'required', approval: 'operation' }),
  setAiAutomationState: op('setAiAutomationState', 'POST', `${ACC}/ai/automations/:automationRef/state`, ['creatorId', 'automationRef'], 'SERVED', { scopes: ['write:ai', 'write:automations'], idempotency: 'required', approval: 'operation' }),
  listAiAutomationRunsFor: op('listAiAutomationRunsFor', 'GET', `${ACC}/ai/automations/:automationRef/runs`, ['creatorId', 'automationRef'], 'SERVED', { scopes: ['read:ai'] }),
  runAiAutomationNow: op('runAiAutomationNow', 'POST', `${ACC}/ai/automations/:automationRef/runs`, ['creatorId', 'automationRef'], 'SERVED', { scopes: ['write:ai', 'write:automations'], idempotency: 'required', approval: 'operation' }),
  getAiAutomationProjection: op('getAiAutomationProjection', 'GET', `${ACC}/ai/automations/:automationRef/projection`, ['creatorId', 'automationRef'], 'SERVED', { scopes: ['read:ai'] }),
  listAiAutomationEvents: op('listAiAutomationEvents', 'GET', `${ACC}/ai/automations/:automationRef/events`, ['creatorId', 'automationRef'], 'SERVED', { scopes: ['read:ai'] }),
  getAiIdentityMinimal: op('getAiIdentityMinimal', 'GET', `${ACC}/ai/identity`, ['creatorId'], 'SERVED', { scopes: ['read:ai'] }),

  // ── Orders (seller side) and the order chat.
  listCreatorOrders: op('listCreatorOrders', 'GET', `${ACC}/orders`, ['creatorId'], 'SERVED', { scopes: ['read:orders'] }),
  getCreatorOrder: op('getCreatorOrder', 'GET', `${ACC}/orders/:orderId`, ['creatorId', 'orderId'], 'SERVED', { scopes: ['read:orders'] }),
  listCreatorRefundRequests: op('listCreatorRefundRequests', 'GET', `${ACC}/refund-requests`, ['creatorId'], 'SERVED', { scopes: ['read:orders'] }),
  getCreatorOrderClaims: op('getCreatorOrderClaims', 'GET', `${ACC}/orders/:orderId/claims`, ['creatorId', 'orderId'], 'SERVED', { scopes: ['read:orders'] }),
  respondToCreatorOrderClaim: op('respondToCreatorOrderClaim', 'POST', `${ACC}/orders/:orderId/claims/:claimRef/response`, ['creatorId', 'orderId', 'claimRef'], 'SERVED', { scopes: ['write:orders'], idempotency: 'optional' }),
  deliverCreatorOrder: op('deliverCreatorOrder', 'POST', `${ACC}/orders/:orderId/delivery`, ['creatorId', 'orderId'], 'SERVED', { scopes: ['write:orders'], idempotency: 'optional' }),
  acknowledgeCreatorOrder: op('acknowledgeCreatorOrder', 'POST', `${ACC}/orders/:orderId/acknowledgement`, ['creatorId', 'orderId'], 'SERVED', { scopes: ['write:orders:fulfilment'], idempotency: 'required', approval: 'operation' }),
  listCreatorOrderConversations: op('listCreatorOrderConversations', 'GET', `${ACC}/order-conversations`, ['creatorId'], 'SERVED', { scopes: ['read:orders'] }),
  markCreatorOrderConversationRead: op('markCreatorOrderConversationRead', 'POST', `${ACC}/order-conversations/:conversationId/read`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:orders'], idempotency: 'optional' }),
  getCreatorOrderThread: op('getCreatorOrderThread', 'GET', `${ACC}/orders/:orderId/messages`, ['creatorId', 'orderId'], 'SERVED', { scopes: ['read:orders'] }),
  sendCreatorOrderMessage: op('sendCreatorOrderMessage', 'POST', `${ACC}/orders/:orderId/messages`, ['creatorId', 'orderId'], 'SERVED', { scopes: ['write:orders'], idempotency: 'optional' }),

  // ── Chat: message window, forward paging, media, search, links, edit, retract, reactions, report, pin, archive,
  // unread counts, triage, blocks, GIF/sticker providers, saved replies.
  getMessageWindow: op('getMessageWindow', 'GET', `${CONV}/messages/window`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['read:messages'] }),
  listMessagesAfter: op('listMessagesAfter', 'GET', `${CONV}/messages/after`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['read:messages'] }),
  listConversationMedia: op('listConversationMedia', 'GET', `${CONV}/media`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['read:messages'] }),
  searchConversationMessages: op('searchConversationMessages', 'GET', `${CONV}/messages/search`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['read:messages'] }),
  listConversationLinks: op('listConversationLinks', 'GET', `${CONV}/links`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['read:messages'] }),
  editMessage: op('editMessage', 'PATCH', `${CONV}/messages/:messageId`, ['creatorId', 'conversationId', 'messageId'], 'SERVED', { scopes: ['write:messages'] }),
  retractMessage: op('retractMessage', 'DELETE', `${CONV}/messages/:messageId`, ['creatorId', 'conversationId', 'messageId'], 'SERVED', { scopes: ['write:messages'] }),
  toggleMessageReaction: op('toggleMessageReaction', 'POST', `${CONV}/messages/:messageId/reactions`, ['creatorId', 'conversationId', 'messageId'], 'SERVED', { scopes: ['write:messages'] }),
  reportMessage: op('reportMessage', 'POST', `${CONV}/messages/:messageId/report`, ['creatorId', 'conversationId', 'messageId'], 'SERVED', { scopes: ['write:reports'], idempotency: 'required', approval: 'operation' }),
  pinMessage: op('pinMessage', 'PUT', `${CONV}/pin`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),
  unpinMessage: op('unpinMessage', 'DELETE', `${CONV}/pin`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),
  archiveConversation: op('archiveConversation', 'PUT', `${CONV}/archive`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),
  unarchiveConversation: op('unarchiveConversation', 'DELETE', `${CONV}/archive`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),
  getUnreadCount: op('getUnreadCount', 'GET', `${ACC}/conversations/unread`, ['creatorId'], 'SERVED', { scopes: ['read:messages'] }),
  listPinnedConversations: op('listPinnedConversations', 'GET', `${ACC}/conversations/pinned`, ['creatorId'], 'SERVED', { scopes: ['read:messages'] }),
  getConversationTriage: op('getConversationTriage', 'GET', `${ACC}/conversations/triage`, ['creatorId'], 'SERVED', { scopes: ['read:messages'] }),
  getConversationBlock: op('getConversationBlock', 'GET', `${CONV}/block`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['read:messages'] }),
  blockConversationCounterpart: op('blockConversationCounterpart', 'PUT', `${CONV}/block`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:blocks'], idempotency: 'required', approval: 'operation' }),
  unblockConversationCounterpart: op('unblockConversationCounterpart', 'DELETE', `${CONV}/block`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:blocks'], idempotency: 'required', approval: 'operation' }),
  blockFan: op('blockFan', 'PUT', `${ACC}/fans/:fanRef/block`, ['creatorId', 'fanRef'], 'SERVED', { scopes: ['write:blocks'], idempotency: 'required', approval: 'operation' }),
  unblockFan: op('unblockFan', 'DELETE', `${ACC}/fans/:fanRef/block`, ['creatorId', 'fanRef'], 'SERVED', { scopes: ['write:blocks'], idempotency: 'required', approval: 'operation' }),
  searchProviderAssets: op('searchProviderAssets', 'GET', `${ACC}/media/provider-assets/search`, ['creatorId'], 'SERVED', { scopes: ['write:messages'] }),
  importProviderAsset: op('importProviderAsset', 'POST', `${ACC}/media/provider-assets/imports`, ['creatorId'], 'SERVED', { scopes: ['write:messages'] }),
  listMessageTemplates: op('listMessageTemplates', 'GET', `${ACC}/message-templates`, ['creatorId'], 'SERVED', { scopes: ['read:messages'] }),
  createMessageTemplate: op('createMessageTemplate', 'POST', `${ACC}/message-templates`, ['creatorId'], 'SERVED', { scopes: ['write:messages'], idempotency: 'optional', approval: { fields: ['unlockPrice'] } }),
  updateMessageTemplate: op('updateMessageTemplate', 'PUT', `${ACC}/message-templates/:templateRef`, ['creatorId', 'templateRef'], 'SERVED', { scopes: ['write:messages'], idempotency: 'optional', approval: { fields: ['unlockPrice'] } }),
  deleteMessageTemplate: op('deleteMessageTemplate', 'DELETE', `${ACC}/message-templates/:templateRef`, ['creatorId', 'templateRef'], 'SERVED', { scopes: ['write:messages'] }),

  // ── Inbox organisation: presence, spend overlay, triage marks, snooze, nicknames and mutes of a thread's fan. None of
  // it is ever shown to the fan.
  getConversationPresence: op('getConversationPresence', 'GET', `${CONV}/presence`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['read:messages', 'read:presence'] }),
  listConversationPresence: op('listConversationPresence', 'GET', `${ACC}/conversations/presence`, ['creatorId'], 'SERVED', { scopes: ['read:messages', 'read:presence'] }),
  listConversationSpend: op('listConversationSpend', 'GET', `${ACC}/conversations/spend`, ['creatorId'], 'SERVED', { scopes: ['read:subscribers:spend'] }),
  setConversationTriageMark: op('setConversationTriageMark', 'PUT', `${CONV}/triage/:mark`, ['creatorId', 'conversationId', 'mark'], 'SERVED', { scopes: ['write:messages'] }),
  clearConversationTriageMark: op('clearConversationTriageMark', 'DELETE', `${CONV}/triage/:mark`, ['creatorId', 'conversationId', 'mark'], 'SERVED', { scopes: ['write:messages'] }),
  snoozeConversation: op('snoozeConversation', 'PUT', `${CONV}/snooze`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),
  unsnoozeConversation: op('unsnoozeConversation', 'DELETE', `${CONV}/snooze`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),
  setConversationNickname: op('setConversationNickname', 'PUT', `${CONV}/nickname`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),
  muteConversationFan: op('muteConversationFan', 'PUT', `${CONV}/mute`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),
  unmuteConversationFan: op('unmuteConversationFan', 'DELETE', `${CONV}/mute`, ['creatorId', 'conversationId'], 'SERVED', { scopes: ['write:messages'] }),

  // ── Fan directory, fan-list membership, nicknames, mutes and private notes. The `fanRef` path parameter carries the
  // application's own pairwise `buyerRef`.
  addFanListMembers: op('addFanListMembers', 'POST', `${ACC}/fan-lists/:listKey/members`, ['creatorId', 'listKey'], 'SERVED', { scopes: ['write:subscribers'] }),
  removeFanListMembers: op('removeFanListMembers', 'POST', `${ACC}/fan-lists/:listKey/members/remove`, ['creatorId', 'listKey'], 'SERVED', { scopes: ['write:subscribers'] }),
  listFans: op('listFans', 'GET', `${ACC}/fans`, ['creatorId'], 'SERVED', { scopes: ['read:subscribers'] }),
  listTopFans: op('listTopFans', 'GET', `${ACC}/fans/top`, ['creatorId'], 'SERVED', { scopes: ['read:subscribers:spend'] }),
  getFanPresence: op('getFanPresence', 'GET', `${ACC}/fans/presence`, ['creatorId'], 'SERVED', { scopes: ['read:presence'] }),
  setFanNickname: op('setFanNickname', 'PUT', `${ACC}/fans/:fanRef/nickname`, ['creatorId', 'fanRef'], 'SERVED', { scopes: ['write:subscribers'] }),
  clearFanNickname: op('clearFanNickname', 'DELETE', `${ACC}/fans/:fanRef/nickname`, ['creatorId', 'fanRef'], 'SERVED', { scopes: ['write:subscribers'] }),
  muteFan: op('muteFan', 'PUT', `${ACC}/fans/:fanRef/mute`, ['creatorId', 'fanRef'], 'SERVED', { scopes: ['write:subscribers'] }),
  unmuteFan: op('unmuteFan', 'DELETE', `${ACC}/fans/:fanRef/mute`, ['creatorId', 'fanRef'], 'SERVED', { scopes: ['write:subscribers'] }),
  getFanBlock: op('getFanBlock', 'GET', `${ACC}/fans/:fanRef/block`, ['creatorId', 'fanRef'], 'SERVED', { scopes: ['read:messages'] }),
  openFanConversation: op('openFanConversation', 'POST', `${ACC}/fans/:fanRef/conversation`, ['creatorId', 'fanRef'], 'SERVED', { scopes: ['write:messages'] }),
  listFanNotes: op('listFanNotes', 'GET', `${ACC}/fans/:fanRef/notes`, ['creatorId', 'fanRef'], 'SERVED', { scopes: ['read:notes'] }),
  createFanNote: op('createFanNote', 'POST', `${ACC}/fans/:fanRef/notes`, ['creatorId', 'fanRef'], 'SERVED', { scopes: ['write:notes'], idempotency: 'optional' }),
  editFanNote: op('editFanNote', 'PUT', `${ACC}/fans/:fanRef/notes/:noteRef`, ['creatorId', 'fanRef', 'noteRef'], 'SERVED', { scopes: ['write:notes'] }),
  deleteFanNote: op('deleteFanNote', 'DELETE', `${ACC}/fans/:fanRef/notes/:noteRef`, ['creatorId', 'fanRef', 'noteRef'], 'SERVED', { scopes: ['write:notes'] }),
  favouriteFanNote: op('favouriteFanNote', 'PUT', `${ACC}/fans/:fanRef/notes/:noteRef/favourite`, ['creatorId', 'fanRef', 'noteRef'], 'SERVED', { scopes: ['write:notes'] }),
  unfavouriteFanNote: op('unfavouriteFanNote', 'DELETE', `${ACC}/fans/:fanRef/notes/:noteRef/favourite`, ['creatorId', 'fanRef', 'noteRef'], 'SERVED', { scopes: ['write:notes'] }),

  // ── Marketplace as the seller: requests sent to the creator, negotiations, agreements, the workspace.
  listMarketplaceInboxRequests: op('listMarketplaceInboxRequests', 'GET', `${ACC}/marketplace/requests/inbox`, ['creatorId'], 'SERVED', { scopes: ['read:marketplace'] }),
  getMarketplaceInboxRequest: op('getMarketplaceInboxRequest', 'GET', `${ACC}/marketplace/requests/inbox/:requestRef`, ['creatorId', 'requestRef'], 'SERVED', { scopes: ['read:marketplace'] }),
  declineMarketplaceInboxRequest: op('declineMarketplaceInboxRequest', 'POST', `${ACC}/marketplace/requests/inbox/:requestRef/decline`, ['creatorId', 'requestRef'], 'SERVED', { scopes: ['write:marketplace'], idempotency: 'required' }),
  listMarketplaceNegotiations: op('listMarketplaceNegotiations', 'GET', `${ACC}/marketplace/proposals`, ['creatorId'], 'SERVED', { scopes: ['read:marketplace'] }),
  getMarketplaceNegotiation: op('getMarketplaceNegotiation', 'GET', `${ACC}/marketplace/proposals/:proposalRef`, ['creatorId', 'proposalRef'], 'SERVED', { scopes: ['read:marketplace'] }),
  listMarketplaceNegotiationOffers: op('listMarketplaceNegotiationOffers', 'GET', `${ACC}/marketplace/proposals/:proposalRef/offers`, ['creatorId', 'proposalRef'], 'SERVED', { scopes: ['read:marketplace'] }),
  declineMarketplaceNegotiation: op('declineMarketplaceNegotiation', 'POST', `${ACC}/marketplace/proposals/:proposalRef/decline`, ['creatorId', 'proposalRef'], 'SERVED', { scopes: ['write:marketplace'], idempotency: 'required' }),
  listMarketplaceDeals: op('listMarketplaceDeals', 'GET', `${ACC}/marketplace/deals`, ['creatorId'], 'SERVED', { scopes: ['read:marketplace'] }),
  getMarketplaceDeal: op('getMarketplaceDeal', 'GET', `${ACC}/marketplace/deals/:dealRef`, ['creatorId', 'dealRef'], 'SERVED', { scopes: ['read:marketplace'] }),
  getMarketplaceWorkspace: op('getMarketplaceWorkspace', 'GET', `${ACC}/marketplace/workspace`, ['creatorId'], 'SERVED', { scopes: ['read:marketplace'] }),

  // ── AI Copilot turn read-back and the counterparts of order threads.
  getAiCopilotTurn: op('getAiCopilotTurn', 'GET', `${ACC}/ai/copilot/turns/:turnRef`, ['creatorId', 'turnRef'], 'SERVED', { scopes: ['read:ai'] }),
  listCreatorOrderCounterparts: op('listCreatorOrderCounterparts', 'GET', `${ACC}/order-conversations/counterparts`, ['creatorId'], 'SERVED', { scopes: ['read:orders'] }),

  // ── Sandbox: a SANDBOX application makes a synthetic fan act for one of its agency's sandbox creators. No money moves;
  // every event it journals carries `data.sandbox: true`. A LIVE application is refused.
  simulateSandboxMessage: op('simulateSandboxMessage', 'POST', `${API_PREFIX}/sandbox/creators/:creatorId/simulate/message`, ['creatorId'], 'SERVED', { scopes: ['read:messages'], idempotency: 'optional' }),
  simulateSandboxPpvUnlock: op('simulateSandboxPpvUnlock', 'POST', `${API_PREFIX}/sandbox/creators/:creatorId/simulate/ppv-unlock`, ['creatorId'], 'SERVED', { scopes: ['read:messages'], idempotency: 'optional' }),
  simulateSandboxTip: op('simulateSandboxTip', 'POST', `${API_PREFIX}/sandbox/creators/:creatorId/simulate/tip`, ['creatorId'], 'SERVED', { scopes: ['read:messages'], idempotency: 'optional' }),
  simulateSandboxSubscription: op('simulateSandboxSubscription', 'POST', `${API_PREFIX}/sandbox/creators/:creatorId/simulate/subscription`, ['creatorId'], 'SERVED', { scopes: ['read:subscribers'], idempotency: 'optional' }),
  simulateSandboxOrder: op('simulateSandboxOrder', 'POST', `${API_PREFIX}/sandbox/creators/:creatorId/simulate/order`, ['creatorId'], 'SERVED', { scopes: ['read:orders'], idempotency: 'optional' }),
  simulateSandboxInterest: op('simulateSandboxInterest', 'POST', `${API_PREFIX}/sandbox/creators/:creatorId/simulate/interest`, ['creatorId'], 'SERVED', { scopes: ['read:buyer_interest'], idempotency: 'optional' }),

  // ── Buyer interest and first contact. A buyer who viewed the creator's profile, followed, liked, saved or commented,
  // named by the application's own pairwise `buyerRef`; a first conversation with a recently interested buyer. The open
  // takes no Idempotency-Key (repeating it returns the same conversation), so it is attempted once.
  listBuyerInterest: op('listBuyerInterest', 'GET', `${ACC}/buyer-interest`, ['creatorId'], 'SERVED', { scopes: ['read:buyer_interest'] }),
  getBuyerInterest: op('getBuyerInterest', 'GET', `${ACC}/buyers/:buyerRef/interest`, ['creatorId', 'buyerRef'], 'SERVED', { scopes: ['read:buyer_interest'] }),
  openBuyerConversation: op('openBuyerConversation', 'POST', `${ACC}/buyers/:buyerRef/conversation`, ['creatorId', 'buyerRef'], 'SERVED', { scopes: ['read:buyer_interest', 'write:messages'] }),
} as const;

export type OperationName = keyof typeof OPERATIONS;

type ParamsOf<N extends OperationName> = (typeof OPERATIONS)[N]['params'][number];

/** The operationId of every table entry (`OPERATIONS[key].operationId`). */
export type OperationIdOf<N extends OperationName = OperationName> = (typeof OPERATIONS)[N]['operationId'];

/** Expand an operation's path template. Every segment is URI-encoded; ids are opaque to the SDK. */
export function pathFor<N extends OperationName>(name: N, params: Record<ParamsOf<N>, string>): string {
  return expandPath(OPERATIONS[name], params as Record<string, string | undefined>);
}

/** `pathFor` for an `Operation` value (the `invoke` path, which looks operations up by operationId). */
export function expandPath(operation: Operation, params: Readonly<Record<string, string | undefined>>): string {
  return operation.path.replace(/:([A-Za-z]+)/gu, (_match, key: string) => {
    const value = params[key];
    if (typeof value !== 'string' || value.length === 0) {
      throw new TypeError(`missing path parameter "${key}" for ${operation.operationId}`);
    }
    return encodeURIComponent(value);
  });
}

const OPERATIONS_BY_ID: ReadonlyMap<string, Operation> = new Map(
  Object.values(OPERATIONS as Record<string, Operation>).map((operation) => [operation.operationId, operation] as const)
);

/** The table entry for an OpenAPI operationId, or `undefined`. */
export function operationById(operationId: string): Operation | undefined {
  return OPERATIONS_BY_ID.get(operationId);
}

/** Request body field names. */
export const BODY_FIELDS = {
  /** The message text (a media-only send omits it). */
  body: 'body',
  /** Vault asset ids (`sendMessage`), or `{mediaAssetId, caption?, freeSample?}` on the paid path. */
  attachments: 'attachments',
  /**
   * An application DECLARES how each message was written (an external CRM may have a live operator typing); the server
   * accepts only what the creator's consent to the application covers (see `AUTHORSHIP`).
   */
  authorship: 'authorship',
  /** The external CRM's operator id — with `HUMAN_AUTHORED` / `AI_DRAFTED_HUMAN_SENT` only (1..64 printable). */
  operatorRef: 'operatorRef',
  /** Conditional send: written only while this is the conversation's newest message, else 409 CONVERSATION_ADVANCED. */
  expectedLastMessageId: 'expectedLastMessageId',
  /** The conversation lease's fencing token, a decimal string passed back verbatim; 409 STALE_FENCING_TOKEN. */
  fencingToken: 'fencingToken',
  /** The paid path's price (`{minor: "<decimal string>", currency: "USD"}`). */
  price: 'price',
} as const;

/**
 * The application scope vocabulary (the words a token and a grant carry). Informational: the server decides; an SDK
 * never widens a grant. Off in every default consent: every `money:*`, `delete:*` and `write:orders:fulfilment` — they
 * need the creator's explicit grant and may answer `202 APPROVAL_REQUIRED`. `read:revenue` (money figures) is separate
 * from `read:analytics`. Creators are keyed by `creatorId`; the handle is display-only and read-only for applications.
 */
export const APPLICATION_SCOPES = [
  'read:profile',
  'write:profile',
  'read:messages',
  'write:messages',
  'write:messages:automated',
  // An operator-authored message (HUMAN_AUTHORED / AI_DRAFTED_HUMAN_SENT + `operatorRef`).
  'write:messages:operator',
  'write:messages:view_once',
  'write:blocks',
  'write:reports',
  'read:subscribers',
  'write:subscribers',
  'read:subscribers:spend',
  'read:presence',
  'read:notes',
  'write:notes',
  'read:buyer_context',
  // Which buyers showed interest in the creator (the `buyer.interest` event, the buyer-interest reads, first contact).
  // Never part of a default consent: the creator grants it explicitly.
  'read:buyer_interest',
  'read:receipts',
  'read:content',
  'write:content',
  'delete:content',
  'read:media',
  'write:media',
  'delete:media',
  'money:media',
  'read:analytics',
  'read:revenue',
  'write:goals',
  'read:links',
  'write:links',
  'money:subscription',
  'money:storefront',
  // Removing another person's comment; rotating the storefront link (both conditional).
  'delete:comments',
  'delete:storefront_link',
  'read:mass_messages',
  'write:mass_messages',
  'read:ice_breaker',
  'write:ice_breaker',
  'read:automations',
  'write:automations',
  // Switching an AI automation on (never in a default consent).
  'write:automations:enable',
  'write:paid_messages',
  'read:marketplace',
  'write:marketplace',
  'money:marketplace',
  'read:orders',
  'write:orders',
  'write:orders:fulfilment',
  'read:ai',
  'write:ai',
  'write:ai:voice',
] as const;
export type ApplicationScopeName = (typeof APPLICATION_SCOPES)[number];

/**
 * The authorships an APPLICATION may declare, and the creator's consent each needs:
 *   · `AI_AUTOMATED`          ⇐ `write:messages:automated` — no `operatorRef` (a person's name on a machine's words is
 *                                refused, 400 OPERATOR_REF_INVALID);
 *   · `HUMAN_AUTHORED`        ⇐ `write:messages:operator` + `operatorRef` (a live operator in the agency's CRM typed it);
 *   · `AI_DRAFTED_HUMAN_SENT` ⇐ `write:messages:operator` + `operatorRef` (an operator sent an AI draft).
 * Anything else is not declarable (400 AUTHORSHIP_INVALID). The buyer never sees any of it: an agency's message reads as
 * an ordinary creator message.
 */
export const AUTHORSHIP = ['AI_AUTOMATED', 'HUMAN_AUTHORED', 'AI_DRAFTED_HUMAN_SENT'] as const;
export type Authorship = (typeof AUTHORSHIP)[number];
export const DEFAULT_AUTHORSHIP: Authorship = 'AI_AUTOMATED';
/** The authorships that name a live operator (`operatorRef` required, `write:messages:operator`). */
export const OPERATOR_AUTHORSHIPS: readonly Authorship[] = ['HUMAN_AUTHORED', 'AI_DRAFTED_HUMAN_SENT'];
/** The operator reference: 1..64 printable ASCII characters, no surrounding whitespace. */
export const OPERATOR_REF_MAX = 64;
export const OPERATOR_REF_PATTERN = /^[\x21-\x7e](?:[\x20-\x7e]*[\x21-\x7e])?$/u;

/**
 * `details.level` of a 429 `TOO_MANY_MESSAGES`: WHICH direct-message send limit refused — one side of one conversation,
 * a staff member's own ceiling, everything sent for the creator, the application, the agency, or the platform (the
 * agency's fair share). Never a quota, a count or a key. A temporary excess answers 429/503 with `Retry-After` and
 * recovers by itself: wait and send again — nothing is suspended.
 */
export const RATE_LIMIT_LEVELS = ['conversation', 'sender', 'creator', 'application', 'agency', 'platform'] as const;
export type RateLimitLevel = (typeof RATE_LIMIT_LEVELS)[number];

/** Chat money: whole minor units as a decimal string, USD only, 100…1 000 000. */
export const CHAT_MONEY = {
  currency: 'USD',
  minMinor: 100n,
  maxMinor: 1_000_000n,
} as const;

/** Lease actions: see `conversationLease` above. */
export const LEASE_ACTIONS = ['acquire', 'renew', 'release'] as const;
export type LeaseAction = (typeof LEASE_ACTIONS)[number];

/**
 * Conversation lease timing: 60 s by default, 15–300 s allowed, renewed automatically at a third of the granted
 * lifetime; a lease always covers ONE conversation. The server clamps too; the SDK refuses a TTL outside the range.
 */
export const LEASE = {
  defaultTtlSeconds: 60,
  minTtlSeconds: 15,
  maxTtlSeconds: 300,
  renewFraction: 1 / 3,
} as const;

/** Bulk send ceiling. */
export const BULK_MAX_ITEMS = 100;

// ── EVENTS ───────────────────────────────────────────────────────────────────────────────────────────

/**
 * Event types of envelope v1 (the AsyncAPI document's `IntegrationEventType`). Per-type `data` is typed in
 * `events/envelope.ts` `EventDataMap` (references and instants only; bodies are read over REST).
 */
export const EVENT_TYPES = [
  'conversation.created',
  'message.received',
  'message.sent',
  'message.read',
  'message.delivered',
  'ppv.purchased',
  'ppv.refunded',
  'subscriber.started',
  'subscriber.renewed',
  'subscriber.ended',
  // Business facts: tips, orders, marketplace, content, comments, media.
  'tip.received',
  'order.paid',
  'order.delivered',
  'order.accepted',
  'order.claim_opened',
  'order.claim_answered',
  'order.claim_resolved',
  'order.refund_requested',
  'order.refund_request_declined',
  'order.refunded',
  'marketplace.request.changed',
  'marketplace.match.changed',
  'marketplace.proposal.changed',
  'marketplace.deal.accepted',
  'content.published',
  'content.retracted',
  'content.removed',
  'content.review_decided',
  'comment.created',
  'comment.deleted',
  'media.quarantined',
  'media.released',
  'media.bytes_lost',
  'mass_message.delivered',
  'mass_message.failed',
  'automation.paused',
  'lease.lost',
  // Conversation coordination (`read:messages`).
  'lease.acquired',
  'handoff.requested',
  'handoff.completed',
  'automation.resumed',
  'grant.changed',
  'access.revoked',
  // The application's own approval requests (`Partner-Approval-Id`, 202 APPROVAL_REQUIRED).
  'approval.requested',
  'approval.decided',
  // One of the application's webhook endpoints is unreachable (WARNING 6 h, CRITICAL 24 h, DISABLED 72 h) or back
  // (RECOVERED). Only the application that owns the endpoint receives it.
  'webhook.endpoint_unreachable',
  // A buyer showed interest in the creator (`read:buyer_interest`): `data.signal` says how. Its `occurredAt` and
  // `publishedAt` are rounded down to the start of the UTC hour.
  'buyer.interest',
] as const;
export type PartnerEventType = (typeof EVENT_TYPES)[number];

/**
 * What a buyer did to show interest in the creator — `data.signal` of `buyer.interest`, the keys of a buyer-interest
 * summary's `signals`, the `signal` filter of `listBuyerInterest` and the body of `simulateSandboxInterest`:
 *   · `profile_viewed` — opened the creator's profile while signed in (at most once per buyer, creator and UTC day);
 *   · `followed`, `unfollowed` — started or stopped following the creator;
 *   · `content_liked` — liked one of the creator's posts; `comment_liked` — liked a comment under one of them or on
 *     the creator's profile;
 *   · `content_saved` — saved one of the creator's posts; `creator_saved` — saved the creator (reserved: nothing
 *     produces it yet, but the sandbox can simulate it);
 *   · `commented` — wrote a comment on one of the creator's posts or on the creator's profile.
 * Taking a like or a save back produces nothing. New signals can be added within v1: ignore a value you do not know.
 */
export const BUYER_INTEREST_SIGNALS = [
  'profile_viewed',
  'followed',
  'unfollowed',
  'content_liked',
  'comment_liked',
  'content_saved',
  'creator_saved',
  'commented',
] as const;
export type BuyerInterestSignal = (typeof BUYER_INTEREST_SIGNALS)[number];

/**
 * Why a buyer may not be contacted first — `contact.reason` of a buyer-interest summary, and `details.reason` of 409
 * `BUYER_NOT_CONTACTABLE` from `openBuyerConversation` (`buyerContactRefusalOf(error)`). The buyer's own choices are
 * checked first, then the first-contact window (14 days by default).
 */
export const BUYER_CONTACT_REFUSALS = ['NO_RECENT_INTEREST', 'ACTIVITY_SHARING_OFF', 'BLOCKED', 'MUTED', 'PROMOTIONAL_OPT_OUT'] as const;
export type BuyerContactRefusal = (typeof BUYER_CONTACT_REFUSALS)[number];

/**
 * Envelope v1 field names — the same envelope on realtime, the durable feed and webhooks. `cursor` is the feed position
 * of THIS event; a webhook's `webhook-id` equals its `eventId`.
 */
export const EVENT_FIELDS = {
  eventId: 'eventId',
  type: 'type',
  schemaVersion: 'schemaVersion',
  occurredAt: 'occurredAt',
  publishedAt: 'publishedAt',
  applicationId: 'applicationId',
  agencyId: 'agencyId',
  creatorId: 'creatorId',
  conversationId: 'conversationId',
  correlationId: 'correlationId',
  cursor: 'cursor',
  data: 'data',
} as const;

export const EVENT_SCHEMA_VERSION = 1;

/** Default retention of the durable feed: a cursor older than this answers `410 CURSOR_EXPIRED`. The default dedup TTL. */
export const EVENT_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

// ── WEBHOOKS (Standard Webhooks) ─────────────────────────────────────────────────────────────────────

export const WEBHOOK = {
  /** The manifest's name for the scheme (Standard Webhooks, version 1). */
  scheme: 'standard-webhooks-v1',
  headers: {
    id: 'webhook-id',
    timestamp: 'webhook-timestamp',
    signature: 'webhook-signature',
  },
  signatureVersion: 'v1',
  secretPrefix: 'whsec_',
  toleranceSeconds: 300,
} as const;

// ── REALTIME (the Partner API's realtime protocol) ──────────────────────────────────────────────────

/** The WebSocket path on the API host. No query string is ever appended: the server refuses one. */
export const REALTIME_PATH = '/realtime';

export const REALTIME_PROTOCOL_VERSION = 1;

export const CLIENT_FRAME_TYPES = ['hello', 'subscribe', 'unsubscribe', 'ping', 'ack'] as const;
export type ClientFrameType = (typeof CLIENT_FRAME_TYPES)[number];

export const SERVER_FRAME_TYPES = ['welcome', 'subscribed', 'unsubscribed', 'event', 'error', 'pong'] as const;
export type ServerFrameType = (typeof SERVER_FRAME_TYPES)[number];

export type RealtimeFrameType = ClientFrameType | ServerFrameType;

export const FRAME_ID_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;
export const CANONICAL_INSTANT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
export const DEFAULT_MAX_FRAME_BYTES = 65_536;
export const DEFAULT_HANDSHAKE_TIMEOUT_MS = 5_000;
export const DEFAULT_MAX_CHANNELS_PER_FRAME = 32;
export const DEFAULT_MAX_RESUME_CURSORS = 128;
export const DEFAULT_MAX_CONNECTION_LIFETIME_MS = 3_600_000;
/**
 * More unacknowledged reliable frames than this on one channel closes the connection 4429. Informational: the client
 * acknowledges after every handled event, so it never approaches the bound.
 */
export const DEFAULT_MAX_UNACKED_PER_CHANNEL = 1024;
export const SEQ_NONE = 0;
export const SEQ_FIRST = 1;

export const REALTIME_ERROR_CODES = [
  'INVALID_FRAME',
  'SUBSCRIPTION_LIMIT_EXCEEDED',
  'UNSUPPORTED_PROTOCOL_VERSION',
  'UNAUTHENTICATED',
  'INTERNAL_ERROR',
  'SESSION_REVOKED',
  'RESUME_REJECTED',
  'ACK_INVALID',
  // A held channel dropped by the server's access re-check; `RealtimeClient` resyncs it and re-subscribes once.
  'SUBSCRIPTION_REVOKED',
] as const;
export type RealtimeErrorCode = (typeof REALTIME_ERROR_CODES)[number];

/** Why a whole resume was refused. */
export const RESUME_REJECTIONS = ['unknown_token', 'identity_mismatch', 'revoked', 'malformed'] as const;
export type ResumeRejection = (typeof RESUME_REJECTIONS)[number];

/** WebSocket close codes of the realtime protocol. */
export const CLOSE_CODES = {
  CLIENT_CLOSED: 1000,
  SERVER_SHUTDOWN: 1001,
  ABNORMAL: 1006,
  MESSAGE_TOO_BIG: 1009,
  PROTOCOL_VIOLATION: 4400,
  UNAUTHENTICATED: 4401,
  PROTOCOL_VERSION_UNSUPPORTED: 4406,
  HANDSHAKE_TIMEOUT: 4408,
  FRAME_TOO_LARGE: 4413,
  CONNECTION_TOO_SLOW: 4429,
  CONNECTION_LIFETIME_EXCEEDED: 4440,
  INTERNAL_ERROR: 4500,
} as const;

/**
 * Close codes after which reconnecting with the same inputs cannot succeed. 4401 is special-cased by the client (one
 * retry with a FRESH token, because an access token can simply have expired). 4413 is final: this client's frames are
 * tiny, so a 4413 means a bug a retry would only repeat.
 */
export const NON_RETRYABLE_CLOSE_CODES: readonly number[] = [
  CLOSE_CODES.PROTOCOL_VIOLATION,
  CLOSE_CODES.UNAUTHENTICATED,
  CLOSE_CODES.PROTOCOL_VERSION_UNSUPPORTED,
  CLOSE_CODES.FRAME_TOO_LARGE,
];

/** The `hello` fields; `principal: "application"` selects the application principal explicitly. */
export const REALTIME_HELLO_FIELDS = {
  credential: 'credential',
  principal: 'principal',
  resume: 'resume',
} as const;
export const REALTIME_APPLICATION_PRINCIPAL = 'application';

/** The application channel, as the AsyncAPI document names it; the manifest lists it. */
export const APPLICATION_CHANNEL_TEMPLATE = 'partner:application:{applicationId}';

/**
 * The application's realtime channel (`partner:application:<applicationId>`): every event the application may see, for
 * all of its granted creators. `applicationId` is `app.me().application.id` — not the OAuth `client_id`.
 */
export function applicationChannel(applicationId: string): string {
  if (typeof applicationId !== 'string' || applicationId.length === 0 || applicationId.includes(':')) {
    throw new TypeError('applicationId must be a non-empty id without ":"');
  }
  return APPLICATION_CHANNEL_TEMPLATE.replace('{applicationId}', applicationId);
}

// ── THE CONTRACT MANIFEST ────────────────────────────────────────────────────────────────────────────

/**
 * The shape every official SDK ships as `contract-manifest.json` (TypeScript, Python, Go, PHP — identical apart
 * from `sdk`/`version`). Lists are sorted (operations by `operationId`, the rest by value) so the four files diff
 * cleanly. `path` is the OpenAPI template (`{name}`), not this module's `:name` form.
 */
export interface ContractManifest {
  readonly sdk: string;
  readonly version: string;
  readonly operations: readonly {
    readonly operationId: string;
    readonly method: HttpMethod;
    readonly path: string;
    readonly status: ContractStatus;
  }[];
  readonly events: readonly { readonly name: string }[];
  readonly realtime: { readonly channels: readonly string[]; readonly frameTypes: readonly string[] };
  readonly webhooks: { readonly scheme: string };
}

export const CONTRACT_MANIFEST_SDK = 'typescript';

const byCodePoint = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** The manifest of THIS SDK, computed from the tables above — `contract-manifest.json` must equal it. */
export function contractManifest(): ContractManifest {
  const operations = Object.values(OPERATIONS as Record<string, Operation>)
    .map((operation) => ({
      operationId: operation.operationId,
      method: operation.method,
      path: operation.path.replace(/:([A-Za-z]+)/gu, '{$1}'),
      status: operation.status,
    }))
    .sort((a, b) => byCodePoint(a.operationId, b.operationId));
  return {
    sdk: CONTRACT_MANIFEST_SDK,
    version: SDK_VERSION,
    operations,
    events: [...EVENT_TYPES].sort(byCodePoint).map((name) => ({ name })),
    realtime: {
      channels: [APPLICATION_CHANNEL_TEMPLATE],
      frameTypes: [...CLIENT_FRAME_TYPES, ...SERVER_FRAME_TYPES].sort(byCodePoint),
    },
    webhooks: { scheme: WEBHOOK.scheme },
  };
}
