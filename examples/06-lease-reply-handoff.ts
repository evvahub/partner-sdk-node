/**
 * Coordination with people and other automations: hold the conversation's lease while replying
 * (60 s, renewed automatically at a third of its life), send through the lease (it attaches the CURRENT fencing token —
 * mandatory under a lease) with the last message you read,
 * and hand off to a person when the bot should not answer. A lost lease (a person took over or replied) aborts
 * `lease.signal`; stop sending at once. Route your `lease.lost` events through `evva.leases.observe(event)`.
 *
 *   EVVA_CREATOR_ID=… EVVA_CONVERSATION_ID=… node examples/06-lease-reply-handoff.ts
 */
import { AutomationPausedError, LeaseHeldError, LeaseLostError, StaleFencingTokenError } from '@evvahub/partner-sdk';
import { clientFromEnv, required } from './env.js';

const evva = clientFromEnv();
const creatorId = required('EVVA_CREATOR_ID');
const conversationId = required('EVVA_CONVERSATION_ID');

try {
  await evva.leases.withLease(
    creatorId,
    conversationId,
    async (lease) => {
      const history = await evva.messages.list(creatorId, conversationId, { limit: 10, signal: lease.signal });
      const last = history.messages[0];
      const wantsHuman = /\b(human|real person|agent)\b/i.test(last?.body ?? '');

      if (wantsHuman) {
        await evva.leases.handoff(creatorId, conversationId, { reason: 'buyer_requested_human', fencingToken: lease.fencingToken });
        console.log('handed off to a person');
        return;
      }
      if (lease.signal.aborted) return;
      // Under a lease the fencing token is MANDATORY on every send and edit: `lease.sendText` / `lease.send` /
      // `lease.edit` attach the current one, and refuse to send once the lease is gone.
      await lease.sendText('Happy to help!', {
        ...(last === undefined ? {} : { expectedLastMessageId: last.id, idempotencyKey: `reply-to-${last.id}` }),
      });
      console.log('replied under lease', lease.fencingToken);
    },
    { ttlSeconds: 60 }
  );
} catch (error) {
  // Never loop into these: a person is handling the conversation, or another holder has it.
  if (error instanceof AutomationPausedError) console.log('a person replied; automation resumes in', error.retryAfterMs, 'ms');
  else if (error instanceof LeaseHeldError) console.log('another holder has the conversation; free in', error.retryAfterMs, 'ms');
  else if (error instanceof StaleFencingTokenError || error instanceof LeaseLostError) console.log('the lease ended (a person took over)');
  else throw error;
}
