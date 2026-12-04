/**
 * Replay from a checkpoint: process everything that happened since the last run, then exit. Run it from cron,
 * a queue worker, or after an outage. If the checkpoint is older than the feed retention, resync from REST
 * (the conversations active since a point in time, most recent first) and continue.
 *
 *   EVVA_STATE_DIR=./state node examples/07-replay-from-checkpoint.ts
 */
import { join } from 'node:path';
import { FileCheckpointStore, FileDedupStore } from '@evvahub/partner-sdk';
import { clientFromEnv } from './env.js';

const evva = clientFromEnv();
const stateDir = process.env['EVVA_STATE_DIR'] ?? './state';
const checkpointStore = await FileCheckpointStore.open(join(stateDir, 'checkpoints'));
const dedupStore = await FileDedupStore.open(join(stateDir, 'dedup.log'));

const consumer = evva.feedConsumer({
  consumerId: 'nightly-sync',
  checkpointStore,
  dedupStore,
  onCursorExpired: async () => {
    const since = Date.now() - 7 * 24 * 60 * 60 * 1000;
    for (const creator of (await evva.accounts.list()).items) {
      // The inbox, most recent activity first: stop at the first conversation quiet since before `since`.
      for await (const conversation of evva.conversations.iterate(creator.creatorId, { sort: 'recent', take: 200 })) {
        const lastMessageAt = 'lastMessageAt' in conversation ? conversation.lastMessageAt : null;
        if (lastMessageAt !== null && Date.parse(lastMessageAt) < since) break;
        console.log('resync conversation', creator.creatorId, conversation.id);
      }
    }
    return null; // continue from the oldest retained event; dedup absorbs the overlap
  },
  handler: async (event) => {
    console.log(event.type, event.eventId);
  },
});

try {
  const handled = await consumer.drain();
  console.log(`replayed ${handled} event(s); checkpoint now ${consumer.cursor ?? '(none)'}`);
} finally {
  await checkpointStore.close();
  await dedupStore.close();
}
