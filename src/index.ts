/**
 * @evvahub/partner-sdk — server-side TypeScript SDK for EVVA Partner Integrations.
 *
 * Server-only: it holds application credentials (client secrets, private keys) and must never be bundled
 * into a browser or a mobile app.
 */
export { EvvaPartnerClient, type EvvaPartnerClientOptions } from './client.js';
export { SDK_VERSION, SDK_USER_AGENT } from './version.js';

// Contract (paths, fields, codes, protocol constants)
export * as contract from './contract.js';
export {
  APPLICATION_SCOPES,
  AUTHORSHIP,
  BUYER_CONTACT_REFUSALS,
  BUYER_INTEREST_SIGNALS,
  DEFAULT_AUTHORSHIP,
  ERROR_CODES,
  EVENT_TYPES,
  OAUTH_TOKEN_ERRORS,
  OPERATIONS,
  OPERATOR_AUTHORSHIPS,
  RATE_LIMIT_LEVELS,
  RESERVED_HEADERS,
  applicationChannel,
  contractManifest,
  operationById,
  pathFor,
  type ApplicationScopeName,
  type ApprovalScope,
  type Authorship,
  type BuyerContactRefusal,
  type BuyerInterestSignal,
  type ContractManifest,
  type ContractStatus,
  type IdempotencyPolicy,
  type OAuthTokenErrorCode,
  type Operation,
  type OperationName,
  type PartnerEventType,
  type RateLimitLevel,
} from './contract.js';

// Typed operations (generated from openapi.yaml): Schemas['DirectMessage'], RequestBody<'createMediaAlbum'>, …
export type {
  CallOptions,
  OperationId,
  OperationInput,
  PathParams,
  QueryParams,
  RequestBody,
  ResponseBody,
  Schemas,
} from './operations.js';

// Auth
export {
  ClientCredentialsTokenProvider,
  StaticTokenProvider,
  type AccessToken,
  type ClientCredentials,
  type ClientCredentialsTokenProviderOptions,
  type GetTokenOptions,
  type TokenProvider,
} from './auth/tokenProvider.js';
export { signClientAssertion, type AssertionAlgorithm, type ClientAssertionClaims, type ClientAssertionInput } from './auth/assertion.js';

// HTTP
export { HttpClient, type ApiResponse, type HttpClientOptions, type QueryValue, type RequestOptions } from './http/httpClient.js';
export {
  PAGING,
  Paginator,
  pagingOf,
  type Page,
  type PageFetcher,
  type PageItem,
  type PagedOperationId,
  type PagingInfo,
} from './pagination.js';

// Errors
export {
  ApprovalRequiredError,
  AuthError,
  AutomationPausedError,
  ConfigurationError,
  ConflictError,
  ConversationAdvancedError,
  CursorExpiredError,
  EvvaApiError,
  EvvaError,
  IdempotencyConflictError,
  LeaseHeldError,
  LeaseLostError,
  NetworkError,
  NotFoundError,
  PermissionError,
  RateLimitedError,
  RealtimeError,
  ServerError,
  StaleFencingTokenError,
  ValidationError,
  WebhookVerificationError,
  WebhooksMovedError,
  buyerContactRefusalOf,
  type WebhookVerificationFailure,
} from './errors.js';

// Redaction & logging
export {
  REDACTED,
  redactHeaders,
  redactString,
  redactUrl,
  redactValue,
  silentLogger,
  type Logger,
} from './redact.js';

// Resources
export { AppResource, AccountsResource } from './resources/app.js';
export {
  ConversationsResource,
  MessagesResource,
  PaidMessagesResource,
  formatMinor,
  type ListMessagesOptions,
} from './resources/conversations.js';
export {
  LeasesResource,
  leaseTtlSeconds,
  type AcquireLeaseOptions,
  type LeaseHandle,
  type WithLeaseOptions,
} from './resources/leases.js';
export {
  MEDIA_TERMINAL_STATES,
  MediaAlbumsResource,
  MediaResource,
  MediaTagsResource,
  kindFromMime,
  type PollOptions,
  type UploadInput,
  type UploadSource,
} from './resources/media.js';
export { FansResource, ProviderAssetsResource, TemplatesResource } from './resources/chat.js';
export {
  BuyerInterestResource,
  type BuyerConversationOpened,
  type BuyerInterestDay,
  type BuyerInterestDetail,
  type BuyerInterestPage,
  type BuyerInterestSummary,
  type GetBuyerInterestQuery,
  type ListBuyerInterestQuery,
} from './resources/buyerInterest.js';
export { AnalyticsResource, LinksResource } from './resources/analytics.js';
export {
  MarketplaceDealsResource,
  MarketplaceListingsResource,
  MarketplaceMatchesResource,
  MarketplaceNegotiationsResource,
  MarketplaceRequestsResource,
  MarketplaceResource,
} from './resources/marketplace.js';
export { OrdersResource } from './resources/orders.js';
export { SandboxResource, type SandboxInterestInput, type SandboxSimulateInput, type SandboxSimulation } from './resources/sandbox.js';
export {
  AI_TERMINAL_STATES,
  AiAutomationsResource,
  AiCopilotResource,
  AiFanRepliesResource,
  AiResource,
  AiStudioResource,
  AiWorkflowsResource,
} from './resources/ai.js';
export {
  AutomationsResource,
  BulkResource,
  MassMessagesResource,
  SubscribersResource,
  bulkItemIdempotencyKey,
  type AutomationTrigger,
  type Subscriber,
} from './resources/campaigns.js';
export {
  ContentResource,
  ProfileResource,
  StorefrontResource,
  SubscriptionPlanResource,
  contentStatusOf,
} from './resources/content.js';
export type * from './types.js';
export { messageStatusWord } from './types.js';

// Events
export {
  InvalidEventError,
  isEventType,
  isKnownEventType,
  parseEventEnvelope,
  type EventData,
  type EventDataMap,
  type CommonEventData,
  type PartnerEvent,
} from './events/envelope.js';
export {
  FileCheckpointStore,
  FileDedupStore,
  InMemoryCheckpointStore,
  InMemoryDedupStore,
  type CheckpointStore,
  type DedupStore,
} from './events/stores.js';
export {
  ConsumerStoppedByHandlerError,
  FeedConsumer,
  type EventContext,
  type EventHandler,
  type FeedConsumerOptions,
  type FeedPage,
  type FeedSource,
  type HandlerErrorDecision,
} from './events/feedConsumer.js';
export { EventsResource, type ListEventsOptions } from './events/eventsResource.js';
export { EventStream, type EventStreamOptions } from './events/eventStream.js';

// Realtime
export {
  RealtimeClient,
  realtimeUrlFromBaseUrl,
  type RealtimeClientOptions,
  type RealtimeEvent,
  type RealtimeHandler,
  type RealtimeState,
  type ResyncInfo,
} from './realtime/realtimeClient.js';
export {
  defaultWebSocketFactory,
  wsPackageWebSocketFactory,
  type WebSocketFactory,
  type WebSocketLike,
  type WsPackageSocket,
} from './realtime/transport.js';
export { buildClientFrame, parseServerFrame, type RealtimeFrame } from './realtime/protocol.js';

// Polling: the fallback for statuses without events
export { POLL_DEFAULTS, PollTimeoutError, pollDelay, waitFor, type WaitForOptions } from './poll.js';

// Webhooks
export {
  constructWebhookEvent,
  decodeWebhookSecret,
  parseVerifiedWebhook,
  signWebhook,
  verifyWebhook,
  type HeaderBag,
  type VerifiedWebhook,
  type VerifyWebhookOptions,
} from './webhooks/verify.js';
export {
  WEBHOOK_RESPONSE_STATUS,
  WebhookHandler,
  type WebhookHandlerOptions,
  type WebhookOutcome,
  type WebhookRequest,
  type WebhookResult,
} from './webhooks/handler.js';
