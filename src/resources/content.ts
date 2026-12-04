import type { CallOptions, QueryParams, RequestBody, ResponseBody } from '../operations.js';
import { waitFor } from '../poll.js';
import { Resource, callOptions } from './base.js';
import type { PollOptions } from './media.js';

/**
 * A creator's posts. Bodies and answers are typed from
 * openapi.yaml (`RequestBody<'createContent'>`, …). `deleteContent` and removing another person's comment are
 * CONDITIONAL: they may raise `ApprovalRequiredError` — re-send with `{approvalId}` once a person approved.
 */
export class ContentResource extends Resource {
  /** `listContent` — pages by `skip`/`take`; filters `status`, `scheduled`, `review`. */
  list(
    creatorId: string,
    options: QueryParams<'listContent'> & { readonly signal?: AbortSignal } = {}
  ): Promise<ResponseBody<'listContent'>> {
    const { signal, ...query } = options;
    return this.invoke('listContent', { path: { creatorId }, query }, signal === undefined ? {} : { signal });
  }

  /** `createContent` — idempotent by default (generated `Idempotency-Key`). */
  create(creatorId: string, input: RequestBody<'createContent'>, options?: CallOptions): Promise<ResponseBody<'createContent'>> {
    return this.invoke('createContent', { path: { creatorId }, body: input }, callOptions(options));
  }

  /** `getContent`. */
  get(creatorId: string, contentId: string, options?: CallOptions): Promise<ResponseBody<'getContent'>> {
    return this.invoke('getContent', { path: { creatorId, contentId } }, callOptions(options));
  }

  /** `updateContent` — idempotent by default. Publishing needs the creator's CONTENT_PUBLISH standing. */
  update(
    creatorId: string,
    contentId: string,
    input: RequestBody<'updateContent'>,
    options?: CallOptions
  ): Promise<ResponseBody<'updateContent'>> {
    return this.invoke('updateContent', { path: { creatorId, contentId }, body: input }, callOptions(options));
  }

  /** `deleteContent` — CONDITIONAL (`delete:content`). Attempted once. */
  delete(creatorId: string, contentId: string, options?: CallOptions): Promise<ResponseBody<'deleteContent'>> {
    return this.invoke('deleteContent', { path: { creatorId, contentId } }, callOptions(options));
  }

  /** `attachContentMedia` — attach a vault asset to a post (PUT). */
  attachMedia(
    creatorId: string,
    contentId: string,
    mediaAssetId: string,
    options?: CallOptions
  ): Promise<ResponseBody<'attachContentMedia'>> {
    return this.invoke('attachContentMedia', { path: { creatorId, contentId, mediaAssetId } }, callOptions(options));
  }

  /** `detachContentMedia` (204). */
  async detachMedia(creatorId: string, contentId: string, mediaAssetId: string, options?: CallOptions): Promise<void> {
    await this.invoke('detachContentMedia', { path: { creatorId, contentId, mediaAssetId } }, callOptions(options));
  }

  /** `listContentAttachments`. */
  attachments(creatorId: string, contentId: string, options?: CallOptions): Promise<ResponseBody<'listContentAttachments'>> {
    return this.invoke('listContentAttachments', { path: { creatorId, contentId } }, callOptions(options));
  }

  /** `reorderContentAttachments`. */
  reorderAttachments(
    creatorId: string,
    contentId: string,
    body: RequestBody<'reorderContentAttachments'>,
    options?: CallOptions
  ): Promise<ResponseBody<'reorderContentAttachments'>> {
    return this.invoke('reorderContentAttachments', { path: { creatorId, contentId }, body }, callOptions(options));
  }

  /** `scheduleContent` — publish at `scheduledAt` (the post may need review first: see the answer's `review`). */
  schedule(
    creatorId: string,
    contentId: string,
    body: RequestBody<'scheduleContent'>,
    options?: CallOptions
  ): Promise<ResponseBody<'scheduleContent'>> {
    return this.invoke('scheduleContent', { path: { creatorId, contentId }, body }, callOptions(options));
  }

  /** `unscheduleContent` (204). */
  async unschedule(creatorId: string, contentId: string, options?: CallOptions): Promise<void> {
    await this.invoke('unscheduleContent', { path: { creatorId, contentId } }, callOptions(options));
  }

  /**
   * Status waiter for SCHEDULED posts: polls `getContent` with backoff + full jitter until the post is no longer a
   * draft (`PUBLISHED` or `ARCHIVED`). Prefer the `content.published` / `content.retracted` events where you consume them.
   */
  waitUntilPublished(
    creatorId: string,
    contentId: string,
    options: PollOptions<ResponseBody<'getContent'>> = {}
  ): Promise<ResponseBody<'getContent'>> {
    return waitFor((signal) => this.get(creatorId, contentId, signal === undefined ? {} : { signal }), {
      ...options,
      until: (envelope) => {
        const status = contentStatusOf(envelope);
        return status !== undefined && status !== 'DRAFT';
      },
    });
  }

  /** `listContentComments` (`pageSize`, `cursor`). */
  comments(
    creatorId: string,
    contentId: string,
    query?: QueryParams<'listContentComments'>,
    options?: CallOptions
  ): Promise<ResponseBody<'listContentComments'>> {
    return this.invoke('listContentComments', { path: { creatorId, contentId }, query }, callOptions(options));
  }

  /** `replyToContentComment` — as the creator; idempotent by default. */
  replyToComment(
    creatorId: string,
    contentId: string,
    body: RequestBody<'replyToContentComment'>,
    options?: CallOptions
  ): Promise<ResponseBody<'replyToContentComment'>> {
    return this.invoke('replyToContentComment', { path: { creatorId, contentId }, body }, callOptions(options));
  }

  /**
   * `removeContentComment` — remove ANOTHER person's comment under the post. CONDITIONAL (`delete:comments`);
   * a repeat is a no-op (`changed: false`).
   */
  removeComment(creatorId: string, contentId: string, commentId: string, options?: CallOptions): Promise<ResponseBody<'removeContentComment'>> {
    return this.invoke('removeContentComment', { path: { creatorId, contentId, commentId } }, callOptions(options));
  }

  /** `deleteOwnContentComment` — delete the creator's OWN comment (`write:content`). */
  deleteOwnComment(creatorId: string, commentId: string, options?: CallOptions): Promise<ResponseBody<'deleteOwnContentComment'>> {
    return this.invoke('deleteOwnContentComment', { path: { creatorId, commentId } }, callOptions(options));
  }
}

/** The post's status from a `getContent` answer (`ContentItemEnvelope`), tolerant of the envelope's nesting. */
export function contentStatusOf(envelope: unknown): string | undefined {
  const record = envelope as { status?: unknown; item?: { status?: unknown }; content?: { status?: unknown } } | null;
  const status = record?.item?.status ?? record?.content?.status ?? record?.status;
  return typeof status === 'string' ? status : undefined;
}

/**
 * The creator's public profile. The handle is read-only for applications — key creators on `creatorId`;
 * `updateAccountProfile` accepts `handle` only when equal to the current one.
 */
export class ProfileResource extends Resource {
  /** `getAccountProfile`. */
  get(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getAccountProfile'>> {
    return this.invoke('getAccountProfile', { path: { creatorId } }, callOptions(options));
  }

  /** `updateAccountProfile` — attempted once (the route takes no key). */
  update(creatorId: string, input: RequestBody<'updateAccountProfile'>, options?: CallOptions): Promise<ResponseBody<'updateAccountProfile'>> {
    return this.invoke('updateAccountProfile', { path: { creatorId }, body: input }, callOptions(options));
  }
}

/**
 * The creator's storefront. Price fields need `money:storefront` (field-level, off by default); rotating the
 * public link is CONDITIONAL (`delete:storefront_link`).
 */
export class StorefrontResource extends Resource {
  /** `getStorefront`. */
  get(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getStorefront'>> {
    return this.invoke('getStorefront', { path: { creatorId } }, callOptions(options));
  }

  /** `updateStorefront` — idempotent by default; changing a tip amount or the currency may need a person's approval. */
  update(creatorId: string, body: RequestBody<'updateStorefront'>, options?: CallOptions): Promise<ResponseBody<'updateStorefront'>> {
    return this.invoke('updateStorefront', { path: { creatorId }, body }, callOptions(options));
  }

  /** `rotateStorefrontLink` — CONDITIONAL: the old link stops working. */
  rotateLink(creatorId: string, options?: CallOptions): Promise<ResponseBody<'rotateStorefrontLink'>> {
    return this.invoke('rotateStorefrontLink', { path: { creatorId } }, callOptions(options));
  }
}

/** The creator's subscription plan. A new price version is CONDITIONAL (`money:subscription`). */
export class SubscriptionPlanResource extends Resource {
  /** `getSubscriptionPlan`. */
  get(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getSubscriptionPlan'>> {
    return this.invoke('getSubscriptionPlan', { path: { creatorId } }, callOptions(options));
  }

  /** `createSubscriptionPlanVersion` — CONDITIONAL; idempotent by default (generated `Idempotency-Key`). */
  createVersion(
    creatorId: string,
    body: RequestBody<'createSubscriptionPlanVersion'>,
    options?: CallOptions
  ): Promise<ResponseBody<'createSubscriptionPlanVersion'>> {
    return this.invoke('createSubscriptionPlanVersion', { path: { creatorId }, body }, callOptions(options));
  }
}
