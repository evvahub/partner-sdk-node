import { createHash } from 'node:crypto';
import { BULK_MAX_ITEMS, BODY_FIELDS, OPERATIONS, pathFor, type Authorship } from '../contract.js';
import type { CallOptions, OperationId, PathParams, QueryParams, RequestBody, ResponseBody } from '../operations.js';
import { Paginator, toPage, type Page } from '../pagination.js';
import type { BulkMessageItem, BulkResult } from '../types.js';
import { Resource, authorshipDeclaration, callOptions, clampLimit, withAuthorship } from './base.js';

type Json = Record<string, unknown>;

/** One active subscriber row of `listSubscribers`. */
export type Subscriber = ResponseBody<'listSubscribers'>['items'][number];

/** A message automation's trigger: `TIP_RECEIVED`, `SUBSCRIPTION_ENDED`, … */
export type AutomationTrigger = PathParams<'getMessageAutomation'>['trigger'];

/**
 * Mass messages (`read:mass_messages` / `write:mass_messages`, and `write:messages:automated` for what an
 * application sends as the creator). A PRICED campaign is metered per recipient against the agency's automatic
 * limit, and may need a person's approval. Fans receive the
 * creator's broadcast — no AI or partner marker.
 */
export class MassMessagesResource extends Resource {
  /** `listMassMessages` — pages by `skip`/`take`. */
  list(
    creatorId: string,
    options: QueryParams<'listMassMessages'> & { readonly signal?: AbortSignal } = {}
  ): Promise<ResponseBody<'listMassMessages'>> {
    const { signal, ...query } = options;
    return this.invoke('listMassMessages', { path: { creatorId }, query }, signal === undefined ? {} : { signal });
  }

  /**
   * `createMassMessage` — a draft; idempotent by default (generated `Idempotency-Key`). Declares `authorship`
   * (`AI_AUTOMATED` unless the input names an operator's authorship with `operatorRef`).
   */
  async create(creatorId: string, input: RequestBody<'createMassMessage'>, options?: CallOptions): Promise<ResponseBody<'createMassMessage'>> {
    return this.invoke('createMassMessage', { path: { creatorId }, body: withAuthorship(input) }, callOptions(options));
  }

  /** `getMassMessage`. */
  get(creatorId: string, massMessageId: string, options?: CallOptions): Promise<ResponseBody<'getMassMessage'>> {
    return this.invoke('getMassMessage', { path: { creatorId, mid: massMessageId } }, callOptions(options));
  }

  /** `updateMassMessage` — the whole-row replace of a draft (attempted once: the route takes no key). */
  async update(
    creatorId: string,
    massMessageId: string,
    input: RequestBody<'updateMassMessage'>,
    options?: CallOptions
  ): Promise<ResponseBody<'updateMassMessage'>> {
    return this.invoke('updateMassMessage', { path: { creatorId, mid: massMessageId }, body: withAuthorship(input) }, callOptions(options));
  }

  /**
   * `queueMassMessage` — start delivery; idempotent by default. Declares who presses send: `AI_AUTOMATED` by default, or
   * an operator's authorship with `operatorRef`.
   */
  async queue(
    creatorId: string,
    massMessageId: string,
    options?: CallOptions & { readonly authorship?: Authorship; readonly operatorRef?: string }
  ): Promise<ResponseBody<'queueMassMessage'>> {
    const body = authorshipDeclaration(options?.authorship, options?.operatorRef) as RequestBody<'queueMassMessage'>;
    return this.invoke('queueMassMessage', { path: { creatorId, mid: massMessageId }, body }, callOptions(options));
  }

  /** `cancelMassMessage`; idempotent by default. */
  cancel(creatorId: string, massMessageId: string, options?: CallOptions): Promise<ResponseBody<'cancelMassMessage'>> {
    return this.invoke('cancelMassMessage', { path: { creatorId, mid: massMessageId } }, callOptions(options));
  }

  /** `getMassMessageOpens` — who opened it, as the creator sees it. */
  opens(creatorId: string, massMessageId: string, options?: CallOptions): Promise<ResponseBody<'getMassMessageOpens'>> {
    return this.invoke('getMassMessageOpens', { path: { creatorId, mid: massMessageId } }, callOptions(options));
  }

  /** `getMassMessageInsights` (`range`). */
  insights(creatorId: string, query?: QueryParams<'getMassMessageInsights'>, options?: CallOptions): Promise<ResponseBody<'getMassMessageInsights'>> {
    return this.invoke('getMassMessageInsights', { path: { creatorId }, query }, callOptions(options));
  }
}

/** A request body whose `authorship` the SDK declares (`AI_AUTOMATED` unless an operator's authorship is named). */
export type DeclaredBody<Id extends OperationId> = Omit<RequestBody<Id>, 'authorship' | 'operatorRef'> & {
  readonly authorship?: Authorship;
  readonly operatorRef?: string;
};

/**
 * Message automations and the ice-breaker (`read:automations` / `write:automations`, `read:ice_breaker` /
 * `write:ice_breaker`). A rule or ice-breaker an application writes sends messages as the creator later, so the upserts
 * DECLARE its authorship like a send: `AI_AUTOMATED` by default (needs `write:messages:automated`), or
 * `HUMAN_AUTHORED` / `AI_DRAFTED_HUMAN_SENT` with the operator's `operatorRef`. Both may need a person's approval.
 */
export class AutomationsResource extends Resource {
  /** `listMessageAutomations`. */
  list(creatorId: string, options?: CallOptions): Promise<ResponseBody<'listMessageAutomations'>> {
    return this.invoke('listMessageAutomations', { path: { creatorId } }, callOptions(options));
  }

  /** `getMessageAutomation`. */
  get(creatorId: string, trigger: AutomationTrigger, options?: CallOptions): Promise<ResponseBody<'getMessageAutomation'>> {
    return this.invoke('getMessageAutomation', { path: { creatorId, trigger } }, callOptions(options));
  }

  /** `upsertMessageAutomation` — creates or replaces the rule for `trigger`, with its authorship declared. */
  async put(
    creatorId: string,
    trigger: AutomationTrigger,
    config: DeclaredBody<'upsertMessageAutomation'>,
    options?: CallOptions
  ): Promise<ResponseBody<'upsertMessageAutomation'>> {
    const body = withAuthorship(config) as unknown as RequestBody<'upsertMessageAutomation'>;
    return this.invoke('upsertMessageAutomation', { path: { creatorId, trigger }, body }, callOptions(options));
  }

  /** `deleteMessageAutomation`. */
  async delete(creatorId: string, trigger: AutomationTrigger, options?: CallOptions): Promise<void> {
    await this.invoke('deleteMessageAutomation', { path: { creatorId, trigger } }, callOptions(options));
  }

  /**
   * `listMessageAutomationHistory` — one trigger's run history. The route answers one document (no paging parameters);
   * `toPage` reads it as a single page.
   */
  async history(creatorId: string, trigger: AutomationTrigger, options: CallOptions = {}): Promise<Page<Json>> {
    const data = await this.invoke('listMessageAutomationHistory', { path: { creatorId, trigger } }, callOptions(options));
    return toPage<Json>(data);
  }

  /** `getIceBreaker`. */
  getIceBreaker(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getIceBreaker'>> {
    return this.invoke('getIceBreaker', { path: { creatorId } }, callOptions(options));
  }

  /** `upsertIceBreaker` — creates or replaces the ice-breaker, with its authorship declared. */
  async putIceBreaker(creatorId: string, config: DeclaredBody<'upsertIceBreaker'>, options?: CallOptions): Promise<ResponseBody<'upsertIceBreaker'>> {
    const body = withAuthorship(config) as unknown as RequestBody<'upsertIceBreaker'>;
    return this.invoke('upsertIceBreaker', { path: { creatorId }, body }, callOptions(options));
  }

  /** `deleteIceBreaker` (204). */
  async deleteIceBreaker(creatorId: string, options?: CallOptions): Promise<void> {
    await this.invoke('deleteIceBreaker', { path: { creatorId } }, callOptions(options));
  }
}

/**
 * Subscribers and fan lists (`read:subscribers` / `write:subscribers`). Each row names the fan by the application's own
 * pairwise `buyerRef`; `creatorEarningsCents` is present only under `read:subscribers:spend` (otherwise `null`).
 */
export class SubscribersResource extends Resource {
  /** `listSubscribers` — one page of the creator's ACTIVE subscribers (`skip` / `take` offset paging, `take` ≤ 100). */
  list(creatorId: string, query?: QueryParams<'listSubscribers'>, options?: CallOptions): Promise<ResponseBody<'listSubscribers'>> {
    return this.invoke('listSubscribers', { path: { creatorId }, query }, callOptions(options));
  }

  /** Every active subscriber, page after page (`take` per page, default 100), until `total` is reached. */
  iterate(creatorId: string, options: { take?: number; signal?: AbortSignal } = {}): Paginator<Subscriber> {
    const take = clampLimit(options.take, 100) ?? 100;
    return new Paginator<Subscriber>(
      async (cursor, signal) => {
        const skip = cursor === null ? 0 : Number(cursor);
        const page = await this.list(creatorId, { skip, take }, signal === undefined ? {} : { signal });
        const next = skip + page.items.length;
        const hasMore = page.items.length > 0 && next < page.total;
        return { items: page.items, nextCursor: hasMore ? String(next) : null, hasMore };
      },
      null,
      options.signal
    );
  }

  /** `listFanLists` — the creator's built-in and custom lists. */
  fanLists(creatorId: string, options?: CallOptions): Promise<ResponseBody<'listFanLists'>> {
    return this.invoke('listFanLists', { path: { creatorId } }, callOptions(options));
  }

  /** `getFanList` — members of one smart list or one of the creator's own lists (`take`, `cursor`). */
  fanList(creatorId: string, listKey: string, query?: QueryParams<'getFanList'>, options?: CallOptions): Promise<ResponseBody<'getFanList'>> {
    return this.invoke('getFanList', { path: { creatorId, listKey }, query }, callOptions(options));
  }

  /** `addFanListMembers` — add fans (`buyerRefs`) to one of the creator's own lists; all or nothing. */
  addFanListMembers(
    creatorId: string,
    listKey: string,
    body: RequestBody<'addFanListMembers'>,
    options?: CallOptions
  ): Promise<ResponseBody<'addFanListMembers'>> {
    return this.invoke('addFanListMembers', { path: { creatorId, listKey }, body }, callOptions(options));
  }

  /** `removeFanListMembers` — take fans (`buyerRefs`) off one of the creator's lists; a fan not on it is not counted. */
  removeFanListMembers(
    creatorId: string,
    listKey: string,
    body: RequestBody<'removeFanListMembers'>,
    options?: CallOptions
  ): Promise<ResponseBody<'removeFanListMembers'>> {
    return this.invoke('removeFanListMembers', { path: { creatorId, listKey }, body }, callOptions(options));
  }

  /** `createFanList` — idempotent by default (generated `Idempotency-Key`). */
  createFanList(creatorId: string, body: RequestBody<'createFanList'>, options?: CallOptions): Promise<ResponseBody<'createFanList'>> {
    return this.invoke('createFanList', { path: { creatorId }, body }, callOptions(options));
  }

  /** `renameFanList` (attempted once). */
  renameFanList(creatorId: string, listKey: string, body: RequestBody<'renameFanList'>, options?: CallOptions): Promise<ResponseBody<'renameFanList'>> {
    return this.invoke('renameFanList', { path: { creatorId, listKey }, body }, callOptions(options));
  }

  /** `deleteFanList` (204). */
  async deleteFanList(creatorId: string, listKey: string, options?: CallOptions): Promise<void> {
    await this.invoke('deleteFanList', { path: { creatorId, listKey } }, callOptions(options));
  }
}

/**
 * The key the server sends bulk item `index` under: base64url(SHA-256("evva.bulk.messages.v1:" + batchKey + ":" +
 * index)). Retrying the batch with the same key replays the items already sent; one item can also be retried alone
 * through `messages.send…` with this key.
 */
export function bulkItemIdempotencyKey(batchKey: string, index: number): string {
  return createHash('sha256').update(`evva.bulk.messages.v1:${batchKey}:${index}`, 'utf8').digest('base64url');
}

/**
 * `POST /partner/v1/bulk/messages` — ≤ 100 sends as one or more creators, `207` with one result per item. ONE
 * batch `Idempotency-Key` (generated per call unless you pass `idempotencyKey`; keep it to retry the batch safely);
 * each item is authorised, rate-limited, idempotent and audited like a single send. Application-only.
 */
export class BulkResource extends Resource {
  async sendMessages(items: readonly BulkMessageItem[], options: CallOptions = {}): Promise<BulkResult> {
    if (options.idempotencyKey === false) throw new TypeError('bulkSendMessages requires an Idempotency-Key');
    if (items.length === 0) throw new RangeError('bulk send needs at least one item');
    if (items.length > BULK_MAX_ITEMS) throw new RangeError(`bulk send takes at most ${BULK_MAX_ITEMS} items`);
    const body = {
      items: items.map((item) => ({
        creatorId: item.creatorId,
        conversationId: item.conversationId,
        [BODY_FIELDS.body]: item.text,
        // The authorship declaration, validated like a single send; bulk sends accept only AI_AUTOMATED per item today
        // (an operator declaration is that item's 400 AUTHORSHIP_NOT_PERMITTED).
        ...authorshipDeclaration(item.authorship, item.operatorRef),
        ...(item.attachments === undefined || item.attachments.length === 0 ? {} : { [BODY_FIELDS.attachments]: [...item.attachments] }),
        // Under a live lease on the item's conversation the item must carry the CURRENT token (else its 409 LEASE_HELD).
        ...(item.fencingToken === undefined ? {} : { [BODY_FIELDS.fencingToken]: item.fencingToken }),
      })),
    };
    const response = await this.http.request<BulkResult>({
      method: OPERATIONS.bulkMessages.method,
      path: pathFor('bulkMessages', {}),
      body,
      ...callOptions(options),
    });
    return response.data;
  }
}
