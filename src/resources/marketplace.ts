import type { HttpClient } from '../http/httpClient.js';
import type { CallOptions, QueryParams, RequestBody, ResponseBody } from '../operations.js';
import { Resource, callOptions } from './base.js';

/**
 * Marketplace. Listings management, matches, requests sent to the creator, negotiations and deals. Reads need `read:marketplace`;
 * changes without a price need `write:marketplace`. Every PRICE or financial commitment — creating a listing, accepting a
 * match, opening / countering / accepting / withdrawing a negotiation, recording a deal — is CONDITIONAL
 * (`money:marketplace`): it may raise `ApprovalRequiredError`; re-send with `{approvalId}` once a
 * person approved. Every marketplace mutation REQUIRES an `Idempotency-Key` (the SDK generates one per logical call), and
 * listing changes are compare-and-set on `expectedVersion` (409 on a stale version — re-read, then decide).
 */
export class MarketplaceListingsResource extends Resource {
  /** `listMarketplaceListings` (`limit`, `cursor`, `state`). */
  list(creatorId: string, query?: QueryParams<'listMarketplaceListings'>, options?: CallOptions): Promise<ResponseBody<'listMarketplaceListings'>> {
    return this.invoke('listMarketplaceListings', { path: { creatorId }, query }, callOptions(options));
  }

  /** `createMarketplaceListing` — CONDITIONAL (a price). */
  create(creatorId: string, body: RequestBody<'createMarketplaceListing'>, options?: CallOptions): Promise<ResponseBody<'createMarketplaceListing'>> {
    return this.invoke('createMarketplaceListing', { path: { creatorId }, body }, callOptions(options));
  }

  /** `getMarketplaceListing`. */
  get(creatorId: string, listingRef: string, options?: CallOptions): Promise<ResponseBody<'getMarketplaceListing'>> {
    return this.invoke('getMarketplaceListing', { path: { creatorId, listingRef } }, callOptions(options));
  }

  /** `updateMarketplaceListingTerms` — compare-and-set on `expectedVersion`; a price field is refused without `money:marketplace`. */
  updateTerms(
    creatorId: string,
    listingRef: string,
    body: RequestBody<'updateMarketplaceListingTerms'>,
    options?: CallOptions
  ): Promise<ResponseBody<'updateMarketplaceListingTerms'>> {
    return this.invoke('updateMarketplaceListingTerms', { path: { creatorId, listingRef }, body }, callOptions(options));
  }

  /** `updateMarketplaceListingPresentation`. */
  updatePresentation(
    creatorId: string,
    listingRef: string,
    body: RequestBody<'updateMarketplaceListingPresentation'>,
    options?: CallOptions
  ): Promise<ResponseBody<'updateMarketplaceListingPresentation'>> {
    return this.invoke('updateMarketplaceListingPresentation', { path: { creatorId, listingRef }, body }, callOptions(options));
  }

  /** `getMarketplaceListingOffer`. */
  offer(creatorId: string, listingRef: string, options?: CallOptions): Promise<ResponseBody<'getMarketplaceListingOffer'>> {
    return this.invoke('getMarketplaceListingOffer', { path: { creatorId, listingRef } }, callOptions(options));
  }

  /** `replaceMarketplaceListingOffer`. */
  replaceOffer(
    creatorId: string,
    listingRef: string,
    body: RequestBody<'replaceMarketplaceListingOffer'>,
    options?: CallOptions
  ): Promise<ResponseBody<'replaceMarketplaceListingOffer'>> {
    return this.invoke('replaceMarketplaceListingOffer', { path: { creatorId, listingRef }, body }, callOptions(options));
  }

  /** `getMarketplaceListingSamples`. */
  samples(creatorId: string, listingRef: string, options?: CallOptions): Promise<ResponseBody<'getMarketplaceListingSamples'>> {
    return this.invoke('getMarketplaceListingSamples', { path: { creatorId, listingRef } }, callOptions(options));
  }

  /** `replaceMarketplaceListingSamples`. */
  replaceSamples(
    creatorId: string,
    listingRef: string,
    body: RequestBody<'replaceMarketplaceListingSamples'>,
    options?: CallOptions
  ): Promise<ResponseBody<'replaceMarketplaceListingSamples'>> {
    return this.invoke('replaceMarketplaceListingSamples', { path: { creatorId, listingRef }, body }, callOptions(options));
  }

  /** `setMarketplaceListingCover`. */
  setCover(
    creatorId: string,
    listingRef: string,
    body: RequestBody<'setMarketplaceListingCover'>,
    options?: CallOptions
  ): Promise<ResponseBody<'setMarketplaceListingCover'>> {
    return this.invoke('setMarketplaceListingCover', { path: { creatorId, listingRef }, body }, callOptions(options));
  }

  /** `publishMarketplaceListing` (`{expectedVersion}`). */
  publish(
    creatorId: string,
    listingRef: string,
    body: RequestBody<'publishMarketplaceListing'>,
    options?: CallOptions
  ): Promise<ResponseBody<'publishMarketplaceListing'>> {
    return this.invoke('publishMarketplaceListing', { path: { creatorId, listingRef }, body }, callOptions(options));
  }

  /** `pauseMarketplaceListing` (`{expectedVersion}`). */
  pause(
    creatorId: string,
    listingRef: string,
    body: RequestBody<'pauseMarketplaceListing'>,
    options?: CallOptions
  ): Promise<ResponseBody<'pauseMarketplaceListing'>> {
    return this.invoke('pauseMarketplaceListing', { path: { creatorId, listingRef }, body }, callOptions(options));
  }

  /** `archiveMarketplaceListing` (`{expectedVersion}`). */
  archive(
    creatorId: string,
    listingRef: string,
    body: RequestBody<'archiveMarketplaceListing'>,
    options?: CallOptions
  ): Promise<ResponseBody<'archiveMarketplaceListing'>> {
    return this.invoke('archiveMarketplaceListing', { path: { creatorId, listingRef }, body }, callOptions(options));
  }
}

export class MarketplaceMatchesResource extends Resource {
  /** `listMarketplaceMatches` — custom requests matched to the creator. */
  list(creatorId: string, query?: QueryParams<'listMarketplaceMatches'>, options?: CallOptions): Promise<ResponseBody<'listMarketplaceMatches'>> {
    return this.invoke('listMarketplaceMatches', { path: { creatorId }, query }, callOptions(options));
  }

  /** `getMarketplaceMatch`. */
  get(creatorId: string, matchRef: string, options?: CallOptions): Promise<ResponseBody<'getMarketplaceMatch'>> {
    return this.invoke('getMarketplaceMatch', { path: { creatorId, matchRef } }, callOptions(options));
  }

  /** `acceptMarketplaceMatch` — CONDITIONAL (a financial commitment). */
  accept(creatorId: string, matchRef: string, body: RequestBody<'acceptMarketplaceMatch'> = {}, options?: CallOptions): Promise<ResponseBody<'acceptMarketplaceMatch'>> {
    return this.invoke('acceptMarketplaceMatch', { path: { creatorId, matchRef }, body }, callOptions(options));
  }

  /** `declineMarketplaceMatch`. */
  decline(creatorId: string, matchRef: string, body: RequestBody<'declineMarketplaceMatch'> = {}, options?: CallOptions): Promise<ResponseBody<'declineMarketplaceMatch'>> {
    return this.invoke('declineMarketplaceMatch', { path: { creatorId, matchRef }, body }, callOptions(options));
  }
}

/** Custom requests buyers sent to the creator (the seller's inbox). */
export class MarketplaceRequestsResource extends Resource {
  /** `listMarketplaceInboxRequests` (`limit`, `cursor`, `state`). */
  list(
    creatorId: string,
    query?: QueryParams<'listMarketplaceInboxRequests'>,
    options?: CallOptions
  ): Promise<ResponseBody<'listMarketplaceInboxRequests'>> {
    return this.invoke('listMarketplaceInboxRequests', { path: { creatorId }, query }, callOptions(options));
  }

  /** `getMarketplaceInboxRequest`. */
  get(creatorId: string, requestRef: string, options?: CallOptions): Promise<ResponseBody<'getMarketplaceInboxRequest'>> {
    return this.invoke('getMarketplaceInboxRequest', { path: { creatorId, requestRef } }, callOptions(options));
  }

  /** `declineMarketplaceInboxRequest` — compare-and-set on `expectedVersion`. */
  decline(
    creatorId: string,
    requestRef: string,
    body: RequestBody<'declineMarketplaceInboxRequest'>,
    options?: CallOptions
  ): Promise<ResponseBody<'declineMarketplaceInboxRequest'>> {
    return this.invoke('declineMarketplaceInboxRequest', { path: { creatorId, requestRef }, body }, callOptions(options));
  }
}

export class MarketplaceNegotiationsResource extends Resource {
  /** `listMarketplaceNegotiations` — the creator's negotiations as the seller (`limit`, `cursor`, `state`). */
  list(
    creatorId: string,
    query?: QueryParams<'listMarketplaceNegotiations'>,
    options?: CallOptions
  ): Promise<ResponseBody<'listMarketplaceNegotiations'>> {
    return this.invoke('listMarketplaceNegotiations', { path: { creatorId }, query }, callOptions(options));
  }

  /** `getMarketplaceNegotiation`. */
  get(creatorId: string, proposalRef: string, options?: CallOptions): Promise<ResponseBody<'getMarketplaceNegotiation'>> {
    return this.invoke('getMarketplaceNegotiation', { path: { creatorId, proposalRef } }, callOptions(options));
  }

  /** `listMarketplaceNegotiationOffers` — the negotiation's complete offer chain. */
  offers(creatorId: string, proposalRef: string, options?: CallOptions): Promise<ResponseBody<'listMarketplaceNegotiationOffers'>> {
    return this.invoke('listMarketplaceNegotiationOffers', { path: { creatorId, proposalRef } }, callOptions(options));
  }

  /** `declineMarketplaceNegotiation` — decline the standing offer (`expectedVersion`, `expectedStandingOffer`). */
  decline(
    creatorId: string,
    proposalRef: string,
    body: RequestBody<'declineMarketplaceNegotiation'>,
    options?: CallOptions
  ): Promise<ResponseBody<'declineMarketplaceNegotiation'>> {
    return this.invoke('declineMarketplaceNegotiation', { path: { creatorId, proposalRef }, body }, callOptions(options));
  }

  /** `openMarketplaceNegotiation` — CONDITIONAL (an offer with a price). */
  open(creatorId: string, body: RequestBody<'openMarketplaceNegotiation'>, options?: CallOptions): Promise<ResponseBody<'openMarketplaceNegotiation'>> {
    return this.invoke('openMarketplaceNegotiation', { path: { creatorId }, body }, callOptions(options));
  }

  /** `counterMarketplaceNegotiation` — CONDITIONAL. */
  counter(
    creatorId: string,
    proposalRef: string,
    body: RequestBody<'counterMarketplaceNegotiation'>,
    options?: CallOptions
  ): Promise<ResponseBody<'counterMarketplaceNegotiation'>> {
    return this.invoke('counterMarketplaceNegotiation', { path: { creatorId, proposalRef }, body }, callOptions(options));
  }

  /** `acceptMarketplaceNegotiation` — CONDITIONAL. */
  accept(
    creatorId: string,
    proposalRef: string,
    body: RequestBody<'acceptMarketplaceNegotiation'>,
    options?: CallOptions
  ): Promise<ResponseBody<'acceptMarketplaceNegotiation'>> {
    return this.invoke('acceptMarketplaceNegotiation', { path: { creatorId, proposalRef }, body }, callOptions(options));
  }

  /** `withdrawMarketplaceNegotiation` — CONDITIONAL. */
  withdraw(
    creatorId: string,
    proposalRef: string,
    body: RequestBody<'withdrawMarketplaceNegotiation'>,
    options?: CallOptions
  ): Promise<ResponseBody<'withdrawMarketplaceNegotiation'>> {
    return this.invoke('withdrawMarketplaceNegotiation', { path: { creatorId, proposalRef }, body }, callOptions(options));
  }

  /** `listMarketplaceNegotiationSummaries` (`proposals`: comma-separated refs, required). */
  summaries(
    creatorId: string,
    query: QueryParams<'listMarketplaceNegotiationSummaries'>,
    options?: CallOptions
  ): Promise<ResponseBody<'listMarketplaceNegotiationSummaries'>> {
    return this.invoke('listMarketplaceNegotiationSummaries', { path: { creatorId }, query }, callOptions(options));
  }
}

export class MarketplaceDealsResource extends Resource {
  /** `listMarketplaceDeals` — the creator's agreements as the seller (`limit`, `cursor`). */
  list(creatorId: string, query?: QueryParams<'listMarketplaceDeals'>, options?: CallOptions): Promise<ResponseBody<'listMarketplaceDeals'>> {
    return this.invoke('listMarketplaceDeals', { path: { creatorId }, query }, callOptions(options));
  }

  /** `getMarketplaceDeal`. */
  get(creatorId: string, dealRef: string, options?: CallOptions): Promise<ResponseBody<'getMarketplaceDeal'>> {
    return this.invoke('getMarketplaceDeal', { path: { creatorId, dealRef } }, callOptions(options));
  }

  /** `recordMarketplaceDeal` — CONDITIONAL. */
  record(creatorId: string, body: RequestBody<'recordMarketplaceDeal'>, options?: CallOptions): Promise<ResponseBody<'recordMarketplaceDeal'>> {
    return this.invoke('recordMarketplaceDeal', { path: { creatorId }, body }, callOptions(options));
  }

  /** `getMarketplaceDealOrder` — the order behind a deal. */
  order(creatorId: string, dealRef: string, options?: CallOptions): Promise<ResponseBody<'getMarketplaceDealOrder'>> {
    return this.invoke('getMarketplaceDealOrder', { path: { creatorId, dealRef } }, callOptions(options));
  }
}

export class MarketplaceResource extends Resource {
  readonly listings: MarketplaceListingsResource;
  readonly matches: MarketplaceMatchesResource;
  readonly requests: MarketplaceRequestsResource;
  readonly negotiations: MarketplaceNegotiationsResource;
  readonly deals: MarketplaceDealsResource;

  constructor(http: HttpClient) {
    super(http);
    this.listings = new MarketplaceListingsResource(http);
    this.matches = new MarketplaceMatchesResource(http);
    this.requests = new MarketplaceRequestsResource(http);
    this.negotiations = new MarketplaceNegotiationsResource(http);
    this.deals = new MarketplaceDealsResource(http);
  }

  /** `getMarketplaceSellerDelivery` — the seller's delivery of a marketplace order. */
  sellerDelivery(creatorId: string, orderRef: string, options?: CallOptions): Promise<ResponseBody<'getMarketplaceSellerDelivery'>> {
    return this.invoke('getMarketplaceSellerDelivery', { path: { creatorId, orderRef } }, callOptions(options));
  }

  /** `getMarketplaceWorkspace` — the seller workspace: orders, disputes, escrow, best sellers, slots (`states`). */
  workspace(creatorId: string, query?: QueryParams<'getMarketplaceWorkspace'>, options?: CallOptions): Promise<ResponseBody<'getMarketplaceWorkspace'>> {
    return this.invoke('getMarketplaceWorkspace', { path: { creatorId }, query }, callOptions(options));
  }

  /** `getMarketplaceWorkspaceCounts` — the seller workspace's badge counts. */
  workspaceCounts(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getMarketplaceWorkspaceCounts'>> {
    return this.invoke('getMarketplaceWorkspaceCounts', { path: { creatorId } }, callOptions(options));
  }
}
