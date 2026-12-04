import type { CallOptions, QueryParams, RequestBody, ResponseBody } from '../operations.js';
import { Resource, callOptions } from './base.js';

/**
 * Analytics. money figures (revenue, sales summary, economics terms, insights with amounts, the
 * earnings goal) need `read:revenue`, separate from the general `read:analytics` (subscriber count, insights feed,
 * account health). Never payout balances, payout details or payout management. Setting the earnings goal needs
 * `write:goals`.
 */
export class AnalyticsResource extends Resource {
  /** `getEconomicsTerms` (`read:revenue`). */
  economicsTerms(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getEconomicsTerms'>> {
    return this.invoke('getEconomicsTerms', { path: { creatorId } }, callOptions(options));
  }

  /** `getInsights` (`range`; `read:revenue`). */
  insights(creatorId: string, query?: QueryParams<'getInsights'>, options?: CallOptions): Promise<ResponseBody<'getInsights'>> {
    return this.invoke('getInsights', { path: { creatorId }, query }, callOptions(options));
  }

  /** `listInsightsFeed` (`range`; `read:analytics`). */
  insightsFeed(creatorId: string, query?: QueryParams<'listInsightsFeed'>, options?: CallOptions): Promise<ResponseBody<'listInsightsFeed'>> {
    return this.invoke('listInsightsFeed', { path: { creatorId }, query }, callOptions(options));
  }

  /** `getSalesSummary` — revenue by income source (`read:revenue`). */
  salesSummary(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getSalesSummary'>> {
    return this.invoke('getSalesSummary', { path: { creatorId } }, callOptions(options));
  }

  /** `getSubscriberCount` (`read:analytics`). */
  subscriberCount(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getSubscriberCount'>> {
    return this.invoke('getSubscriberCount', { path: { creatorId } }, callOptions(options));
  }

  /** `getAccountHealth` — minimal account health (`read:analytics`). */
  accountHealth(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getAccountHealth'>> {
    return this.invoke('getAccountHealth', { path: { creatorId } }, callOptions(options));
  }

  /** `getEarningsGoal` (`read:revenue`). */
  earningsGoal(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getEarningsGoal'>> {
    return this.invoke('getEarningsGoal', { path: { creatorId } }, callOptions(options));
  }

  /** `setEarningsGoal` (`write:goals`; attempted once). */
  setEarningsGoal(creatorId: string, body: RequestBody<'setEarningsGoal'>, options?: CallOptions): Promise<ResponseBody<'setEarningsGoal'>> {
    return this.invoke('setEarningsGoal', { path: { creatorId }, body }, callOptions(options));
  }

  /** `resetEarningsGoal` (`write:goals`). */
  resetEarningsGoal(creatorId: string, options?: CallOptions): Promise<ResponseBody<'resetEarningsGoal'>> {
    return this.invoke('resetEarningsGoal', { path: { creatorId } }, callOptions(options));
  }
}

/** The creator's marketing links (`read:links` / `write:links`). */
export class LinksResource extends Resource {
  /** `listMarketingLinks` (`limit`, `before`). */
  list(creatorId: string, query?: QueryParams<'listMarketingLinks'>, options?: CallOptions): Promise<ResponseBody<'listMarketingLinks'>> {
    return this.invoke('listMarketingLinks', { path: { creatorId }, query }, callOptions(options));
  }

  /** `createMarketingLink` — the route requires an `Idempotency-Key`: the SDK generates one per call unless you pass your own. */
  create(creatorId: string, body: RequestBody<'createMarketingLink'>, options?: CallOptions): Promise<ResponseBody<'createMarketingLink'>> {
    return this.invoke('createMarketingLink', { path: { creatorId }, body }, callOptions(options));
  }

  /** `getMarketingLink`. */
  get(creatorId: string, ref: string, options?: CallOptions): Promise<ResponseBody<'getMarketingLink'>> {
    return this.invoke('getMarketingLink', { path: { creatorId, ref } }, callOptions(options));
  }

  /** `updateMarketingLink` (attempted once). */
  update(creatorId: string, ref: string, body: RequestBody<'updateMarketingLink'>, options?: CallOptions): Promise<ResponseBody<'updateMarketingLink'>> {
    return this.invoke('updateMarketingLink', { path: { creatorId, ref }, body }, callOptions(options));
  }
}
