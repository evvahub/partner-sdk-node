import type { CallOptions, QueryParams, RequestBody, ResponseBody } from '../operations.js';
import { Resource, callOptions } from './base.js';

/**
 * saved replies (`message-templates`). A template used in a send is named by `templateRef` on
 * `messages.send({templateRef})`, which counts one use.
 */
export class TemplatesResource extends Resource {
  /** `listMessageTemplates` (`read:messages`). */
  list(creatorId: string, options?: CallOptions): Promise<ResponseBody<'listMessageTemplates'>> {
    return this.invoke('listMessageTemplates', { path: { creatorId } }, callOptions(options));
  }

  /** `createMessageTemplate` (`write:messages`) — idempotent by default (generated `Idempotency-Key`). */
  create(creatorId: string, body: RequestBody<'createMessageTemplate'>, options?: CallOptions): Promise<ResponseBody<'createMessageTemplate'>> {
    return this.invoke('createMessageTemplate', { path: { creatorId }, body }, callOptions(options));
  }

  /**
   * `updateMessageTemplate` — replace the template; idempotent by default. Setting `unlockPrice` may need a person's
   * approval (`ApprovalRequiredError`).
   */
  update(
    creatorId: string,
    templateRef: string,
    body: RequestBody<'updateMessageTemplate'>,
    options?: CallOptions
  ): Promise<ResponseBody<'updateMessageTemplate'>> {
    return this.invoke('updateMessageTemplate', { path: { creatorId, templateRef }, body }, callOptions(options));
  }

  /** `deleteMessageTemplate` (204). */
  async delete(creatorId: string, templateRef: string, options?: CallOptions): Promise<void> {
    await this.invoke('deleteMessageTemplate', { path: { creatorId, templateRef } }, callOptions(options));
  }
}

/**
 * The creator's fans. An application names a fan by its OWN pairwise `buyerRef` (the same value it reads on
 * conversations, orders and subscriber rows); the creator's internal fan references are never given to an
 * application and never accepted from one. A `buyerRef` that does not resolve for the application answers 404.
 */
export class FansResource extends Resource {
  /** `getFanCounts` — fan totals by segment (`read:subscribers`). */
  counts(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getFanCounts'>> {
    return this.invoke('getFanCounts', { path: { creatorId } }, callOptions(options));
  }

  /** `listFans` — the creator's fan directory, keyset-paged (`take`, `cursor`); spend only under `read:subscribers:spend`. */
  list(creatorId: string, query?: QueryParams<'listFans'>, options?: CallOptions): Promise<ResponseBody<'listFans'>> {
    return this.invoke('listFans', { path: { creatorId }, query }, callOptions(options));
  }

  /** `listTopFans` (`read:subscribers:spend`) — the biggest spenders, ranked by what each fan paid and kept paid. */
  top(creatorId: string, query?: QueryParams<'listTopFans'>, options?: CallOptions): Promise<ResponseBody<'listTopFans'>> {
    return this.invoke('listTopFans', { path: { creatorId }, query }, callOptions(options));
  }

  /** `getFanPresence` (`read:presence`) — which of up to 20 fans are online (`buyerRefs`: comma-separated). */
  presence(creatorId: string, query: QueryParams<'getFanPresence'>, options?: CallOptions): Promise<ResponseBody<'getFanPresence'>> {
    return this.invoke('getFanPresence', { path: { creatorId }, query }, callOptions(options));
  }

  /** `setFanNickname` — set (or, with `nickname: null`, clear) the creator's private label for a fan. */
  setNickname(creatorId: string, buyerRef: string, body: RequestBody<'setFanNickname'>, options?: CallOptions): Promise<ResponseBody<'setFanNickname'>> {
    return this.invoke('setFanNickname', { path: { creatorId, fanRef: buyerRef }, body }, callOptions(options));
  }

  /** `clearFanNickname` (idempotent). */
  clearNickname(creatorId: string, buyerRef: string, options?: CallOptions): Promise<ResponseBody<'clearFanNickname'>> {
    return this.invoke('clearFanNickname', { path: { creatorId, fanRef: buyerRef } }, callOptions(options));
  }

  /** `muteFan` — mutes the fan's unread and notifications for the creator; delivery is never affected (idempotent). */
  mute(creatorId: string, buyerRef: string, options?: CallOptions): Promise<ResponseBody<'muteFan'>> {
    return this.invoke('muteFan', { path: { creatorId, fanRef: buyerRef } }, callOptions(options));
  }

  /** `unmuteFan` (idempotent). */
  unmute(creatorId: string, buyerRef: string, options?: CallOptions): Promise<ResponseBody<'unmuteFan'>> {
    return this.invoke('unmuteFan', { path: { creatorId, fanRef: buyerRef } }, callOptions(options));
  }

  /** `getFanBlock` — the creator's account-level block state for a fan. */
  blockState(creatorId: string, buyerRef: string, options?: CallOptions): Promise<ResponseBody<'getFanBlock'>> {
    return this.invoke('getFanBlock', { path: { creatorId, fanRef: buyerRef } }, callOptions(options));
  }

  /**
   * `blockFan` — the creator's account-level block of a fan. CONDITIONAL (`write:blocks`): may raise
   * `ApprovalRequiredError`; re-send with `{approvalId}` once a person approved.
   */
  block(creatorId: string, buyerRef: string, options?: CallOptions): Promise<ResponseBody<'blockFan'>> {
    return this.invoke('blockFan', { path: { creatorId, fanRef: buyerRef } }, callOptions(options));
  }

  /** `unblockFan` — CONDITIONAL, as `block`. */
  unblock(creatorId: string, buyerRef: string, options?: CallOptions): Promise<ResponseBody<'unblockFan'>> {
    return this.invoke('unblockFan', { path: { creatorId, fanRef: buyerRef } }, callOptions(options));
  }

  /** `openFanConversation` — start (or return) the creator's thread with a fan. */
  openConversation(creatorId: string, buyerRef: string, options?: CallOptions): Promise<ResponseBody<'openFanConversation'>> {
    return this.invoke('openFanConversation', { path: { creatorId, fanRef: buyerRef } }, callOptions(options));
  }

  /** `listFanNotes` (`read:notes`) — the creator's private notes about one fan, newest first. */
  notes(creatorId: string, buyerRef: string, options?: CallOptions): Promise<ResponseBody<'listFanNotes'>> {
    return this.invoke('listFanNotes', { path: { creatorId, fanRef: buyerRef } }, callOptions(options));
  }

  /** `createFanNote` (`write:notes`) — idempotent by default (generated `Idempotency-Key`). */
  createNote(creatorId: string, buyerRef: string, body: RequestBody<'createFanNote'>, options?: CallOptions): Promise<ResponseBody<'createFanNote'>> {
    return this.invoke('createFanNote', { path: { creatorId, fanRef: buyerRef }, body }, callOptions(options));
  }

  /** `editFanNote` — replace a note's body (attempted once: the route takes no key). */
  editNote(
    creatorId: string,
    buyerRef: string,
    noteRef: string,
    body: RequestBody<'editFanNote'>,
    options?: CallOptions
  ): Promise<ResponseBody<'editFanNote'>> {
    return this.invoke('editFanNote', { path: { creatorId, fanRef: buyerRef, noteRef }, body }, callOptions(options));
  }

  /** `deleteFanNote` (204). */
  async deleteNote(creatorId: string, buyerRef: string, noteRef: string, options?: CallOptions): Promise<void> {
    await this.invoke('deleteFanNote', { path: { creatorId, fanRef: buyerRef, noteRef } }, callOptions(options));
  }

  /** `favouriteFanNote` — star a note (idempotent). */
  favouriteNote(creatorId: string, buyerRef: string, noteRef: string, options?: CallOptions): Promise<ResponseBody<'favouriteFanNote'>> {
    return this.invoke('favouriteFanNote', { path: { creatorId, fanRef: buyerRef, noteRef } }, callOptions(options));
  }

  /** `unfavouriteFanNote` — unstar a note (idempotent). */
  unfavouriteNote(creatorId: string, buyerRef: string, noteRef: string, options?: CallOptions): Promise<ResponseBody<'unfavouriteFanNote'>> {
    return this.invoke('unfavouriteFanNote', { path: { creatorId, fanRef: buyerRef, noteRef } }, callOptions(options));
  }
}

/** GIF/sticker providers: search, then import one result into the creator's vault to send it. */
export class ProviderAssetsResource extends Resource {
  /** `searchProviderAssets` (`provider`, `q`, `cursor`, `limit`). */
  search(creatorId: string, query: QueryParams<'searchProviderAssets'>, options?: CallOptions): Promise<ResponseBody<'searchProviderAssets'>> {
    return this.invoke('searchProviderAssets', { path: { creatorId }, query }, callOptions(options));
  }

  /** `importProviderAsset` — 200 when already imported, 202 while the import runs (poll `media.statuses`). */
  import(creatorId: string, body: RequestBody<'importProviderAsset'>, options?: CallOptions): Promise<ResponseBody<'importProviderAsset'>> {
    return this.invoke('importProviderAsset', { path: { creatorId }, body }, callOptions(options));
  }
}
