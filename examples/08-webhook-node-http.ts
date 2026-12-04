/**
 * Webhook receiver, framework-agnostic (node:http). `WebhookHandler` verifies the RAW body (every configured secret,
 * so a rotation needs no cut-over), parses the envelope, deduplicates on `eventId` and says which status to answer:
 * 204 handled or duplicate, 401/400 refused, 500 when your handler failed (EVVA then retries — at-least-once, up to
 * 12 attempts within 24 h). One endpoint receives every granted creator's events: route on `event.creatorId`.
 * Keep `onEvent` short — enqueue into your own durable queue — the answer waits for it.
 *
 * DEDUP SURVIVES A RESTART: the `eventId` dedup records live in a FILE (`FileDedupStore`, append-only with
 * fsync, compacted, single-owner lock), so a delivery handled before a restart is answered 204 `duplicate` after it and
 * your handler does not run twice. Share the same store with your `FeedConsumer`/`EventStream` (one event, one id on
 * every transport). For several instances use a shared store of your own (`DedupStore` is two methods: Redis, SQL, …).
 *
 *   EVVA_WEBHOOK_SECRET=whsec_… [EVVA_WEBHOOK_SECRET_PREVIOUS=whsec_…] [EVVA_DEDUP_PATH=./.evva/webhook-dedup.log] \
 *     PORT=8080 node examples/08-webhook-node-http.ts
 */
import { createServer } from 'node:http';
import { FileDedupStore, WebhookHandler } from '@evvahub/partner-sdk';
import { required } from './env.js';

// During secret rotation keep both: deliveries signed with either are accepted.
const secrets = [required('EVVA_WEBHOOK_SECRET'), process.env['EVVA_WEBHOOK_SECRET_PREVIOUS']].filter(
  (secret): secret is string => typeof secret === 'string' && secret.length > 0
);

// Durable: survives a restart. In-memory (`InMemoryDedupStore`) would forget every eventId on restart.
const dedupStore = await FileDedupStore.open(process.env['EVVA_DEDUP_PATH'] ?? './.evva/webhook-dedup.log');

const webhooks = new WebhookHandler({
  secret: secrets,
  dedupStore,
  onEvent: (event) => {
    console.log('webhook', event.type, event.eventId, 'creator', event.creatorId);
  },
});

const server = createServer((req, res) => {
  if (req.method !== 'POST' || req.url !== '/evva/webhooks') {
    res.writeHead(404).end();
    return;
  }
  const chunks: Buffer[] = [];
  let size = 0;
  req.on('data', (chunk: Buffer) => {
    size += chunk.length;
    if (size > 1_000_000) req.destroy(); // bound the body before verifying it
    else chunks.push(chunk);
  });
  req.on('end', () => {
    void webhooks.handle({ headers: req.headers, body: Buffer.concat(chunks) }).then((result) => {
      if (result.dedupError !== undefined) console.warn('dedup record not written for', result.eventId);
      res.writeHead(result.status).end();
    });
  });
});

server.listen(Number(process.env['PORT'] ?? 8080), () => console.log('listening for EVVA webhooks'));

// Graceful stop: finish in-flight deliveries, flush and unlock the dedup file, then exit.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close(() => void dedupStore.close().finally(() => process.exit(0)));
  });
}
