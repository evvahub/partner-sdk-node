/**
 * Webhook receiver with Express. `express.raw` keeps the body as bytes — verification must see exactly what was
 * signed, so do NOT put `express.json()` in front of this route. `WebhookHandler` verifies, deduplicates on `eventId`
 * and picks the status (see 08-webhook-node-http.ts).
 *
 *   EVVA_WEBHOOK_SECRET=whsec_… PORT=8080 node examples/09-webhook-express.ts
 */
import express from 'express';
import { FileDedupStore, WebhookHandler } from '@evvahub/partner-sdk';
import { required } from './env.js';

const webhooks = new WebhookHandler({
  secret: required('EVVA_WEBHOOK_SECRET'),
  // Durable eventId dedup that survives a restart (see 08-webhook-node-http.ts).
  dedupStore: await FileDedupStore.open(process.env['EVVA_DEDUP_PATH'] ?? './.evva/webhook-dedup.log'),
  onEvent: (event) => console.log('webhook', event.type, event.eventId, 'creator', event.creatorId),
});
const app = express();

app.post('/evva/webhooks', express.raw({ type: 'application/json', limit: '1mb' }), async (req, res) => {
  const result = await webhooks.handle({ headers: req.headers, body: req.body as Buffer });
  res.sendStatus(result.status);
});

app.listen(Number(process.env['PORT'] ?? 8080), () => console.log('listening for EVVA webhooks'));
