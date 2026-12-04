import type { CallOptions, QueryParams, RequestBody, ResponseBody } from '../operations.js';
import { Resource, callOptions, withAuthorship } from './base.js';

/**
 * Orders as the SELLER (the creator) sees them, and the order chat. Reads need `read:orders`; claim
 * responses, delivery uploads and order-chat sends need `write:orders`. The delivery ACKNOWLEDGEMENT (fulfilment
 * confirmation) is CONDITIONAL (`write:orders:fulfilment`): it may raise `ApprovalRequiredError`. Approving or
 * declining a refund is never an application operation (agency staff do it in the Partner Hub). The buyer sees an
 * order-chat message as an ordinary creator message.
 */
export class OrdersResource extends Resource {
  /** `listCreatorOrders` (`skip`, `take`). */
  list(creatorId: string, query?: QueryParams<'listCreatorOrders'>, options?: CallOptions): Promise<ResponseBody<'listCreatorOrders'>> {
    return this.invoke('listCreatorOrders', { path: { creatorId }, query }, callOptions(options));
  }

  /** `getCreatorOrder`. */
  get(creatorId: string, orderId: string, options?: CallOptions): Promise<ResponseBody<'getCreatorOrder'>> {
    return this.invoke('getCreatorOrder', { path: { creatorId, orderId } }, callOptions(options));
  }

  /** `listCreatorRefundRequests` — the refund requests waiting for the seller. */
  refundRequests(creatorId: string, options?: CallOptions): Promise<ResponseBody<'listCreatorRefundRequests'>> {
    return this.invoke('listCreatorRefundRequests', { path: { creatorId } }, callOptions(options));
  }

  /** `getCreatorOrderClaims`. */
  claims(creatorId: string, orderId: string, options?: CallOptions): Promise<ResponseBody<'getCreatorOrderClaims'>> {
    return this.invoke('getCreatorOrderClaims', { path: { creatorId, orderId } }, callOptions(options));
  }

  /** `respondToCreatorOrderClaim` — idempotent by default. */
  respondToClaim(
    creatorId: string,
    orderId: string,
    claimRef: string,
    body: RequestBody<'respondToCreatorOrderClaim'>,
    options?: CallOptions
  ): Promise<ResponseBody<'respondToCreatorOrderClaim'>> {
    return this.invoke('respondToCreatorOrderClaim', { path: { creatorId, orderId, claimRef }, body }, callOptions(options));
  }

  /** `deliverCreatorOrder` — upload the delivery (vault assets); idempotent by default. */
  deliver(creatorId: string, orderId: string, body: RequestBody<'deliverCreatorOrder'>, options?: CallOptions): Promise<ResponseBody<'deliverCreatorOrder'>> {
    return this.invoke('deliverCreatorOrder', { path: { creatorId, orderId }, body }, callOptions(options));
  }

  /** `acknowledgeCreatorOrder` — CONDITIONAL (`write:orders:fulfilment`); idempotent by default. */
  acknowledge(creatorId: string, orderId: string, options?: CallOptions): Promise<ResponseBody<'acknowledgeCreatorOrder'>> {
    return this.invoke('acknowledgeCreatorOrder', { path: { creatorId, orderId } }, callOptions(options));
  }

  /** `listCreatorOrderConversations` — the order chats (`skip`, `take`). */
  conversations(
    creatorId: string,
    query?: QueryParams<'listCreatorOrderConversations'>,
    options?: CallOptions
  ): Promise<ResponseBody<'listCreatorOrderConversations'>> {
    return this.invoke('listCreatorOrderConversations', { path: { creatorId }, query }, callOptions(options));
  }

  /**
   * `listCreatorOrderCounterparts` — who is on the other side of a page of order threads (`orders`: comma-separated),
   * each named by the application's own pairwise `buyerRef`.
   */
  counterparts(
    creatorId: string,
    query: QueryParams<'listCreatorOrderCounterparts'>,
    options?: CallOptions
  ): Promise<ResponseBody<'listCreatorOrderCounterparts'>> {
    return this.invoke('listCreatorOrderCounterparts', { path: { creatorId }, query }, callOptions(options));
  }

  /** `markCreatorOrderConversationRead` — idempotent by default. */
  markConversationRead(creatorId: string, conversationId: string, options?: CallOptions): Promise<ResponseBody<'markCreatorOrderConversationRead'>> {
    return this.invoke('markCreatorOrderConversationRead', { path: { creatorId, conversationId } }, callOptions(options));
  }

  /** `getCreatorOrderThread` — the order's chat messages. */
  thread(creatorId: string, orderId: string, options?: CallOptions): Promise<ResponseBody<'getCreatorOrderThread'>> {
    return this.invoke('getCreatorOrderThread', { path: { creatorId, orderId } }, callOptions(options));
  }

  /** `sendCreatorOrderMessage` — a message in the order chat as the creator; idempotent by default. */
  async sendMessage(
    creatorId: string,
    orderId: string,
    body: RequestBody<'sendCreatorOrderMessage'>,
    options?: CallOptions
  ): Promise<ResponseBody<'sendCreatorOrderMessage'>> {
    return this.invoke('sendCreatorOrderMessage', { path: { creatorId, orderId }, body: withAuthorship(body) }, callOptions(options));
  }
}
