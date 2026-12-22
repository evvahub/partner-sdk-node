# EVVA Partner SDK for TypeScript

Server-side TypeScript SDK for the **EVVA Partner API**: connect your backend, CRM or automation to the creators your
agency manages — receive messages in realtime with durable recovery, reply with text, media and pay-per-view, run the
creator's content, media library, marketplace, orders and AI tools, coordinate with human operators, and verify
webhooks.

- **Documentation:** https://developers.evvahub.com/sdks/typescript
- **API reference:** https://developers.evvahub.com/api-reference

**Server only.** This package holds application credentials (client secrets, private keys). Never bundle it into a
browser or a mobile app.

---

## Installation

```sh
npm install @evvahub/partner-sdk
```

## Requirements

- Node.js 22 or newer (see [Supported runtimes](#supported-runtimes)); **24 LTS is recommended**.
- Zero runtime dependencies · ESM and CommonJS · typed (`.d.ts` for every request and response of the API).
- Realtime uses Node's global `WebSocket`. To see a refused upgrade's `Retry-After`, pass
  `webSocketFactory: wsPackageWebSocketFactory(WebSocket)` with the [`ws`](https://www.npmjs.com/package/ws) package.

## Supported runtimes

A version is listed only after the full test suite, the build, the package check and the dependency audit passed on
its latest security patch.

| Node.js | Status | Tested on |
|---|---|---|
| 22 | supported (minimum) | 22.23.5 |
| 24 LTS | **supported, recommended** | 24.23.0 |
| 26 | supported | 26.14.0 |

Node.js 22 note: its global `WebSocket` reports a refused upgrade with `error` and no `close`; the client settles such an
attempt itself and reconnects.

---

## Quickstart

You need the application's `client_id` and `client_secret` (shown once in the Partner Hub, Integrations → Credentials)
and the API base URL, e.g. `https://api.<domain>`. Keep them in environment variables or a secret manager, never in
code.

### With curl

```sh
export EVVA_BASE_URL=https://api.<domain> EVVA_CLIENT_ID=… EVVA_CLIENT_SECRET=…

# A token (opaque, ~15 min). There is no refresh token: ask again with the same credentials.
TOKEN=$(curl -sS -u "$EVVA_CLIENT_ID:$EVVA_CLIENT_SECRET" \
  -d grant_type=client_credentials "$EVVA_BASE_URL/partner/v1/oauth/token" | jq -r .access_token)

# Who am I, and which creators am I assigned to?
curl -sS -H "Authorization: Bearer $TOKEN" "$EVVA_BASE_URL/partner/v1/app/me"
curl -sS -H "Authorization: Bearer $TOKEN" "$EVVA_BASE_URL/partner/v1/accounts"

# Reply in a conversation (idempotent: repeat the same key and nothing is sent twice). An application DECLARES the
# authorship: AI_AUTOMATED, or HUMAN_AUTHORED + "operatorRef" when a live operator of your CRM wrote it.
curl -sS -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"body":"Hello!","authorship":"AI_AUTOMATED"}' \
  "$EVVA_BASE_URL/partner/v1/accounts/<creatorId>/conversations/<conversationId>/messages"
```

### With the SDK

```ts
import { EvvaPartnerClient, FileCheckpointStore, FileDedupStore, isEventType } from '@evvahub/partner-sdk';

const evva = new EvvaPartnerClient({
  baseUrl: process.env.EVVA_BASE_URL!,
  credentials: { method: 'client_secret_basic', clientId: process.env.EVVA_CLIENT_ID!, clientSecret: process.env.EVVA_CLIENT_SECRET! },
});

const me = await evva.app.me();

const stream = evva.eventStream({
  consumerId: 'my-bot',
  applicationId: me.application.id, // the application's public id — never the OAuth client_id
  checkpointStore: await FileCheckpointStore.open('./.evva/checkpoints'),
  dedupStore: await FileDedupStore.open('./.evva/dedup.log'),
  handler: async (event) => {
    if (!isEventType(event, 'message.received')) return;
    await evva.messages.sendText(event.creatorId!, event.data.conversationId, 'Thanks — we will get back to you!', {
      idempotencyKey: `reply-to-${event.data.messageId}`,
    });
  },
});
evva.shutdownOnSignals(); // graceful stop on SIGINT/SIGTERM — see "Delivery guarantees and shutdown"
await stream.start();
```

---

## What the SDK does for you

| Concern | Behaviour |
|---|---|
| Tokens | OAuth 2.0 `client_credentials`; cached; renewed before expiry; concurrent callers share one request; one re-auth on `401`; never parsed, never logged |
| Client auth | `client_secret_basic` (default), `client_secret_post`, `private_key_jwt` (RS256 / ES256, signed with `node:crypto`) |
| Transport | `User-Agent: evva-partner-sdk-ts/<version>`, `X-Request-Id` per call, timeouts, no redirects |
| Errors | `{code, error, details?, requestId}` → `ValidationError`, `AuthError`, `PermissionError`, `NotFoundError`, `ConflictError`, `IdempotencyConflictError`, `CursorExpiredError`, `RateLimitedError` (`retryAfterMs`, `level`), `ServerError`, `NetworkError`; `202 APPROVAL_REQUIRED` → `ApprovalRequiredError`; `buyerContactRefusalOf(error)` reads a refused first contact |
| Retries | Only when a repeat cannot duplicate an effect: GET/HEAD, and mutations whose route takes an `Idempotency-Key` (generated per logical call unless you pass one). A route without one is attempted once. `Retry-After` honoured; otherwise exponential backoff with full jitter |
| Types | every request body, query, path parameter and answer of every operation (`Schemas`, `RequestBody<'id'>`, `ResponseBody<'id'>`); `evva.call('<operationId>', …)` reaches any operation |
| Media | `media.upload()` — create session → stream the bytes to the signed URL (never with the API token) → finalize; large files go up in parts automatically |
| Events | durable feed consumer with checkpoints after the handler, dedup, `410 CURSOR_EXPIRED` resync hook, graceful stop; realtime client with ack after the handler, heartbeat, reconnect, resume by feed cursor, fallback to the feed |
| Polling | typed status waiters for media processing, AI jobs and scheduled posts — backoff + full jitter, `Retry-After` honoured |
| Webhooks | Standard Webhooks verification, secret rotation, 5-minute tolerance, constant-time compare; `WebhookHandler` deduplicates on `eventId` |

## The whole API

Every operation the Partner API opens to applications has a typed method, and `evva.call(operationId, …)` reaches any
of them generically with the same retries, errors and approvals:

| Resource | Operations |
|---|---|
| `app`, `accounts` | who am I, capabilities (per creator), assigned creators |
| `conversations` | inbox, buyer context (`buyerRef`), read, unread, pinned, triage marks, snooze, nickname, mute, presence, spend overlay, archive, pin a message, shared media and links, block state / block / unblock |
| `messages`, `paidMessages`, `bulk`, `templates` | history (back / forward / window / search), send text/media/reply/view-once, status, edit, retract, react, report; PPV quote + send; bulk ≤ 100; saved replies |
| `leases` | conversation lease, renewal, sends and edits under the lease, handoff |
| `subscribers`, `fans` | active subscribers, fan lists and their members; the fan directory, top fans, presence, nicknames, mutes, private notes, account-level block, open a thread with a fan |
| `buyerInterest` | buyers who showed interest in the creator (profile views, follows, likes, saves, comments) — list, iterate, one buyer's days; open a first conversation with an interested buyer |
| `massMessages`, `automations` | mass messages (draft, update, queue, cancel, opens, insights); message automations, ice-breaker |
| `media` (+ `albums`, `tags`, `providerAssets`) | library, upload (one part or multipart), asset lifecycle, statuses, usage, asking price, maturity, tags, albums, byte grants + download, GIF/sticker providers |
| `content`, `profile`, `storefront`, `subscriptionPlan` | posts, attachments, schedule, comments; profile; storefront and its link; plan versions |
| `analytics`, `links` | insights, sales summary, economics terms (`read:revenue`), subscriber count, account health, earnings goal; marketing links |
| `marketplace` (`listings`, `matches`, `requests`, `negotiations`, `deals`) | listings and their terms/offer/samples/cover/state, matches, requests sent to the creator, negotiations and their offers, deals, seller delivery, the workspace and its counts |
| `orders` | seller orders, refund requests, claims and responses, delivery, acknowledgement, order chat and its counterparts |
| `ai` (`studio`, `workflows`, `copilot`, `fanReplies`, `automations`) | studio images, workflows and runs, copilot turns and proposals, voice, fan-reply suggestions and sends, AI automations and runs, identity |
| `events` | durable feed, consumer-group checkpoints |
| `sandbox` | a synthetic fan's message, PPV unlock, tip, subscription, order or interest — SANDBOX applications and sandbox creators only, no money moves |

**Fans are named by your `buyerRef`.** Every operation that names a fan — subscriber rows, the fan directory, notes,
nicknames, mutes, presence, list membership, order counterparts — uses the application's own pairwise `buyerRef`
(the same value conversations and orders carry). Pass it where a method asks for `buyerRef`; another application's
reference, or a reference that does not resolve for yours, answers 404. Spend figures need `read:subscribers:spend`.

**Conditional operations** (`Operation.conditional` — prices and other financial commitments, `money:*`, `delete:*`,
blocks, reports, fulfilment, paid AI) may answer `202 APPROVAL_REQUIRED`: see Approvals under [Sending](#sending).

## Buyer interest and first contact

With `read:buyer_interest` (never part of a default consent — the creator grants it explicitly) your application sees
which buyers showed interest in a creator: a signed-in buyer opening the profile (`profile_viewed`), following or
unfollowing, liking a post or a comment under it (`content_liked`, `comment_liked`), saving a post (`content_saved`) or
commenting (`commented`) — `BUYER_INTEREST_SIGNALS`. Each act arrives as a `buyer.interest` event, and the summaries can
be read at any time. A buyer is named only by your `buyerRef`; a buyer who turned off sharing their activity with
creators is never listed.

```ts
// The last 7 days (or `since`: an instant or YYYY-MM-DD, at most 30 days back), newest interest first.
for await (const buyer of evva.buyerInterest.iterate(creatorId, { since: '2026-12-15', signal: 'content_liked' })) {
  if (buyer.conversationId === null && buyer.contact.eligible) candidates.push(buyer.buyerRef);
}
const { interest, days } = await evva.buyerInterest.get(creatorId, buyerRef); // a count per UTC day and signal

try {
  const { conversationId } = await evva.buyerInterest.openConversation(creatorId, buyerRef);
  await evva.messages.sendText(creatorId, conversationId, 'Thanks for the follow!');   // every send rule applies
} catch (error) {
  const refusal = buyerContactRefusalOf(error);                                    // 409: e.g. PROMOTIONAL_OPT_OUT
  if (refusal !== null) skip(buyerRef, refusal);
  else if (error instanceof RateLimitedError && error.code === ERROR_CODES.coldContactLimitReached) later(error.retryAfterMs);
  else throw error;
}
```

- `contact` on every summary tells you beforehand whether a first conversation would be accepted, and if not why
  (`BUYER_CONTACT_REFUSALS`: `NO_RECENT_INTEREST`, `ACTIVITY_SHARING_OFF`, `BLOCKED`, `MUTED`, `PROMOTIONAL_OPT_OUT`).
  `openConversation` refuses the same way with 409 `BUYER_NOT_CONTACTABLE` (a `ConflictError`;
  `buyerContactRefusalOf(error)` gives the reason). It is accepted within the first-contact window (14 days by
  default), sends nothing, and returns an existing conversation (`opened: false`) without using a limit.
- New conversations count against two daily limits (per creator across every agency, per agency across its
  applications), refilled gradually: 429 `COLD_CONTACT_LIMIT_REACHED` (a `RateLimitedError` with `retryAfterMs`). The
  route takes no `Idempotency-Key` (repeating it returns the same conversation), so the SDK attempts it once.
- Every instant is rounded down to the start of its UTC hour (the event's `occurredAt` / `publishedAt` too). At most 20
  `buyer.interest` events per buyer, creator and day reach you; the summaries count every occurrence.
- In the sandbox, `evva.sandbox.simulateInterest(creatorId, { signal: 'content_liked', contentId })` records the same
  event with `data.sandbox: true` (`creator_saved`, reserved in production, can be simulated too).

## Authentication

```ts
// Client secret (Basic) — the default
{ method: 'client_secret_basic', clientId, clientSecret }

// Client secret in the form body
{ method: 'client_secret_post', clientId, clientSecret }

// private_key_jwt — recommended for production: no shared secret ever leaves your infrastructure
{ method: 'private_key_jwt', clientId, privateKey: pem, keyId: 'key-2026-12', algorithm: 'ES256' }
```

Generate a key pair and register the **public** key in the Partner Hub (keep the private key in your secret manager):

```sh
openssl ecparam -name prime256v1 -genkey -noout | openssl pkcs8 -topk8 -nocrypt -out evva-app.pem   # ES256
openssl pkey -in evva-app.pem -pubout -out evva-app.pub.pem
# RS256: openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out evva-app.pem
```

Each token request signs a fresh assertion (`iss = sub = client_id`, `aud` = the token endpoint URL, lifetime ≤ 5 min,
random one-time `jti`, header `kid`). To rotate, register the new public key, switch `keyId` and `privateKey`, then
remove the old key.

## Sending

```ts
await evva.messages.sendText(creatorId, conversationId, 'Hi!');                         // text
await evva.messages.sendMedia(creatorId, conversationId, { attachments: [{ mediaAssetId }] });
await evva.paidMessages.send(creatorId, conversationId, {                               // PPV
  price: { minor: 999, currency: 'USD' },  // whole cents; sent as the decimal string "999"
  attachments: [{ mediaAssetId: locked }, { mediaAssetId: teaser, freeSample: true }],
});
const { asset } = await evva.media.upload(creatorId, { source: { path: './clip.mp4' }, mimeType: 'video/mp4' });
```

- **Authorship.** An external CRM may have a live operator typing, so every message an application sends — direct and
  paid messages, mass messages, order-chat messages, AI fan replies, and the message automations and ice-breaker that
  send later — DECLARES how it was written: `AI_AUTOMATED` (the default; needs the creator's `write:messages:automated`), or — when a live
  operator wrote it — `HUMAN_AUTHORED` (or `AI_DRAFTED_HUMAN_SENT` for an AI draft the operator sent) with
  `operatorRef`, the operator's opaque id in your CRM (1..64 printable characters; needs `write:messages:operator`).
  The SDK refuses an operator authorship without `operatorRef`, and an `operatorRef` on an automated message, before
  any request; the server refuses a declaration the creator's consent does not cover (`403 AUTHORSHIP_NOT_PERMITTED`).
  The buyer sees an ordinary creator message either way.
- **Idempotency.** Pass your own `idempotencyKey` (e.g. derived from the message you answer) so a retry from a
  restarted process is also deduplicated. Same key + different request → `IdempotencyConflictError`.
- **Conditional send.** `expectedLastMessageId` makes a send conditional: it is refused (`409 CONVERSATION_ADVANCED`)
  if the conversation moved on.
- **Approvals.** A conditional operation that no automatic limit of the agency covers answers `202 APPROVAL_REQUIRED`:
  NOTHING was done, and the SDK throws `ApprovalRequiredError` (`approvalId`, `approvalStatus`, `approvalReason`
  `NO_POLICY | POLICY_REQUIRES_APPROVAL | LIMIT_EXCEEDED`, `expiresAt` — 24 hours). Watch for the `approval.decided`
  event, then send the SAME payload again with `{ approvalId }` (header `Partner-Approval-Id`); a consumed, expired,
  declined or mismatching approval is refused (403 / 409 `APPROVAL_MISMATCH` and friends, never retried). Never treat
  the 202 as success. Which calls can ask: `OPERATIONS[…].approvalScope` is `operation` (every call — blocks, deletes,
  prices, paid AI, …) or `fields` (only a call that sets one of `approvalFields`, e.g. a price, `viewOnce` /
  `expiresAt`, or a tip amount). Conditional operations take an `Idempotency-Key` — required on most; the SDK always
  sends one (`400 IDEMPOTENCY_KEY_REQUIRED` only if you opt out with `idempotencyKey: false`).
- **Rate limits.** A temporary excess answers `429` with `Retry-After` (waited out up to `maxRetryAfterMs`, then
  `RateLimitedError`); for the direct-message send limits `error.level` names which one refused — `conversation`,
  `sender`, `creator`, `application`, `agency` or `platform`. Nothing is ever suspended: wait and send again.

## Conversation leases — the fencing token is mandatory

`evva.leases.withLease(creatorId, conversationId, async (lease) => …)` holds ONE conversation while you reply — TTL 60 s
by default (15–300 s), renewed automatically at a third of its life, released when your function ends, throws or your
`signal` aborts. Hold as many leases at once as you serve conversations; there is no creator- or agency-wide lock.

**Under an active lease every write into the conversation must carry the CURRENT fencing token** — sends, paid sends, AI
fan replies, edits and retracts; there is no token-less write, not even by the holder (without it: `409 LEASE_HELD`).
Write through the lease:

```ts
await evva.leases.withLease(creatorId, conversationId, async (lease) => {
  await lease.sendText('Happy to help!', { expectedLastMessageId: last.id });   // current token attached
  await lease.edit(messageId, { body: 'Happy to help :)', expectedRevision: 0 });  // edits too (token in the body)
  await lease.retract(otherMessageId);                                             // retracts too (token in the query)
});
```

`lease.send` / `lease.sendText` / `lease.sendPaid` / `lease.sendAiFanReply` / `lease.edit` / `lease.retract` attach the
current (renewed) token, refuse to send once the lease is lost or released (`LeaseLostError`, nothing goes out), and
treat `STALE_FENCING_TOKEN` / `LEASE_HELD` on a write as the end of the lease (it is lost; nothing is released).
`AUTOMATION_PAUSED` on a write is temporary: `AutomationPausedError` is raised and the lease is kept — write again after
`retryAfterMs` under the same lease. A bulk item into a conversation you lease carries the
token in its own `fencingToken` (`{ ..., fencingToken: lease.fencingToken }`).
After a person intervenes (a staff takeover or a person's reply), applications are held: the lease is lost
(`lease.signal` aborts with `LeaseLostError`), and edits are refused while a person holds the conversation. Route your
`lease.lost` events through `evva.leases.observe(event)`.

Typed refusals, never retried in a loop: `LeaseHeldError` (`retryAfterMs`), `StaleFencingTokenError`,
`ConversationAdvancedError`, `AutomationPausedError` (a person replied: automation pauses, 5 minutes by default, 1–60
minutes as the agency configures it; `retryAfterMs`). `evva.leases.get()` reads the lease, the pause and a pending
handoff; `evva.leases.handoff(creatorId, conversationId, { reason: 'buyer_requested_human', fencingToken })` passes the
conversation to a person (`reason` is a machine code; free text is refused).

## Media uploads

`media.upload(creatorId, { source, mimeType })` takes bytes, a `Blob`, a file path, an async iterable or a
`ReadableStream`. Re-readable sources are hashed and sized by the SDK; a one-shot stream must declare `sizeBytes` and
`sha256` up front (the API signs the upload against them).

Large files go up **in parts automatically**: the SDK declares that it can drive a multipart upload, and at or above the
API's size threshold the session answers a multipart layout. The parts are signed in batches (`signUploadParts`), each
part is held in memory one at a time and PUT to storage (retried on transient failures, even from a one-shot stream),
and the session is finalized; any failure aborts the session (`abortUploadSession`) before the error is raised. Pass
`resumable: false` to always ask for a one-part upload.

## Receiving events

Envelope v1 (the same on realtime, the feed and webhooks): `{eventId, type, schemaVersion, occurredAt, publishedAt,
applicationId, agencyId, creatorId, conversationId, correlationId, cursor, data}`.

- **Identity.** `eventId` is THE deduplication key: opaque, stable for your application on the feed, realtime and
  webhooks, across retries and replays. Never parse it. `cursor` is opaque and encrypted — store it, never compare it.
- **Order.** The durable feed delivers a creator's events in one deterministic order, the same on every read, replay
  and takeover; realtime keeps that order within a connection. Webhooks may arrive out of order. There is no global
  sequence number, and `occurredAt` is informational — never order by the timestamp alone: when order matters, read
  the feed.

`data` is minimal — read bodies over REST. Every creator event's
`data.buyerRef` is your application's pairwise buyer pseudonym, the same value as the REST `buyerRef` /
`senderBuyerRef`. `subscriber.*`, `buyer.interest` and a fan's `comment.*` name the buyer even without a conversation;
other events name a buyer only through the creator's conversation with them (`null` otherwise). A message's status keeps the REST words everywhere: `receipt` `sent | delivered | read` and
`paid.purchased` (`messageStatusWord()` folds them into one).

| You want | Use |
|---|---|
| Low latency **and** no loss | `evva.eventStream({...})` — realtime + periodic/triggered feed catch-up, one handler, shared dedup |
| Batch / cron / replay | `evva.feedConsumer({...}).drain()` |
| Long-running feed only | `evva.feedConsumer({...}).start()` |
| Raw realtime | `evva.realtime({ channels, handler })` |

Realtime acknowledgements are sent only after the handler finished. On reconnect the client resumes with the feed
cursor of the last handled event, so the server replays what was missed without a feed catch-up; if realtime cannot
vouch for what was missed (`RESUME_REJECTED`, a gap in the connection's `seq`, a refused resume), the stream catches up from the feed at
your last checkpoint. A refused WebSocket upgrade (`503`, capacity) is retried with backoff and jitter — never an auth
failure, never terminal. A checkpoint older than the feed retention (7 days) answers `410 CURSOR_EXPIRED`: resync from
REST in `onCursorExpired` and return where to continue. Financial events (`ppv.*`, tips, orders, …) are delivered only
to applications whose creator consent covers `read:revenue`.

### Stores

| Store | Durable | Use for |
|---|---|---|
| `InMemoryCheckpointStore`, `InMemoryDedupStore` | **No** — lost on restart | tests, demos |
| `FileCheckpointStore.open(dir)`, `FileDedupStore.open(path)` | Yes, single host (fsync + atomic rename, exclusive lock) | one instance with a persistent disk |
| your own (`CheckpointStore`, `DedupStore` interfaces) | as durable as your database | several instances, everything else |

## Delivery guarantees and shutdown

Every transport — the durable feed, realtime and webhooks — is **at-least-once**. The SDK records an event as done
(feed checkpoint, realtime acknowledgement, the `eventId` in the dedup store) only **after your handler returned**.
That ordering is what makes sure nothing is lost, and it means:

- **A hard kill re-delivers.** If the process dies (SIGKILL, out of memory, power loss) after your handler did its work
  but before the mark was written, the same event arrives again after the restart. Make your handlers idempotent —
  derive `Idempotency-Key`s from `eventId` or the message id, and upsert rather than insert.
- **Shut down gracefully.** `evva.shutdownOnSignals({ timeoutMs })` (or `await evva.close()` in your own handler): the
  in-flight handler finishes and its checkpoint / acknowledgement / dedup mark is written, nothing new starts, the
  socket closes `1000`, and file stores are flushed. Keep `timeoutMs` below your orchestrator's grace period
  (Kubernetes default 30 s). A webhook receiver should stop accepting requests, let in-flight deliveries finish, then
  close its `FileDedupStore` (see `examples/08-webhook-node-http.ts`).
- **Use a durable dedup store.** With the in-memory stores a restart forgets every `eventId`, and only your own
  idempotency stops duplicate side effects. Share ONE durable `DedupStore` between your webhook handler and your feed
  consumer: `webhook-id` = `eventId` on every transport, so an event is handled once whichever transport brings it.

## Polling (fallback only)

The durable feed, realtime and webhooks are the PREFERRED signal; poll only a status that has no event:

```ts
const { state } = await evva.media.waitUntilProcessed(creatorId, mediaAssetId);        // ready | failed | unavailable
const image = await evva.ai.studio.waitForImage(creatorId, generationRef);              // SUCCEEDED | FAILED | CANCELLED | REFUSED
const run = await evva.ai.workflows.waitForRun(creatorId, runRef);
const automationRun = await evva.ai.automations.waitForRun(creatorId, runRef);
const suggestion = await evva.ai.fanReplies.waitForSuggestion(creatorId, suggestionRef); // READY | FAILED
const post = await evva.content.waitUntilPublished(creatorId, contentId);               // a scheduled post left DRAFT
// anything else: waitFor((signal) => read(signal), { until: (value) => done(value), signal })
```

Full-jitter exponential backoff (1 s · 2^(n−1), ceiling 30 s, floor 500 ms — never a tight loop), a total ceiling
(`maxWaitMs`, 10 min → `PollTimeoutError` with the last value), a 429/503 waits at least its `Retry-After` and asks
again, cancellable with `signal`.

## Webhooks

```ts
import { FileDedupStore, WebhookHandler } from '@evvahub/partner-sdk';

// Durable: the eventId records survive a restart (a delivery handled before it is a 204 duplicate after it).
const dedupStore = await FileDedupStore.open('./.evva/dedup.log');

const webhooks = new WebhookHandler({
  secret: [process.env.EVVA_WEBHOOK_SECRET!, process.env.EVVA_WEBHOOK_SECRET_PREVIOUS!].filter(Boolean), // rotation
  dedupStore,
  onEvent: async (event) => queue.push(event), // keep it short; the answer waits for it
});

// Use the RAW body (express.raw / a Buffer), never re-serialised JSON.
const result = await webhooks.handle({ headers: req.headers, body: rawBody });
res.status(result.status).end(); // 204 handled/duplicate · 401 signature · 400 payload · 500 retry me
```

`verifyWebhook` / `constructWebhookEvent` remain for your own pipeline. Delivery semantics:

- **Signatures.** Standard Webhooks: `webhook-signature: v1,<base64 HMAC-SHA256(secret, "<webhook-id>.<webhook-timestamp>.<body>")>`,
  secret `whsec_<base64>`, 5-minute timestamp tolerance. During a rotation's overlap EVVA signs with the active AND the
  retired secret (newest first): configure both and either verifies; drop the old one when the overlap ends.
- **`eventId` is the dedup key.** `webhook-id` = the envelope's `eventId`, stable across retries and manual replays
  and equal to the id the durable feed and realtime carry; a body whose `eventId` differs is refused
  (`invalid_payload`). `WebhookHandler` records an event in the `DedupStore` after `onEvent` succeeded, answers a
  repeat `204`, and runs two simultaneous deliveries of one event one after the other.
- **At-least-once, with retries.** A delivery not answered 2xx is retried up to 12 times within 24 hours with
  exponential backoff and full jitter, a `Retry-After` on your 429/503 honoured within safe bounds; then it is
  dead-lettered and can be replayed from the Partner Hub. 429, 5xx, timeouts and connection failures are retried; any
  other status is permanent. So a failing `onEvent` answers `500`, a duplicate `204`.
- **One endpoint, every creator.** An endpoint receives the events of all creators the application is granted, each
  naming its `creatorId`.
- **Order is not guaranteed.** Deliveries are concurrent and a retry can arrive after a later event. Deduplicate by
  `eventId`; when strict order matters, treat the webhook as a signal and read the durable feed, which has one
  deterministic order.
- **Endpoints are managed in the Partner Hub.** Applications receive; webhook endpoints are created, rotated and
  replayed in the Partner Hub. The retired legacy webhook registration answers `410 WEBHOOKS_MOVED` →
  `WebhooksMovedError`.

## Production notes

- **Secrets.** Load `client_secret` / the private key from a secret manager or a file mounted read-only; never from
  source control or container images. Prefer `private_key_jwt`. Rotate with overlap (two keys/secrets valid at once).
  The SDK never logs secrets, assertions or tokens, and `console.log(client)` prints no credentials; keep your own logs
  equally clean (`redactValue` is exported).
- **Several instances.** One running consumer per `consumerId`, or server-side consumer groups:
  `events.getCheckpoint(consumer, {partitions})` leases partitions with a fencing token and `events.commitCheckpoint`
  commits under it (409 `LEASE_HELD` / `STALE_FENCING_TOKEN` when another member took over). File stores lock their
  files and refuse a second opener.
- **Clock skew.** Client assertions carry `iat`/`exp`; run NTP. If the server's clock is behind yours,
  `clockSkewSeconds` back-dates `iat` (lifetime stays ≤ 5 min). Webhook timestamps are checked with a 5-minute
  tolerance both ways.
- **Network.** Outbound HTTPS to the API host and WSS to `wss://api.<domain>/realtime` (no query string, no cookies,
  no `Origin` header — the server refuses all three). Allow long-lived WebSocket connections; the server closes each
  after 1 h and the SDK rotates 60 s before that, resuming without loss.
- **Rate limits.** Size your concurrency to your quota (`app.capabilities()`); a `429` is waited out up to
  `maxRetryAfterMs` (default 60 s), then raised as `RateLimitedError`.
- **Timeouts.** Defaults: 30 s per HTTP attempt, 4 attempts, 10 min per upload PUT, 10 s realtime handshake, 25 s
  heartbeat. All are configurable.

## Contract

`contract.OPERATIONS` lists every call with its OpenAPI `operationId`, its `status` for applications (`SERVED`), the
application `scopes`, the `idempotency` policy of its route and its approval markers (`conditional`, `approvalScope`,
`approvalFields`) — exactly the public API reference, from which the request and response types are generated.
`contract-manifest.json` lists the same operations, the event types, the realtime frame types and the webhook scheme;
every official EVVA Partner SDK ships an identical manifest. Token endpoint refusals raise `AuthError` with `code` one of
`OAUTH_TOKEN_ERRORS` (`invalid_client`, `invalid_scope`, … ; `temporarily_unavailable` is a 503 to retry later).

Scopes: `APPLICATION_SCOPES` lists the vocabulary. `read:revenue` (money figures) is separate from `read:analytics`;
every `money:*`, `delete:*`, `write:orders:fulfilment` and `read:buyer_interest` is off by default and needs the
creator's explicit grant.
Creators are keyed by `creatorId` — the handle is display-only and read-only for applications.

## Examples

`examples/` (credentials from environment variables only):

| File | Shows |
|---|---|
| `01-connect.ts` | token, `app.me`, capabilities, assigned creators |
| `02-receive-messages.ts` | realtime + feed fallback with durable file stores, graceful shutdown |
| `03-send-text.ts` | idempotent, conditional text reply; operator authorship; 429 `level` |
| `04-send-media.ts` | streamed upload, then send |
| `05-send-ppv.ts` | pay-per-view message, `202 APPROVAL_REQUIRED` and the approved re-send, its status words |
| `06-lease-reply-handoff.ts` | lease → reply under the lease (current fencing token) → release, or hand off to a person |
| `07-replay-from-checkpoint.ts` | catch up since the last run; resync on `CURSOR_EXPIRED` |
| `08-webhook-node-http.ts` | webhook verification with `node:http`, a durable dedup store that survives a restart, graceful stop |
| `09-webhook-express.ts` | webhook verification with Express, the same durable dedup store |

`scripts/smoke.mjs` is a read-only smoke test for a clean project (token, discovery, accounts, events, realtime);
sending is opt-in and refused outside `SANDBOX`.

## Development

```sh
npm ci
npm run typecheck   # src, tests and examples
npm test            # vitest: local mock HTTP + mock realtime servers; no network
npm run build       # dist/esm + dist/cjs + .d.ts
npm run pack:check  # npm pack → install into a clean project → import + require + smoke --offline
```

## Security

Report vulnerabilities privately — see [SECURITY.md](SECURITY.md).

## License

[Apache-2.0](LICENSE) — see also [NOTICE](NOTICE).
