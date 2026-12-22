import { afterEach, describe, expect, it } from 'vitest';
import { EvvaPartnerClient, OPERATIONS, StaticTokenProvider, type Operation } from '../src/index.js';
import { sendJson, startMockHttp, type MockHttpServer } from './helpers/mockHttp.js';

/**
 * Every operation open to applications is in the SDK. This suite CALLS every operation of
 * the table through its PUBLIC resource method against a local mock and checks the request that left: method and path
 * (every placeholder filled), the Idempotency-Key policy of the operation, and that nothing else was hit. A table entry
 * without a public method, or a method that sends the wrong route, fails here.
 *
 * Path parameters are their own names (`creatorId` → "creatorId"), so the expected path is the template with the colons
 * removed; the workflow `revision` is the integer 3.
 */

let server: MockHttpServer | null = null;
afterEach(async () => {
  await server?.close();
  server = null;
});

const any = {} as never;
const C = 'creatorId';
const V = 'conversationId';

/** One call per operation, by operationId. */
const CALLS: Record<string, (evva: EvvaPartnerClient) => Promise<unknown>> = {
  // auth & discovery
  issueToken: async () => undefined, // exercised by the token provider tests (test/auth.test.ts)
  revokeToken: async () => undefined, // exercised by the token provider tests (test/auth.test.ts)
  getApplicationMe: (e) => e.app.me(),
  getApplicationCapabilities: (e) => e.app.capabilities(),
  listAccounts: (e) => e.accounts.list(),
  // inbox & messages
  listConversations: (e) => e.conversations.list(C),
  getBuyerContext: (e) => e.conversations.context(C, V),
  listMessages: (e) => e.messages.list(C, V),
  markConversationRead: (e) => e.conversations.markRead(C, V),
  sendMessage: (e) => e.messages.sendText(C, V, 'hi'),
  getMessageStatus: (e) => e.messages.status(C, V, 'messageId'),
  quotePaidMessage: (e) => e.paidMessages.quote(C, V, { price: { minor: 500 }, attachments: [{ mediaAssetId: 'a' }] }),
  quoteCreatorPaidPrice: (e) => e.paidMessages.quoteCreatorPrice(C, { price: { minor: 500 }, attachments: [{ mediaAssetId: 'a' }] }),
  sendPaidMessage: (e) => e.paidMessages.send(C, V, { price: { minor: 500 }, attachments: [{ mediaAssetId: 'a' }] }),
  getConversationLease: (e) => e.leases.get(C, V),
  manageConversationLease: (e) => e.leases.release(C, V, '7'),
  handoffConversation: (e) => e.leases.handoff(C, V),
  getMessageWindow: (e) => e.messages.window(C, V, { anchor: 'm' } as never),
  listMessagesAfter: (e) => e.messages.after(C, V, { cursor: 'c' }),
  listConversationMedia: (e) => e.conversations.media(C, V),
  searchConversationMessages: (e) => e.messages.search(C, V, { q: 'x' } as never),
  listConversationLinks: (e) => e.conversations.links(C, V),
  editMessage: (e) => e.messages.edit(C, V, 'messageId', any),
  retractMessage: (e) => e.messages.retract(C, V, 'messageId'),
  toggleMessageReaction: (e) => e.messages.react(C, V, 'messageId', any),
  reportMessage: (e) => e.messages.report(C, V, 'messageId', any),
  pinMessage: (e) => e.conversations.pinMessage(C, V, { messageRef: 'm' }),
  unpinMessage: (e) => e.conversations.unpinMessage(C, V),
  archiveConversation: (e) => e.conversations.archive(C, V),
  unarchiveConversation: (e) => e.conversations.unarchive(C, V),
  getUnreadCount: (e) => e.conversations.unreadCount(C),
  listPinnedConversations: (e) => e.conversations.pinned(C),
  getConversationTriage: (e) => e.conversations.triage(C, { ids: 'a,b' } as never),
  getConversationBlock: (e) => e.conversations.blockState(C, V),
  blockConversationCounterpart: (e) => e.conversations.block(C, V),
  unblockConversationCounterpart: (e) => e.conversations.unblock(C, V),
  blockFan: (e) => e.fans.block(C, 'fanRef'),
  unblockFan: (e) => e.fans.unblock(C, 'fanRef'),
  // inbox organisation
  getConversationPresence: (e) => e.conversations.presence(C, V),
  listConversationPresence: (e) => e.conversations.presenceOf(C, { conversationIds: 'a,b' }),
  listConversationSpend: (e) => e.conversations.spend(C, { ids: 'a,b' }),
  setConversationTriageMark: (e) => e.conversations.setTriageMark(C, V, 'mark'),
  clearConversationTriageMark: (e) => e.conversations.clearTriageMark(C, V, 'mark'),
  snoozeConversation: (e) => e.conversations.snooze(C, V, { until: '2030-01-01T00:00:00.000Z' }),
  unsnoozeConversation: (e) => e.conversations.unsnooze(C, V),
  setConversationNickname: (e) => e.conversations.setNickname(C, V, { nickname: 'VIP' }),
  muteConversationFan: (e) => e.conversations.muteFan(C, V),
  unmuteConversationFan: (e) => e.conversations.unmuteFan(C, V),
  // fan directory and notes (the `fanRef` path segment carries the application's buyerRef)
  listFans: (e) => e.fans.list(C),
  listTopFans: (e) => e.fans.top(C),
  getFanPresence: (e) => e.fans.presence(C, { buyerRefs: 'b1,b2' }),
  setFanNickname: (e) => e.fans.setNickname(C, 'fanRef', { nickname: 'VIP' }),
  clearFanNickname: (e) => e.fans.clearNickname(C, 'fanRef'),
  muteFan: (e) => e.fans.mute(C, 'fanRef'),
  unmuteFan: (e) => e.fans.unmute(C, 'fanRef'),
  getFanBlock: (e) => e.fans.blockState(C, 'fanRef'),
  openFanConversation: (e) => e.fans.openConversation(C, 'fanRef'),
  listFanNotes: (e) => e.fans.notes(C, 'fanRef'),
  createFanNote: (e) => e.fans.createNote(C, 'fanRef', { body: 'likes cats' }),
  editFanNote: (e) => e.fans.editNote(C, 'fanRef', 'noteRef', { body: 'likes dogs' }),
  deleteFanNote: (e) => e.fans.deleteNote(C, 'fanRef', 'noteRef'),
  favouriteFanNote: (e) => e.fans.favouriteNote(C, 'fanRef', 'noteRef'),
  unfavouriteFanNote: (e) => e.fans.unfavouriteNote(C, 'fanRef', 'noteRef'),
  getFanCounts: (e) => e.fans.counts(C),
  searchProviderAssets: (e) => e.media.providerAssets.search(C, any),
  importProviderAsset: (e) => e.media.providerAssets.import(C, any),
  listMessageTemplates: (e) => e.templates.list(C),
  createMessageTemplate: (e) => e.templates.create(C, any),
  updateMessageTemplate: (e) => e.templates.update(C, 'templateRef', any),
  deleteMessageTemplate: (e) => e.templates.delete(C, 'templateRef'),
  bulkSendMessages: (e) => e.bulk.sendMessages([{ creatorId: C, conversationId: V, text: 'hi' }]),
  // subscribers & fan lists
  listSubscribers: (e) => e.subscribers.list(C),
  listFanLists: (e) => e.subscribers.fanLists(C),
  getFanList: (e) => e.subscribers.fanList(C, 'listKey'),
  addFanListMembers: (e) => e.subscribers.addFanListMembers(C, 'listKey', { buyerRefs: ['b1'] }),
  removeFanListMembers: (e) => e.subscribers.removeFanListMembers(C, 'listKey', { buyerRefs: ['b1'] }),
  createFanList: (e) => e.subscribers.createFanList(C, { name: 'VIP' }),
  renameFanList: (e) => e.subscribers.renameFanList(C, 'listKey', { name: 'VIP' }),
  deleteFanList: (e) => e.subscribers.deleteFanList(C, 'listKey'),
  // mass messages & automations
  listMassMessages: (e) => e.massMessages.list(C),
  createMassMessage: (e) => e.massMessages.create(C, any),
  getMassMessage: (e) => e.massMessages.get(C, 'mid'),
  updateMassMessage: (e) => e.massMessages.update(C, 'mid', any),
  queueMassMessage: (e) => e.massMessages.queue(C, 'mid'),
  cancelMassMessage: (e) => e.massMessages.cancel(C, 'mid'),
  getMassMessageOpens: (e) => e.massMessages.opens(C, 'mid'),
  getMassMessageInsights: (e) => e.massMessages.insights(C),
  listMessageAutomations: (e) => e.automations.list(C),
  getMessageAutomation: (e) => e.automations.get(C, 'trigger' as never),
  upsertMessageAutomation: (e) => e.automations.put(C, 'trigger' as never, any),
  deleteMessageAutomation: (e) => e.automations.delete(C, 'trigger' as never),
  listMessageAutomationHistory: (e) => e.automations.history(C, 'trigger' as never),
  getIceBreaker: (e) => e.automations.getIceBreaker(C),
  upsertIceBreaker: (e) => e.automations.putIceBreaker(C, any),
  deleteIceBreaker: (e) => e.automations.deleteIceBreaker(C),
  // media
  listMediaAssets: (e) => e.media.list(C),
  createUploadSession: (e) => e.media.createUpload(C, { kind: 'image', mimeType: 'image/png', sizeBytes: 1, sha256: 'a'.repeat(64) }),
  finalizeUploadSession: (e) => e.media.finalizeUpload(C, 'uploadSessionId'),
  signUploadParts: (e) => e.media.signUploadParts(C, 'uploadSessionId', any),
  abortUploadSession: (e) => e.media.abortUpload(C, 'uploadSessionId'),
  getMediaAsset: (e) => e.media.get(C, 'mediaAssetId'),
  deleteMediaAsset: (e) => e.media.delete(C, 'mediaAssetId'),
  archiveMediaAsset: (e) => e.media.archive(C, 'mediaAssetId'),
  restoreMediaAsset: (e) => e.media.restore(C, 'mediaAssetId'),
  createMediaFetchGrant: (e) => e.media.fetchGrant(C, 'mediaAssetId', { role: 'preview' }),
  fetchMediaAssetBytes: (e) => e.media.downloadBytes(C, 'mediaAssetId', 'g1'),
  getMediaStorage: (e) => e.media.storage(C),
  getMediaAssetStatuses: (e) => e.media.statuses(C, ['a', 'b']),
  listMediaAssetUsage: (e) => e.media.usage(C, 'mediaAssetId', { kind: 'message' } as never),
  setMediaAssetAskingPrice: (e) => e.media.setAskingPrice(C, 'mediaAssetId', any),
  getMediaAssetMaturity: (e) => e.media.maturity(C, 'mediaAssetId'),
  listMediaAssetTags: (e) => e.media.assetTags(C, 'mediaAssetId'),
  assignMediaAssetTag: (e) => e.media.tagAsset(C, 'mediaAssetId', 'tagId'),
  unassignMediaAssetTag: (e) => e.media.untagAsset(C, 'mediaAssetId', 'tagId'),
  listMediaAlbums: (e) => e.media.albums.list(C),
  createMediaAlbum: (e) => e.media.albums.create(C, any),
  getMediaAlbum: (e) => e.media.albums.get(C, 'albumId'),
  updateMediaAlbum: (e) => e.media.albums.update(C, 'albumId', any),
  deleteMediaAlbum: (e) => e.media.albums.delete(C, 'albumId'),
  archiveMediaAlbum: (e) => e.media.albums.archive(C, 'albumId'),
  restoreMediaAlbum: (e) => e.media.albums.restore(C, 'albumId'),
  listMediaAlbumAssets: (e) => e.media.albums.assets(C, 'albumId'),
  addMediaAlbumAsset: (e) => e.media.albums.addAsset(C, 'albumId', 'mediaAssetId'),
  removeMediaAlbumAsset: (e) => e.media.albums.removeAsset(C, 'albumId', 'mediaAssetId'),
  listMediaTags: (e) => e.media.tags.list(C),
  createMediaTag: (e) => e.media.tags.create(C, any),
  renameMediaTag: (e) => e.media.tags.rename(C, 'tagId', any),
  deleteMediaTag: (e) => e.media.tags.delete(C, 'tagId'),
  // content, profile, storefront, plan
  getAccountProfile: (e) => e.profile.get(C),
  updateAccountProfile: (e) => e.profile.update(C, any),
  listContent: (e) => e.content.list(C),
  createContent: (e) => e.content.create(C, any),
  getContent: (e) => e.content.get(C, 'contentId'),
  updateContent: (e) => e.content.update(C, 'contentId', any),
  deleteContent: (e) => e.content.delete(C, 'contentId'),
  attachContentMedia: (e) => e.content.attachMedia(C, 'contentId', 'mediaAssetId'),
  detachContentMedia: (e) => e.content.detachMedia(C, 'contentId', 'mediaAssetId'),
  listContentAttachments: (e) => e.content.attachments(C, 'contentId'),
  reorderContentAttachments: (e) => e.content.reorderAttachments(C, 'contentId', any),
  scheduleContent: (e) => e.content.schedule(C, 'contentId', any),
  unscheduleContent: (e) => e.content.unschedule(C, 'contentId'),
  listContentComments: (e) => e.content.comments(C, 'contentId'),
  replyToContentComment: (e) => e.content.replyToComment(C, 'contentId', any),
  removeContentComment: (e) => e.content.removeComment(C, 'contentId', 'commentId'),
  deleteOwnContentComment: (e) => e.content.deleteOwnComment(C, 'commentId'),
  getStorefront: (e) => e.storefront.get(C),
  updateStorefront: (e) => e.storefront.update(C, any),
  rotateStorefrontLink: (e) => e.storefront.rotateLink(C),
  getSubscriptionPlan: (e) => e.subscriptionPlan.get(C),
  createSubscriptionPlanVersion: (e) => e.subscriptionPlan.createVersion(C, any),
  // analytics & links
  getEconomicsTerms: (e) => e.analytics.economicsTerms(C),
  getInsights: (e) => e.analytics.insights(C),
  listInsightsFeed: (e) => e.analytics.insightsFeed(C),
  getSalesSummary: (e) => e.analytics.salesSummary(C),
  getSubscriberCount: (e) => e.analytics.subscriberCount(C),
  getEarningsGoal: (e) => e.analytics.earningsGoal(C),
  setEarningsGoal: (e) => e.analytics.setEarningsGoal(C, any),
  resetEarningsGoal: (e) => e.analytics.resetEarningsGoal(C),
  getAccountHealth: (e) => e.analytics.accountHealth(C),
  listMarketingLinks: (e) => e.links.list(C),
  createMarketingLink: (e) => e.links.create(C, any),
  getMarketingLink: (e) => e.links.get(C, 'ref'),
  updateMarketingLink: (e) => e.links.update(C, 'ref', any),
  // marketplace
  listMarketplaceListings: (e) => e.marketplace.listings.list(C),
  createMarketplaceListing: (e) => e.marketplace.listings.create(C, any),
  getMarketplaceListing: (e) => e.marketplace.listings.get(C, 'listingRef'),
  updateMarketplaceListingTerms: (e) => e.marketplace.listings.updateTerms(C, 'listingRef', any),
  updateMarketplaceListingPresentation: (e) => e.marketplace.listings.updatePresentation(C, 'listingRef', any),
  getMarketplaceListingOffer: (e) => e.marketplace.listings.offer(C, 'listingRef'),
  replaceMarketplaceListingOffer: (e) => e.marketplace.listings.replaceOffer(C, 'listingRef', any),
  getMarketplaceListingSamples: (e) => e.marketplace.listings.samples(C, 'listingRef'),
  replaceMarketplaceListingSamples: (e) => e.marketplace.listings.replaceSamples(C, 'listingRef', any),
  setMarketplaceListingCover: (e) => e.marketplace.listings.setCover(C, 'listingRef', any),
  publishMarketplaceListing: (e) => e.marketplace.listings.publish(C, 'listingRef', { expectedVersion: '1' }),
  pauseMarketplaceListing: (e) => e.marketplace.listings.pause(C, 'listingRef', { expectedVersion: '1' }),
  archiveMarketplaceListing: (e) => e.marketplace.listings.archive(C, 'listingRef', { expectedVersion: '1' }),
  listMarketplaceMatches: (e) => e.marketplace.matches.list(C),
  getMarketplaceMatch: (e) => e.marketplace.matches.get(C, 'matchRef'),
  acceptMarketplaceMatch: (e) => e.marketplace.matches.accept(C, 'matchRef'),
  declineMarketplaceMatch: (e) => e.marketplace.matches.decline(C, 'matchRef'),
  openMarketplaceNegotiation: (e) => e.marketplace.negotiations.open(C, any),
  counterMarketplaceNegotiation: (e) => e.marketplace.negotiations.counter(C, 'proposalRef', any),
  acceptMarketplaceNegotiation: (e) => e.marketplace.negotiations.accept(C, 'proposalRef', any),
  withdrawMarketplaceNegotiation: (e) => e.marketplace.negotiations.withdraw(C, 'proposalRef', any),
  listMarketplaceNegotiationSummaries: (e) => e.marketplace.negotiations.summaries(C, { proposals: 'p' }),
  listMarketplaceNegotiations: (e) => e.marketplace.negotiations.list(C),
  getMarketplaceNegotiation: (e) => e.marketplace.negotiations.get(C, 'proposalRef'),
  listMarketplaceNegotiationOffers: (e) => e.marketplace.negotiations.offers(C, 'proposalRef'),
  declineMarketplaceNegotiation: (e) => e.marketplace.negotiations.decline(C, 'proposalRef', any),
  listMarketplaceInboxRequests: (e) => e.marketplace.requests.list(C),
  getMarketplaceInboxRequest: (e) => e.marketplace.requests.get(C, 'requestRef'),
  declineMarketplaceInboxRequest: (e) => e.marketplace.requests.decline(C, 'requestRef', any),
  listMarketplaceDeals: (e) => e.marketplace.deals.list(C),
  getMarketplaceDeal: (e) => e.marketplace.deals.get(C, 'dealRef'),
  getMarketplaceWorkspace: (e) => e.marketplace.workspace(C),
  recordMarketplaceDeal: (e) => e.marketplace.deals.record(C, any),
  getMarketplaceDealOrder: (e) => e.marketplace.deals.order(C, 'dealRef'),
  getMarketplaceSellerDelivery: (e) => e.marketplace.sellerDelivery(C, 'orderRef'),
  getMarketplaceWorkspaceCounts: (e) => e.marketplace.workspaceCounts(C),
  // AI
  listAiStudioPresets: (e) => e.ai.studio.presets(C),
  createAiStudioImage: (e) => e.ai.studio.createImage(C, any),
  rerollAiStudioImage: (e) => e.ai.studio.reroll(C, 'generationRef'),
  varyAiStudioImage: (e) => e.ai.studio.vary(C, 'generationRef', any),
  cancelAiStudioImage: (e) => e.ai.studio.cancel(C, 'generationRef'),
  getAiStudioImage: (e) => e.ai.studio.get(C, 'generationRef'),
  getAiStudioImageFamily: (e) => e.ai.studio.family(C, 'generationRef'),
  listAiWorkflows: (e) => e.ai.workflows.list(C),
  createAiWorkflow: (e) => e.ai.workflows.create(C, any),
  remixAiWorkflow: (e) => e.ai.workflows.remix(C, any),
  getAiWorkflow: (e) => e.ai.workflows.get(C, 'workflowRef'),
  getAiWorkflowRevision: (e) => e.ai.workflows.revision(C, 'workflowRef', 3),
  publishAiWorkflowRevision: (e) => e.ai.workflows.publishRevision(C, 'workflowRef', any),
  listAiWorkflowRuns: (e) => e.ai.workflows.runs(C),
  startAiWorkflowRun: (e) => e.ai.workflows.startRun(C, any),
  getAiWorkflowRun: (e) => e.ai.workflows.getRun(C, 'runRef'),
  rerunAiWorkflowRun: (e) => e.ai.workflows.rerun(C, 'runRef'),
  submitAiCopilotTurn: (e) => e.ai.copilot.submitTurn(C, any),
  getAiCopilotTurn: (e) => e.ai.copilot.turn(C, 'turnRef'),
  approveAiCopilotProposal: (e) => e.ai.copilot.approveProposal(C, 'proposalRef'),
  rejectAiCopilotProposal: (e) => e.ai.copilot.rejectProposal(C, 'proposalRef'),
  submitAiVoice: (e) => e.ai.copilot.submitVoice(C, any),
  createAiFanReplySuggestion: (e) => e.ai.fanReplies.suggest(C, any),
  getAiFanReplySuggestion: (e) => e.ai.fanReplies.getSuggestion(C, 'suggestionRef'),
  sendAiFanReply: (e) => e.ai.fanReplies.send(C, any),
  getAiAutomationCapabilities: (e) => e.ai.automations.capabilities(C),
  listAiAutomationRuns: (e) => e.ai.automations.runs(C),
  getAiAutomationRun: (e) => e.ai.automations.getRun(C, 'runRef'),
  cancelAiAutomationRun: (e) => e.ai.automations.cancelRun(C, 'runRef'),
  listAiAutomations: (e) => e.ai.automations.list(C),
  createAiAutomation: (e) => e.ai.automations.create(C, any),
  getAiAutomation: (e) => e.ai.automations.get(C, 'automationRef'),
  publishAiAutomationRevision: (e) => e.ai.automations.publishRevision(C, 'automationRef', any),
  setAiAutomationState: (e) => e.ai.automations.setState(C, 'automationRef', any),
  listAiAutomationRunsFor: (e) => e.ai.automations.runsFor(C, 'automationRef'),
  runAiAutomationNow: (e) => e.ai.automations.runNow(C, 'automationRef', any),
  getAiAutomationProjection: (e) => e.ai.automations.projection(C, 'automationRef'),
  listAiAutomationEvents: (e) => e.ai.automations.events(C, 'automationRef'),
  getAiIdentityMinimal: (e) => e.ai.identity(C),
  // orders
  listCreatorOrders: (e) => e.orders.list(C),
  getCreatorOrder: (e) => e.orders.get(C, 'orderId'),
  listCreatorRefundRequests: (e) => e.orders.refundRequests(C),
  getCreatorOrderClaims: (e) => e.orders.claims(C, 'orderId'),
  respondToCreatorOrderClaim: (e) => e.orders.respondToClaim(C, 'orderId', 'claimRef', any),
  deliverCreatorOrder: (e) => e.orders.deliver(C, 'orderId', any),
  acknowledgeCreatorOrder: (e) => e.orders.acknowledge(C, 'orderId'),
  listCreatorOrderConversations: (e) => e.orders.conversations(C),
  listCreatorOrderCounterparts: (e) => e.orders.counterparts(C, { orders: 'o1,o2' }),
  markCreatorOrderConversationRead: (e) => e.orders.markConversationRead(C, V),
  getCreatorOrderThread: (e) => e.orders.thread(C, 'orderId'),
  sendCreatorOrderMessage: (e) => e.orders.sendMessage(C, 'orderId', any),
  // sandbox
  simulateSandboxMessage: (e) => e.sandbox.simulateMessage(C, { text: 'hello' }),
  simulateSandboxPpvUnlock: (e) => e.sandbox.simulatePpvUnlock(C, { messageId: 'm1' }),
  simulateSandboxTip: (e) => e.sandbox.simulateTip(C),
  simulateSandboxSubscription: (e) => e.sandbox.simulateSubscription(C),
  simulateSandboxOrder: (e) => e.sandbox.simulateOrder(C),
  simulateSandboxInterest: (e) => e.sandbox.simulateInterest(C, { signal: 'content_liked', contentId: 'contentId' }),
  // buyer interest and first contact (the `buyerRef` path segment carries the application's buyerRef)
  listBuyerInterest: (e) => e.buyerInterest.list(C),
  getBuyerInterest: (e) => e.buyerInterest.get(C, 'buyerRef'),
  openBuyerConversation: (e) => e.buyerInterest.openConversation(C, 'buyerRef'),
  // events
  listEvents: (e) => e.events.list(),
  getEventCheckpoint: (e) => e.events.getCheckpoint('workers'),
  commitEventCheckpoint: (e) => e.events.commitCheckpoint({ consumer: 'workers', cursor: 'c1', fencingToken: '7' }),
};

/** The two OAuth endpoints are called by the token provider, never by a resource; their tests live in auth.test.ts. */
const TOKEN_ENDPOINTS = new Set(['issueToken', 'revokeToken']);
const table = Object.values(OPERATIONS as Record<string, Operation>);

describe('coverage: every table operation is reachable through a public method', () => {
  it('there is exactly one call per operation of the table', () => {
    expect(Object.keys(CALLS).sort()).toEqual(table.map((op) => op.operationId).sort());
  });

  it('each call sends its operation: method, every placeholder filled, the operation\'s Idempotency-Key policy', async () => {
    server = await startMockHttp((req, res) => {
      if (req.path.endsWith('/bytes')) {
        res.writeHead(200, { 'content-type': 'application/octet-stream' });
        res.end(Buffer.from([1, 2, 3]));
        return;
      }
      // A body every read path accepts (pages, documents, statuses).
      sendJson(res, 200, { items: [], messages: [], hasMore: false, nextCursor: null, assets: [], message: { id: 'm' } });
    });
    const evva = new EvvaPartnerClient({ baseUrl: server.url, tokenProvider: new StaticTokenProvider('evpa_test_cov') });
    const problems: string[] = [];
    for (const op of table) {
      if (TOKEN_ENDPOINTS.has(op.operationId)) continue;
      const before = server.requests.length;
      try {
        const result = await CALLS[op.operationId]!(evva);
        if (result instanceof Response) await result.arrayBuffer();
      } catch (error) {
        problems.push(`${op.operationId}: threw ${String(error)}`);
        continue;
      }
      const sent = server.requests.slice(before);
      const expectedPath = op.path.replace(/:([A-Za-z]+)/gu, (_m, name: string) => (name === 'revision' ? '3' : name));
      if (sent.length !== 1) {
        problems.push(`${op.operationId}: ${sent.length} requests`);
        continue;
      }
      const req = sent[0]!;
      if (req.method !== op.method || req.path !== expectedPath) problems.push(`${op.operationId}: sent ${req.method} ${req.path}, expected ${op.method} ${expectedPath}`);
      const key = req.headers['idempotency-key'];
      const keyed = op.idempotency !== 'none';
      // Hand-written flows keep their documented keys: the upload steps (create/finalize, replay-safe server-side), the
      // lease renew/release (idempotent by token) and the checkpoint commit (idempotent by cursor + token).
      const documentedExceptions = new Set(['createUploadSession', 'finalizeUploadSession', 'manageConversationLease', 'commitEventCheckpoint']);
      if (op.method !== 'GET' && keyed && typeof key !== 'string') problems.push(`${op.operationId}: no Idempotency-Key on a keyed route`);
      if (op.method !== 'GET' && !keyed && key !== undefined && !documentedExceptions.has(op.operationId)) {
        problems.push(`${op.operationId}: Idempotency-Key sent to a route that declares none`);
      }
      if (req.headers.authorization !== 'Bearer evpa_test_cov') problems.push(`${op.operationId}: no bearer`);
    }
    expect(problems).toEqual([]);
    // Every operation except the two OAuth endpoints was sent exactly once.
    expect(server.requests).toHaveLength(table.length - TOKEN_ENDPOINTS.size);
  });

  it('the generic typed call reaches any operation by operationId', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { items: [], nextCursor: null }));
    const evva = new EvvaPartnerClient({ baseUrl: server.url, tokenProvider: new StaticTokenProvider('evpa_test_cov') });
    await evva.call('listMediaAlbums', { path: { creatorId: 'c 1' }, query: { limit: 5 } });
    await evva.call('getAiWorkflowRevision', { path: { creatorId: 'c1', workflowRef: 'w1', revision: 2 } });
    expect(server.requests.map((r) => `${r.method} ${r.path}?${r.query.toString()}`)).toEqual([
      'GET /partner/v1/accounts/c%201/media/albums?limit=5',
      'GET /partner/v1/accounts/c1/ai/workflows/w1/revisions/2?',
    ]);
    await expect(evva.call('nope' as never, { path: {} } as never)).rejects.toThrow(/unknown operation/);
  });
});
