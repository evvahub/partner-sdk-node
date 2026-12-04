/**
 * Pay-per-view: lock vault media behind a price. Money is whole minor units (cents), USD; the purchase itself
 * runs through EVVA's own checkout — the application never handles money or attribution. Purchases arrive as
 * `ppv.purchased` events. Over the agency's automatic limit (or without a limit policy) the send answers
 * `202 APPROVAL_REQUIRED`: nothing was sent — re-send the SAME payload with the `approvalId` once a person approved
 * (the `approval.decided` event tells you).
 *
 *   EVVA_CREATOR_ID=… EVVA_CONVERSATION_ID=… EVVA_LOCKED_ASSET_ID=… EVVA_PRICE_CENTS=999 node examples/05-send-ppv.ts
 */
import { ApprovalRequiredError, messageStatusWord } from '@evvahub/partner-sdk';
import { clientFromEnv, required } from './env.js';

const evva = clientFromEnv();
const creatorId = required('EVVA_CREATOR_ID');
const conversationId = required('EVVA_CONVERSATION_ID');

const input = {
  price: { minor: required('EVVA_PRICE_CENTS'), currency: 'USD' as const },
  attachments: [{ mediaAssetId: required('EVVA_LOCKED_ASSET_ID') }],
  text: 'Something special — unlock to see it',
  blurPreview: true,
  // Pass the approval id of an earlier 202 once it is approved: EVVA_APPROVAL_ID=apr_… node examples/05-send-ppv.ts
  ...(process.env['EVVA_APPROVAL_ID'] ? { approvalId: process.env['EVVA_APPROVAL_ID'] } : {}),
};

try {
  const result = await evva.paidMessages.send(creatorId, conversationId, input);
  // The server's projection: messageRef, the authorship it recorded, the paid terms and the quote.
  console.log('PPV message', result.messageRef, result.authorship, result.paid.priceMinor, result.created ? 'created' : 'replayed');
  // The DTO's own words: receipt sent | delivered | read, and paid.purchased.
  const status = await evva.messages.status(creatorId, conversationId, result.messageRef);
  console.log('status', status.receipt, 'purchased', status.paid?.purchased ?? false, '→', messageStatusWord(status));
} catch (error) {
  if (!(error instanceof ApprovalRequiredError)) throw error;
  console.log('needs approval:', error.approvalId, error.approvalReason, 'expires', error.expiresAt);
}
