# Changelog

All notable changes to the EVVA Partner SDK for TypeScript (`@evvahub/partner-sdk`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Until 1.0.0, a breaking change raises the MINOR version.

## [Unreleased]

## [0.2.1] - 2026-12-28

Listings whose images wait for review. Built from OpenAPI 1.6.0 and AsyncAPI 1.6.0 of the EVVA Partner API `v1`. Additive: nothing was removed
or changed, and 0.2.0 keeps working.

### Added

- `Schemas['MarketplaceListingMediaReview']` and `Schemas['MarketplaceListingReviewedImage']`, and four optional fields of
  `Schemas['MarketplaceListing']`: `hiddenFromBuyers`, `unavailable`, `pendingReview` and `mediaReview`.
  They say which images buyers do not see yet, which were not approved and why, and whether buyers see the listing at all.

The API now refuses some calls it used to accept. They reach you like any 409, with the code in the error:

- `MEDIA_IN_REVIEW`: a file that waits for review, now also in a message, a welcome message, an automation and an edit of a mass message.
  Send it again once it is approved.
- `UNDER_REVIEW`, `CONTENT_DELETE_HELD` and `MEDIA_DELETE_HELD`: a post, a listing or a file that can't be changed right now. Do not retry
  automatically.

See [what changed](https://developers.evvahub.com/changelog).

## [0.2.0] - 2026-12-22

Buyer interest and first contact. Additive: no existing method or type was removed or changed incompatibly. It targets
the EVVA Partner API `v1` as of OpenAPI 1.5.0 and AsyncAPI 1.6.0.

### Added

- **Buyer interest.** `evva.buyerInterest` (`BuyerInterestResource`, scope `read:buyer_interest`, which the creator must
  grant explicitly): `list(creatorId, {since, signal, cursor, limit})` — one summary per buyer who showed interest in the
  creator within the window (at most 30 days back, 7 by default), newest first, with a count and last time per signal,
  whether the buyer follows, subscribes or already has a conversation, and `contact` (whether a first conversation
  would be accepted, and if not why); `iterate(creatorId, query)` — every page (a page can be empty while `nextCursor`
  is not `null`); `get(creatorId, buyerRef, {since})` — one buyer's summary and a count per UTC day and signal;
  `openConversation(creatorId, buyerRef)` — open the creator's first conversation with a recently interested buyer
  (`{conversationId, opened, coldContact}`; an existing conversation is returned with `opened: false`). Also reachable
  as `evva.call('listBuyerInterest' | 'getBuyerInterest' | 'openBuyerConversation', …)` and
  `evva.iterate('listBuyerInterest', …)`.
- **The `buyer.interest` event**, typed in `EventDataMap`: `{signal, contentId, buyerRef, sandbox?}`. `signal` is one
  of `BUYER_INTEREST_SIGNALS` (`profile_viewed`, `followed`, `unfollowed`, `content_liked`, `comment_liked`,
  `content_saved`, `creator_saved` — reserved — and `commented`); a signal added later is passed through, not refused.
  Its `occurredAt` and `publishedAt` are rounded down to the start of the UTC hour.
- **Typed refusals of a first contact.** 409 `BUYER_NOT_CONTACTABLE` is a `ConflictError`; `buyerContactRefusalOf(error)`
  returns its reason (`BUYER_CONTACT_REFUSALS`: `NO_RECENT_INTEREST`, `ACTIVITY_SHARING_OFF`, `BLOCKED`, `MUTED`,
  `PROMOTIONAL_OPT_OUT`), or `null`. 429 `COLD_CONTACT_LIMIT_REACHED` is a `RateLimitedError` with that `code` and
  `retryAfterMs`. The open takes no `Idempotency-Key`, so it is attempted once.
- `evva.sandbox.simulateInterest(creatorId, {signal, contentId?, conversationId?})` — a synthetic fan shows interest;
  it records the same `buyer.interest` event with `data.sandbox: true`.
- `ERROR_CODES.buyerNotContactable`, `ERROR_CODES.coldContactLimitReached`, `ERROR_CODES.contentNotFound`; the scope
  `read:buyer_interest` in `APPLICATION_SCOPES`; the types `BuyerInterestSummary`, `BuyerInterestPage`,
  `BuyerInterestDay`, `BuyerInterestDetail`, `BuyerConversationOpened`, `BuyerInterestSignal`, `BuyerContactRefusal`,
  `SandboxInterestInput` (and the existing `SandboxSimulateInput`, `SandboxSimulation`, now exported from the package
  root); the four operations in `contract-manifest.json`.

### Changed

- `data.buyerRef` of `subscriber.started`, `subscriber.renewed`, `subscriber.ended` and of a fan's `comment.created` /
  `comment.deleted` now names the buyer even when the buyer has no conversation with the creator (the API sends it;
  the types already allowed it). Webhook deliveries of comment events keep `contentId`.
- The generated types follow the API: `SandboxSimulation.kind` can be `interest`, `SandboxSimulateInput` accepts
  `signal` and `contentId` (interest only), `IntegrationEventType` and `ApplicationScope` gained `buyer.interest` and
  `read:buyer_interest`. A `switch` over one of them that must be exhaustive needs the new case.

## [0.1.1] - 2026-12-04

Signed builds. No API or behaviour change.

### Added

- Releases are built, tested and published by the release workflow of this repository on GitHub Actions, from the
  version tag, without a long-lived registry token: the npm package carries npm provenance (trusted publishing), and the
  GitHub release holds the package tarball and its CycloneDX SBOM, each with a GitHub build-provenance attestation.
  SECURITY.md shows how to verify them.

## [0.1.0] - 2026-12-04

The first public version of the SDK. It targets the EVVA Partner API `v1`.

### Added

- **The whole application API.** A typed method for every operation the Partner API opens to applications — discovery,
  assigned creators, conversations and messages (history, window, forward paging, search, send, edit, retract,
  reactions, report, pin, archive, unread, triage, snooze, nicknames, mutes, presence, spend, blocks), pay-per-view,
  bulk sends, saved replies, conversation leases and handoff, subscribers, fan lists and their members, the fan
  directory with private notes, mass messages, message automations and the ice-breaker, the media library (uploads,
  lifecycle, statuses, usage, asking price, maturity, albums, tags, byte grants, GIF/sticker providers), content and
  comments, profile, storefront, subscription plan, analytics, marketing links, marketplace (including requests sent
  to the creator, negotiations and deals as the seller), orders and the order chat, AI (studio, workflows, copilot,
  fan-reply suggestions, AI automations), sandbox simulations, and the durable event feed with consumer-group
  checkpoints. `EvvaPartnerClient.call(operationId, …)` reaches any operation.
- **Types for every request and response**, generated from the public Partner API OpenAPI document (`Schemas`,
  `PathParams` / `QueryParams` / `RequestBody` / `ResponseBody<'operationId'>`). Message status keeps the API's words:
  `receipt` (`sent` / `delivered` / `read`) and `paid.purchased`; `messageStatusWord()` folds them into one.
- **Authentication**: OAuth 2.0 client credentials with `client_secret_basic`, `client_secret_post` or `private_key_jwt`
  (RS256 / ES256); token cache, proactive renewal, single-flight, one re-authentication on `401`, RFC 7009 revocation.
- **HTTP behaviour**: typed errors from the `{code, error, details?, requestId}` envelope, `X-Request-Id` per call,
  retries only for safe operations and for mutations whose route takes an `Idempotency-Key`, `Retry-After` honoured,
  exponential backoff with full jitter. `RateLimitedError.level` names the direct-message limit that refused.
- **Approvals**: a conditional operation answered `202 APPROVAL_REQUIRED` raises `ApprovalRequiredError` (`approvalId`,
  `approvalStatus`, `approvalReason`, `expiresAt`); re-send the same call with `approvalId` once a person approved it.
  Every operation names its approval markers (`conditional`, `approvalScope` `operation | fields`, `approvalFields`).
- **Authorship declaration** on every send (direct and paid messages, mass messages, order chat, AI fan replies, message automations and the ice-breaker):
  `AI_AUTOMATED` by default, or `HUMAN_AUTHORED` / `AI_DRAFTED_HUMAN_SENT` with the operator's `operatorRef`, checked
  before the request.
- **Conversation leases**: `withLease` with automatic renewal and fencing; `lease.send`, `lease.sendText`,
  `lease.sendPaid`, `lease.sendAiFanReply`, `lease.edit` and `lease.retract` attach the current fencing token to every
  write under the lease and refuse to send once the lease is lost; bulk items carry their own `fencingToken`.
- **Media uploads** from bytes, Blobs, files and streams; large files go up in parts automatically (multipart), with
  per-part retries and an abort on failure. Grant-based byte downloads.
- **Event identity and order**: `eventId` is the opaque deduplication key, the same on every transport; the envelope
  carries no sequence number; the feed's order is deterministic, webhooks may arrive out of order.
- **Events**: the durable feed consumer with pluggable checkpoint and dedup stores (in-memory and durable file-based),
  `410 CURSOR_EXPIRED` resync, graceful stop; the realtime WebSocket client with acknowledgement after the handler,
  heartbeat, reconnect with full-jitter backoff, resume by feed cursor, retry of a refused upgrade (honouring
  `Retry-After` through `wsPackageWebSocketFactory`), and fallback to the feed; `EventStream` combining both.
- **An iterator for every paged list**: `EvvaPartnerClient.iterate(operationId, input)` walks all 25 lists the spec
  pages — 19 by cursor (`cursor` / `before` / `after` → `nextCursor` / `newer`) and 6 by `skip` / `take` (until
  `total`) — from a table generated from the OpenAPI document (`PAGING`, `pagingOf`); `PageItem<'operationId'>` types
  the items. `conversations.iterate`, `messages.iterateBefore` / `iterateAfter` and `media.iterate` are that walk;
  `subscribers.iterate` and `events.iterate` (which parses each event envelope) page the same parameters.
- **Status waiters** for media processing, AI jobs and scheduled posts, and the generic `waitFor`.
- **Webhooks**: Standard Webhooks verification with secret rotation and `WebhookHandler` with `eventId` deduplication.
- Examples, a smoke script and a package check.

### Changed (before the first release — no version carried the old shape)

- A required query parameter is required in the signature: `query` is mandatory on `call()` for the 13 operations
  whose spec requires one (`fetchMediaAssetBytes` `grant`, `getConversationTriage` `ids`, `getEventCheckpoint`
  `consumer`, `getMediaAssetStatuses` `ids`, `getMessageWindow` `anchor`, `listConversationPresence`
  `conversationIds`, `listConversationSpend` `ids`, `listCreatorOrderCounterparts` `orders`,
  `listMarketplaceNegotiationSummaries` `proposals`, `listMediaAssetUsage` `kind`, `listMessagesAfter` `cursor`,
  `searchConversationMessages` `q`, `searchProviderAssets` `provider`), and so is the `query` argument of
  `media.usage`, `messages.after` and `marketplace.negotiations.summaries`.
- `paidMessages.send` and `lease.sendPaid` answer the server's whole `PaidMessageSendResult` — `messageRef`,
  `authorship` (as recorded), `paid`, `quote` — with `created`, `requestId` and `idempotencyKey` (`PaidSendResult`);
  the paid send answers no `message`.
- List methods take the spec's own parameters and send nothing else: `media.list` / `media.iterate` and
  `conversations.list` / `conversations.iterate` take `QueryParams<…>` and answer the typed page (`ListMediaOptions`
  and `ListConversationsOptions` are gone — `listConversations` has no `updatedSince` or `limit`, its page size is
  `take`); `messages.list` pages backward only (`before`, `limit` → `take`; `ListMessagesOptions.after` is gone);
  `messages.iterateAfter` walks `listMessagesAfter` from a required `after` cursor; `accounts.list()` is the one
  unpaged `listAccounts` answer (`accounts.iterate` and `ListAccountsOptions` are gone — the operation takes no query).

- Per-call extra headers (`CallOptions.headers`) that name a reserved header — `RESERVED_HEADERS`: Authorization,
  Idempotency-Key, Partner-Approval-Id, X-Request-Id, User-Agent, Accept, Content-Type, Content-Length,
  Transfer-Encoding, Host, Connection, in any letter case — raise a `TypeError` before anything is sent; they were
  dropped silently before (four names only).
- Under a lease, only `STALE_FENCING_TOKEN` / `LEASE_HELD` on a write end the hold (lost, later writes refused
  locally, no release). `AUTOMATION_PAUSED` on a write is temporary: `AutomationPausedError` is raised and the hold is
  kept, so the next write goes out with the same token. The lease's acquire, renew and release send no
  `Idempotency-Key` (the route declares none) and are attempted once.

### Fixed

- `media.list` / `media.iterate` sent a `cursor` that `listMediaAssets` does not take, so the second page repeated the
  first (`PAGINATION_LOOP`); they page by `skip` / `take` now. `messages.iterateAfter` sent an `after` that
  `listMessages` does not take and walked backward; it walks `listMessagesAfter` forward now.
- On Node.js 22, a refused WebSocket upgrade (reported with `error` and no `close`) no longer stops the realtime client
  from reconnecting.

[Unreleased]: https://github.com/evvahub/partner-sdk-node/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/evvahub/partner-sdk-node/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/evvahub/partner-sdk-node/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/evvahub/partner-sdk-node/releases/tag/v0.1.0
