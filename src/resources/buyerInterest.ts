import type { CallOptions, QueryParams, ResponseBody, Schemas } from '../operations.js';
import { paginateOperation, type Paginator } from '../pagination.js';
import { Resource, callOptions } from './base.js';

/**
 * One buyer's interest in the creator over the window: `buyerRef`, `firstSeenAt` / `lastSeenAt`, a `{count, lastAt}`
 * per signal seen, whether the buyer follows, subscribes or already has a conversation, and `contact` — whether a first
 * conversation would be accepted now (`{eligible, reason}`). Every instant is rounded down to the start of its UTC hour.
 */
export type BuyerInterestSummary = Schemas['BuyerInterestSummary'];
/** A page of `listBuyerInterest`: `{items, nextCursor}` (`nextCursor` is null on the last page). */
export type BuyerInterestPage = Schemas['BuyerInterestPage'];
/** One UTC day and signal of `getBuyerInterest`: `{day, signal, count, lastAt}`. */
export type BuyerInterestDay = Schemas['BuyerInterestDay'];
/** `getBuyerInterest`: `{interest: BuyerInterestSummary, days: BuyerInterestDay[]}` (newest day first). */
export type BuyerInterestDetail = Schemas['BuyerInterestDetail'];
/** `openBuyerConversation`: `{conversationId, opened, coldContact}`. */
export type BuyerConversationOpened = Schemas['BuyerConversationOpened'];
/** The window (`since`), the `signal` filter, `cursor` and `limit` (1–100, default 50) of `listBuyerInterest`. */
export type ListBuyerInterestQuery = QueryParams<'listBuyerInterest'>;
/** The window of `getBuyerInterest` (`since`). */
export type GetBuyerInterestQuery = QueryParams<'getBuyerInterest'>;

/**
 * Buyer interest and first contact (`read:buyer_interest`, never in a default consent). A signed-in buyer who opened the
 * creator's profile, followed or unfollowed, liked a post or a comment under it, saved a post or commented shows
 * interest; the same acts arrive as `buyer.interest` events. A buyer is named only by the application's own pairwise
 * `buyerRef` (the value the events, conversations and the fan directory carry); a buyer who turned off sharing their
 * activity with creators is never listed.
 *
 * The window (`since`) is an ISO 8601 instant or a `YYYY-MM-DD` date at most 30 days back; without it, 7 days back.
 * A first conversation with an interested buyer (`openConversation`) is accepted only within the first-contact window
 * (14 days by default) and while the buyer allows it; it counts against two daily limits (per creator, per agency).
 */
export class BuyerInterestResource extends Resource {
  /**
   * `listBuyerInterest` — one summary per buyer who showed interest in the window, newest interest first. With `signal`,
   * only buyers with that signal are listed and each summary counts that signal alone. A page can be short, even empty,
   * while `nextCursor` is not null: keep reading until it is (`iterate` does).
   */
  list(creatorId: string, query?: ListBuyerInterestQuery, options?: CallOptions): Promise<ResponseBody<'listBuyerInterest'>> {
    return this.invoke('listBuyerInterest', { path: { creatorId }, query }, callOptions(options));
  }

  /**
   * Every buyer of the window, page after page (`nextCursor` → `cursor`, the window and signal kept) — the same walk as
   * `client.iterate('listBuyerInterest', …)`:
   *
   *   for await (const buyer of evva.buyerInterest.iterate(creatorId, { signal: 'content_liked' })) { … }
   */
  iterate(creatorId: string, query?: ListBuyerInterestQuery, options?: CallOptions): Paginator<BuyerInterestSummary> {
    return paginateOperation(this.http, 'listBuyerInterest', { path: { creatorId }, query }, callOptions(options));
  }

  /**
   * `getBuyerInterest` — one buyer's summary plus a count per UTC day and signal (newest day first). 404 `NOT_FOUND`
   * (`NotFoundError`) when the reference does not resolve, the buyer turned off activity sharing, or showed no interest
   * in the window — all three answer the same.
   */
  get(creatorId: string, buyerRef: string, query?: GetBuyerInterestQuery, options?: CallOptions): Promise<ResponseBody<'getBuyerInterest'>> {
    return this.invoke('getBuyerInterest', { path: { creatorId, buyerRef }, query }, callOptions(options));
  }

  /**
   * `openBuyerConversation` (`read:buyer_interest` + `write:messages`) — open the creator's first conversation with a
   * recently interested buyer, then send with `messages.send*` (every rule of an ordinary send applies). Opening sends
   * nothing. An existing conversation is returned with `opened: false, coldContact: false` and uses no limit.
   *
   * Refusals: 409 `BUYER_NOT_CONTACTABLE` — a `ConflictError`; `buyerContactRefusalOf(error)` gives the reason
   * (NO_RECENT_INTEREST | ACTIVITY_SHARING_OFF | BLOCKED | MUTED | PROMOTIONAL_OPT_OUT); 429 `COLD_CONTACT_LIMIT_REACHED`
   * — a `RateLimitedError` with `retryAfterMs`; `NotFoundError` (404) for a reference that does not resolve. The route
   * takes no `Idempotency-Key` — repeating it returns the same conversation — so the SDK attempts it once.
   */
  openConversation(creatorId: string, buyerRef: string, options?: CallOptions): Promise<ResponseBody<'openBuyerConversation'>> {
    return this.invoke('openBuyerConversation', { path: { creatorId, buyerRef } }, callOptions(options));
  }
}
