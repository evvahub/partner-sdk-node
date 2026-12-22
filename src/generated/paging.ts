/* eslint-disable */
/**
 * GENERATED — do not edit. How every paged list operation of src/contract.ts pages, derived from the Partner API
 * OpenAPI document by scripts/monorepo/generate-openapi-types.mjs (`pagingTable`): CURSOR — the request parameter that
 * carries the cursor (`param`), the response field with the next one (`next`, null at the end), the items array and
 * the optional `hasMore`; OFFSET — `skip` / `take`, the items array and the optional `total`. `EvvaPartnerClient.iterate`
 * walks every one of them.
 */
export type PagingInfo =
  | { readonly style: 'cursor'; readonly param: string; readonly next: string; readonly items: string; readonly hasMore: string | null }
  | { readonly style: 'offset'; readonly skip: string; readonly take: string; readonly items: string; readonly total: string | null };

export const PAGING = {
  getFanList: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listBuyerInterest: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listContent: { style: 'offset', skip: 'skip', take: 'take', items: 'items', total: 'total' },
  listContentComments: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listConversationLinks: { style: 'cursor', param: 'before', next: 'nextCursor', items: 'items', hasMore: 'hasMore' },
  listConversationMedia: { style: 'cursor', param: 'before', next: 'nextCursor', items: 'items', hasMore: 'hasMore' },
  listConversations: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listCreatorOrderConversations: { style: 'offset', skip: 'skip', take: 'take', items: 'items', total: 'total' },
  listCreatorOrders: { style: 'offset', skip: 'skip', take: 'take', items: 'orders', total: 'total' },
  listEvents: { style: 'cursor', param: 'after', next: 'nextCursor', items: 'items', hasMore: 'hasMore' },
  listFans: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listMarketplaceDeals: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listMarketplaceInboxRequests: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listMarketplaceListings: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listMarketplaceNegotiations: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listMassMessages: { style: 'offset', skip: 'skip', take: 'take', items: 'items', total: 'total' },
  listMediaAlbumAssets: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listMediaAlbums: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listMediaAssetUsage: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listMediaAssets: { style: 'offset', skip: 'skip', take: 'take', items: 'items', total: 'total' },
  listMediaTags: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'items', hasMore: null },
  listMessages: { style: 'cursor', param: 'before', next: 'nextCursor', items: 'messages', hasMore: 'hasMore' },
  listMessagesAfter: { style: 'cursor', param: 'cursor', next: 'newer', items: 'messages', hasMore: null },
  listSubscribers: { style: 'offset', skip: 'skip', take: 'take', items: 'items', total: 'total' },
  searchConversationMessages: { style: 'cursor', param: 'before', next: 'nextCursor', items: 'items', hasMore: 'hasMore' },
  searchProviderAssets: { style: 'cursor', param: 'cursor', next: 'nextCursor', items: 'results', hasMore: null },
} as const satisfies Readonly<Record<string, PagingInfo>>;
