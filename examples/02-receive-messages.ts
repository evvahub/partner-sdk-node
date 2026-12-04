/**
 * Receive messages: realtime for latency, the durable feed for completeness, ONE handler.
 *
 * Checkpoint and dedup state live in files here (single host). For several instances, implement
 * CheckpointStore/DedupStore over your database (the API keeps no readable checkpoint for you).
 *
 *   EVVA_STATE_DIR=./state node examples/02-receive-messages.ts
 */
import { join } from 'node:path';
import { FileCheckpointStore, FileDedupStore, isEventType } from '@evvahub/partner-sdk';
import { clientFromEnv } from './env.js';

const evva = clientFromEnv();
const stateDir = process.env['EVVA_STATE_DIR'] ?? './state';
const checkpointStore = await FileCheckpointStore.open(join(stateDir, 'checkpoints'));
const dedupStore = await FileDedupStore.open(join(stateDir, 'dedup.log'));
const me = await evva.app.me();

const stream = evva.eventStream({
  consumerId: 'inbox-bot',
  applicationId: me.application.id,
  checkpointStore,
  dedupStore,
  onResync: (info) => console.warn('realtime could not vouch for missed events; caught up from the feed', info.reason),
  onCursorExpired: async ({ expiredCursor }) => {
    // Offline longer than the feed retention (7 days): resync state from REST, then continue from the oldest event.
    console.warn('checkpoint expired; full resync needed from', expiredCursor);
    return null;
  },
  handler: async (event, { source }) => {
    if (!isEventType(event, 'message.received')) return;
    const { conversationId, messageId } = event.data;
    // Events are content-free: read the message body over REST.
    const page = await evva.messages.list(event.creatorId!, conversationId, { limit: 20 });
    const message = page.messages.find((m) => m.id === messageId);
    console.log(`[${source}] ${event.creatorId}/${conversationId}: ${message?.body ?? '(not visible)'}`);
  },
});

// SIGTERM/SIGINT → finish the in-flight handler, save the checkpoint, close the socket.
evva.shutdownOnSignals({ timeoutMs: 20_000 });
process.once('exit', () => {
  void checkpointStore.close();
  void dedupStore.close();
});
await stream.start();
console.log('listening; realtime state:', stream.realtimeState);
