/**
 * Send a text reply. The Idempotency-Key is derived from YOUR id for the reply, so a retry after a crash (even from
 * another process) can never send it twice.
 *
 * AUTHORSHIP: an application declares how the message was written. Default `AI_AUTOMATED` (needs the
 * creator's `write:messages:automated`). When a live operator in your CRM typed it, declare `HUMAN_AUTHORED` (or
 * `AI_DRAFTED_HUMAN_SENT` for an AI draft the operator sent) with the operator's opaque id in `operatorRef` (needs
 * `write:messages:operator`). The buyer sees an ordinary creator message either way.
 *
 *   EVVA_CREATOR_ID=… EVVA_CONVERSATION_ID=… [EVVA_OPERATOR_REF=crm-operator-17] node examples/03-send-text.ts
 */
import { ConflictError, IdempotencyConflictError, RateLimitedError } from '@evvahub/partner-sdk';
import { clientFromEnv, required } from './env.js';

const evva = clientFromEnv();
const creatorId = required('EVVA_CREATOR_ID');
const conversationId = required('EVVA_CONVERSATION_ID');

// Conditional send: only if nobody (a human, another bot) wrote since we looked.
const latest = await evva.messages.list(creatorId, conversationId, { limit: 1 });
const lastId = latest.messages[0]?.id;

try {
  const operatorRef = process.env['EVVA_OPERATOR_REF'];
  const result = await evva.messages.sendText(creatorId, conversationId, 'Thanks for your message!', {
    idempotencyKey: `reply-to-${lastId ?? 'start'}`,
    ...(lastId === undefined ? {} : { expectedLastMessageId: lastId }),
    ...(operatorRef === undefined ? {} : { authorship: 'HUMAN_AUTHORED' as const, operatorRef }),
  });
  console.log(result.created ? 'sent' : 'already sent earlier (idempotent replay)', result.message.id, result.requestId);
} catch (error) {
  if (error instanceof IdempotencyConflictError) console.error('this key was used for a different message');
  // A temporary excess: wait Retry-After and send again — nothing is suspended. `level` says which DM
  // limit refused (conversation | sender | creator | application | agency | platform).
  else if (error instanceof RateLimitedError) console.error('rate limited at level', error.level, 'retry after', error.retryAfterMs, 'ms');
  else if (error instanceof ConflictError) console.error('the conversation moved on; re-read and decide again');
  else throw error;
}
