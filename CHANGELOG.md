# Changelog

All notable changes to the EVVA Partner SDK for TypeScript (`@evvahub/partner-sdk`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Until 1.0.0, a breaking change raises the MINOR version.

## [Unreleased]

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

[Unreleased]: https://github.com/evvahub/partner-sdk-node/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/evvahub/partner-sdk-node/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/evvahub/partner-sdk-node/releases/tag/v0.1.0
