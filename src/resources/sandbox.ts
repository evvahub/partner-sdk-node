import type { CallOptions, RequestBody, ResponseBody } from '../operations.js';
import { Resource, callOptions } from './base.js';

/**
 * The optional body of every simulation: `conversationId`, plus `text` (message), `messageId` (PPV unlock) or `signal` /
 * `contentId` (interest — see `SandboxInterestInput`).
 */
export type SandboxSimulateInput = NonNullable<RequestBody<'simulateSandboxMessage'>>;

/**
 * The body of `simulateInterest`: the `signal` to simulate (`BUYER_INTEREST_SIGNALS`, `creator_saved` included);
 * `contentId` — one of the creator's posts, required for `content_liked` and `content_saved`, optional for `commented`
 * and `comment_liked` (without it they concern the creator's profile); `conversationId` — an existing synthetic fan
 * (without it a NEW synthetic fan acts).
 */
export type SandboxInterestInput = Pick<RequestBody<'simulateSandboxInterest'>, 'contentId' | 'conversationId'> & {
  readonly signal: NonNullable<RequestBody<'simulateSandboxInterest'>['signal']>;
};

/** What a simulation journalled: `{sandbox: true, kind, sourceEvents, events, conversationId, messageId}`. */
export type SandboxSimulation = ResponseBody<'simulateSandboxMessage'>;

/**
 * The sandbox world. A SANDBOX application makes a synthetic fan act for one of its agency's sandbox creators, so an
 * integration can be exercised end to end before it goes live. Nothing is ever charged, paid out or written to an order
 * or payment; every event a simulation journals carries `data.sandbox: true` and reaches this creator's agency only.
 *
 * A LIVE application is refused (`ENVIRONMENT_MISMATCH` for a sandbox creator, `SANDBOX_APPLICATION_REQUIRED` for a
 * real one); a creator that is not a live sandbox creator of the caller's agency answers 404
 * `SANDBOX_CREATOR_NOT_FOUND`. Every call sends a generated `Idempotency-Key` unless you pass your own, so a retry
 * journals nothing twice (the replay answers 200 with the first outcome).
 */
export class SandboxResource extends Resource {
  /** `simulateSandboxMessage` — a synthetic fan writes (without `conversationId` a NEW synthetic fan opens a thread). */
  simulateMessage(creatorId: string, body: SandboxSimulateInput = {}, options?: CallOptions): Promise<SandboxSimulation> {
    return this.invoke('simulateSandboxMessage', { path: { creatorId }, body }, callOptions(options));
  }

  /** `simulateSandboxPpvUnlock` — a synthetic fan unlocks a paid message (`messageId`); no money moves. */
  simulatePpvUnlock(creatorId: string, body: SandboxSimulateInput = {}, options?: CallOptions): Promise<ResponseBody<'simulateSandboxPpvUnlock'>> {
    return this.invoke('simulateSandboxPpvUnlock', { path: { creatorId }, body }, callOptions(options));
  }

  /** `simulateSandboxTip` — a synthetic fan tips in a conversation; no money moves. */
  simulateTip(creatorId: string, body: SandboxSimulateInput = {}, options?: CallOptions): Promise<ResponseBody<'simulateSandboxTip'>> {
    return this.invoke('simulateSandboxTip', { path: { creatorId }, body }, callOptions(options));
  }

  /** `simulateSandboxSubscription` — a synthetic fan subscribes; no money moves. */
  simulateSubscription(creatorId: string, body: SandboxSimulateInput = {}, options?: CallOptions): Promise<ResponseBody<'simulateSandboxSubscription'>> {
    return this.invoke('simulateSandboxSubscription', { path: { creatorId }, body }, callOptions(options));
  }

  /** `simulateSandboxOrder` — a synthetic fan places and pays a custom-request order; no money moves. */
  simulateOrder(creatorId: string, body: SandboxSimulateInput = {}, options?: CallOptions): Promise<ResponseBody<'simulateSandboxOrder'>> {
    return this.invoke('simulateSandboxOrder', { path: { creatorId }, body }, callOptions(options));
  }

  /**
   * `simulateSandboxInterest` (`read:buyer_interest`) — a synthetic fan shows interest: a profile view, a follow or
   * unfollow, a like, a save or a comment. It records the same `buyer.interest` event the real act records (`commented`
   * also records `comment.created`), with `data.sandbox: true`, and counts it in the buyer-interest summary; no follow,
   * like, save or comment is actually written. A `contentId` that is not one of the sandbox creator's posts answers 404
   * `CONTENT_NOT_FOUND`.
   */
  simulateInterest(creatorId: string, body: SandboxInterestInput, options?: CallOptions): Promise<ResponseBody<'simulateSandboxInterest'>> {
    return this.invoke('simulateSandboxInterest', { path: { creatorId }, body }, callOptions(options));
  }
}
