import { BODY_FIELDS, CHAT_MONEY, pathFor } from '../contract.js';
import { paginateOperation, type PageItem, type Paginator } from '../pagination.js';
import type {
  ConversationContext,
  Message,
  MessagePage,
  MessageStatus,
  PaidSendResult,
  PriceInput,
  SendMessageInput,
  SendOptions,
  SendPaidMessageInput,
  SendResult,
} from '../types.js';
import { Resource, callOptions, clampLimit, normaliseAttachments, sendEnvelope } from './base.js';
import { uuidv4 } from '../internal/util.js';
import type { CallOptions, OperationInput, QueryParams, RequestBody, ResponseBody, Schemas } from '../operations.js';

export class ConversationsResource extends Resource {
  /**
   * `listConversations` — one page of a creator's inbox, with the spec's own parameters: `cursor`, `take` (1..200,
   * default 50), `sort` (`recent` | `spend` | `unanswered`), `archived`, `q`, `view`, `fields`.
   */
  list(creatorId: string, query?: QueryParams<'listConversations'>, options?: CallOptions): Promise<ResponseBody<'listConversations'>> {
    return this.invoke('listConversations', { path: { creatorId }, query }, callOptions(options));
  }

  /** The whole inbox, page after page (`nextCursor` → `cursor`) — `client.iterate('listConversations', …)`. */
  iterate(creatorId: string, query?: QueryParams<'listConversations'>, options?: CallOptions): Paginator<PageItem<'listConversations'>> {
    return paginateOperation(this.http, 'listConversations', { path: { creatorId }, query }, callOptions(options));
  }

  /**
   * `getBuyerContext` (`read:buyer_context`): the buyer's pairwise `buyerRef`, the creator's label for them,
   * `isSubscriber` and the spend `tier` — nothing more, ever.
   */
  context(creatorId: string, conversationId: string, options?: CallOptions): Promise<ConversationContext> {
    return this.invoke('getBuyerContext', { path: { creatorId, conversationId } }, callOptions(options));
  }

  /**
   * `markConversationRead` (`write:messages`): answers `{id, lastMessageAt, unreadCount}`; an application's read moves
   * the unread watermark only (no buyer-visible receipt, no buyer context). Attempted once (the route takes no key).
   */
  markRead(creatorId: string, conversationId: string, options?: CallOptions): Promise<ResponseBody<'markConversationRead'>> {
    return this.invoke('markConversationRead', { path: { creatorId, conversationId } }, callOptions(options));
  }

  // ── The inbox beyond list/read — every call below is the operation named in its doc, typed from the OpenAPI document.

  /** `getUnreadCount` — the creator's unread total and per-conversation counts (`read:messages`). */
  unreadCount(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getUnreadCount'>> {
    return this.invoke('getUnreadCount', { path: { creatorId } }, callOptions(options));
  }

  /** `listPinnedConversations` — the ids of the creator's pinned conversations. */
  pinned(creatorId: string, options?: CallOptions): Promise<ResponseBody<'listPinnedConversations'>> {
    return this.invoke('listPinnedConversations', { path: { creatorId } }, callOptions(options));
  }

  /** `getConversationTriage` — triage marks of the given conversations (`ids`: comma-separated). */
  triage(creatorId: string, query: QueryParams<'getConversationTriage'>, options?: CallOptions): Promise<ResponseBody<'getConversationTriage'>> {
    return this.invoke('getConversationTriage', { path: { creatorId }, query }, callOptions(options));
  }

  /** `archiveConversation` (204). */
  async archive(creatorId: string, conversationId: string, options?: CallOptions): Promise<void> {
    await this.invoke('archiveConversation', { path: { creatorId, conversationId } }, callOptions(options));
  }

  /** `unarchiveConversation` (204). */
  async unarchive(creatorId: string, conversationId: string, options?: CallOptions): Promise<void> {
    await this.invoke('unarchiveConversation', { path: { creatorId, conversationId } }, callOptions(options));
  }

  /** `pinMessage` — pin one message of the conversation (204). */
  async pinMessage(creatorId: string, conversationId: string, body: RequestBody<'pinMessage'>, options?: CallOptions): Promise<void> {
    await this.invoke('pinMessage', { path: { creatorId, conversationId }, body }, callOptions(options));
  }

  /** `unpinMessage` (204). Under a live lease pass its CURRENT `fencingToken` (or unpin through `lease.unpin`). */
  async unpinMessage(creatorId: string, conversationId: string, options?: CallOptions & { readonly fencingToken?: string }): Promise<void> {
    const input = {
      path: { creatorId, conversationId },
      ...(options?.fencingToken === undefined ? {} : { query: { fencingToken: options.fencingToken } }),
    } as OperationInput<'unpinMessage'>;
    await this.invoke('unpinMessage', input, callOptions(options));
  }

  /** `listConversationMedia` — the conversation's shared media, newest first (`before`/`take`). */
  media(creatorId: string, conversationId: string, query?: QueryParams<'listConversationMedia'>, options?: CallOptions): Promise<ResponseBody<'listConversationMedia'>> {
    return this.invoke('listConversationMedia', { path: { creatorId, conversationId }, query }, callOptions(options));
  }

  /** `listConversationLinks` — links shared in the conversation (`before`/`take`). */
  links(creatorId: string, conversationId: string, query?: QueryParams<'listConversationLinks'>, options?: CallOptions): Promise<ResponseBody<'listConversationLinks'>> {
    return this.invoke('listConversationLinks', { path: { creatorId, conversationId }, query }, callOptions(options));
  }

  /** `getConversationBlock` — whether the conversation's counterpart is blocked. */
  blockState(creatorId: string, conversationId: string, options?: CallOptions): Promise<ResponseBody<'getConversationBlock'>> {
    return this.invoke('getConversationBlock', { path: { creatorId, conversationId } }, callOptions(options));
  }

  /**
   * `blockConversationCounterpart` — CONDITIONAL (`write:blocks`): may raise `ApprovalRequiredError`; re-send with
   * `{approvalId}` once a person approved.
   */
  block(creatorId: string, conversationId: string, options?: CallOptions): Promise<ResponseBody<'blockConversationCounterpart'>> {
    return this.invoke('blockConversationCounterpart', { path: { creatorId, conversationId } }, callOptions(options));
  }

  /** `unblockConversationCounterpart` — CONDITIONAL, as `block`. */
  unblock(creatorId: string, conversationId: string, options?: CallOptions): Promise<ResponseBody<'unblockConversationCounterpart'>> {
    return this.invoke('unblockConversationCounterpart', { path: { creatorId, conversationId } }, callOptions(options));
  }

  // ── Inbox organisation. Presence and spend are overlays for a page of threads; marks, snoozes, nicknames and mutes are
  // the creator's private bookkeeping and are never shown to the fan.

  /** `getConversationPresence` (`read:messages` + `read:presence`) — `{presence: null}` means unknown: render nothing. */
  presence(creatorId: string, conversationId: string, options?: CallOptions): Promise<ResponseBody<'getConversationPresence'>> {
    return this.invoke('getConversationPresence', { path: { creatorId, conversationId } }, callOptions(options));
  }

  /** `listConversationPresence` — the fans' presence for a page of threads (`conversationIds`: comma-separated). */
  presenceOf(
    creatorId: string,
    query: QueryParams<'listConversationPresence'>,
    options?: CallOptions
  ): Promise<ResponseBody<'listConversationPresence'>> {
    return this.invoke('listConversationPresence', { path: { creatorId }, query }, callOptions(options));
  }

  /**
   * `listConversationSpend` (`read:subscribers:spend`) — what each fan of a page of threads has paid the creator
   * (`ids`: comma-separated, at most 200). An absent row means "not known", never zero.
   */
  spend(creatorId: string, query: QueryParams<'listConversationSpend'>, options?: CallOptions): Promise<ResponseBody<'listConversationSpend'>> {
    return this.invoke('listConversationSpend', { path: { creatorId }, query }, callOptions(options));
  }

  /** `setConversationTriageMark` — set one triage mark on the thread's fan. */
  setTriageMark(creatorId: string, conversationId: string, mark: string, options?: CallOptions): Promise<ResponseBody<'setConversationTriageMark'>> {
    return this.invoke('setConversationTriageMark', { path: { creatorId, conversationId, mark } }, callOptions(options));
  }

  /** `clearConversationTriageMark`. */
  clearTriageMark(creatorId: string, conversationId: string, mark: string, options?: CallOptions): Promise<ResponseBody<'clearConversationTriageMark'>> {
    return this.invoke('clearConversationTriageMark', { path: { creatorId, conversationId, mark } }, callOptions(options));
  }

  /** `snoozeConversation` — re-rank the thread until a future instant (`{until}`); it is never hidden. */
  snooze(creatorId: string, conversationId: string, body: RequestBody<'snoozeConversation'>, options?: CallOptions): Promise<ResponseBody<'snoozeConversation'>> {
    return this.invoke('snoozeConversation', { path: { creatorId, conversationId }, body }, callOptions(options));
  }

  /** `unsnoozeConversation`. */
  unsnooze(creatorId: string, conversationId: string, options?: CallOptions): Promise<ResponseBody<'unsnoozeConversation'>> {
    return this.invoke('unsnoozeConversation', { path: { creatorId, conversationId } }, callOptions(options));
  }

  /** `setConversationNickname` — set (or, with `nickname: null`, clear) the creator's private label for the thread's fan. */
  setNickname(
    creatorId: string,
    conversationId: string,
    body: RequestBody<'setConversationNickname'>,
    options?: CallOptions
  ): Promise<ResponseBody<'setConversationNickname'>> {
    return this.invoke('setConversationNickname', { path: { creatorId, conversationId }, body }, callOptions(options));
  }

  /** `muteConversationFan` — mutes the fan's unread and notifications for the creator; delivery is never affected. */
  muteFan(creatorId: string, conversationId: string, options?: CallOptions): Promise<ResponseBody<'muteConversationFan'>> {
    return this.invoke('muteConversationFan', { path: { creatorId, conversationId } }, callOptions(options));
  }

  /** `unmuteConversationFan`. */
  unmuteFan(creatorId: string, conversationId: string, options?: CallOptions): Promise<ResponseBody<'unmuteConversationFan'>> {
    return this.invoke('unmuteConversationFan', { path: { creatorId, conversationId } }, callOptions(options));
  }
}

export interface ListMessagesOptions {
  /** Older than this cursor (`nextCursor` of the previous page); the newest page when omitted. */
  readonly before?: string;
  /** Page size (`take`, 1..100). */
  readonly limit?: number;
  readonly signal?: AbortSignal;
}

export class MessagesResource extends Resource {
  /**
   * `listMessages` — one page of the history, newest first, walking BACKWARD with `before` (`take` ≤ 100). Forward
   * from a cursor is `listMessagesAfter` (`after()` / `iterateAfter()`).
   */
  async list(creatorId: string, conversationId: string, options: ListMessagesOptions = {}): Promise<MessagePage> {
    const take = clampLimit(options.limit, 100);
    const data = (await this.invoke(
      'listMessages',
      {
        path: { creatorId, conversationId },
        query: { ...(options.before === undefined ? {} : { before: options.before }), ...(take === undefined ? {} : { take }) },
      },
      options.signal === undefined ? {} : { signal: options.signal }
    )) as unknown as MessagePage | undefined;
    const page = data ?? ({} as MessagePage);
    return {
      ...page,
      messages: Array.isArray(page.messages) ? page.messages : [],
      hasMore: page.hasMore === true,
      nextCursor: typeof page.nextCursor === 'string' && page.nextCursor.length > 0 ? page.nextCursor : null,
    };
  }

  /**
   * Walk FORWARD (older → newer) from the cursor `after` (required — e.g. a `nextCursor` / `newer` you kept) to the
   * newest message: `listMessagesAfter` page after page (`newer` → `cursor`).
   */
  iterateAfter(
    creatorId: string,
    conversationId: string,
    options: { after: string; limit?: number; signal?: AbortSignal }
  ): Paginator<PageItem<'listMessagesAfter'>> {
    if (typeof options.after !== 'string' || options.after.length === 0) throw new TypeError('iterateAfter needs the cursor to start after');
    return paginateOperation(
      this.http,
      'listMessagesAfter',
      { path: { creatorId, conversationId }, query: { cursor: options.after, ...(options.limit === undefined ? {} : { limit: options.limit }) } },
      options.signal === undefined ? {} : { signal: options.signal }
    );
  }

  /** Walk BACKWARD from `before` (exclusive; the newest message when omitted): `listMessages` page after page. */
  iterateBefore(
    creatorId: string,
    conversationId: string,
    options: { before?: string; limit?: number; signal?: AbortSignal } = {}
  ): Paginator<PageItem<'listMessages'>> {
    const take = clampLimit(options.limit, 100);
    return paginateOperation(
      this.http,
      'listMessages',
      {
        path: { creatorId, conversationId },
        query: { ...(options.before === undefined ? {} : { before: options.before }), ...(take === undefined ? {} : { take }) },
      },
      options.signal === undefined ? {} : { signal: options.signal }
    );
  }

  /**
   * Send text and/or media (`sendMessage`; a media-only message is allowed). Idempotent by default (generated
   * `Idempotency-Key`). Declares `authorship` (default `AI_AUTOMATED`; an operator's message passes
   * `authorship: 'HUMAN_AUTHORED' | 'AI_DRAFTED_HUMAN_SENT'` with `operatorRef`).
   */
  async send(creatorId: string, conversationId: string, input: SendMessageInput): Promise<SendResult> {
    const attachments = normaliseAttachments(input.attachments);
    if ((input.text === undefined || input.text.length === 0) && (attachments === undefined || attachments.length === 0)) {
      throw new TypeError('a message needs text or at least one attachment');
    }
    const body: Record<string, unknown> = {
      ...(input.text === undefined ? {} : { [BODY_FIELDS.body]: input.text }),
      ...(attachments === undefined ? {} : { [BODY_FIELDS.attachments]: attachments }),
      ...(input.replyToMessageRef === undefined ? {} : { replyToMessageRef: input.replyToMessageRef }),
      ...(input.templateRef === undefined ? {} : { templateRef: input.templateRef }),
      ...(input.viewOnce === undefined ? {} : { viewOnce: input.viewOnce }),
      ...(input.expiresAt === undefined ? {} : { expiresAt: input.expiresAt }),
      ...(input.automationRunId === undefined ? {} : { automationRunId: input.automationRunId }),
      ...sendEnvelope(input),
    };
    return this.post(pathFor('messageSend', { creatorId, conversationId }), body, input);
  }

  sendText(creatorId: string, conversationId: string, text: string, options: SendOptions = {}): Promise<SendResult> {
    if (typeof text !== 'string' || text.trim().length === 0) throw new TypeError('text must be non-empty');
    return this.send(creatorId, conversationId, { ...options, text });
  }

  sendMedia(
    creatorId: string,
    conversationId: string,
    input: { attachments: SendMessageInput['attachments']; text?: string } & SendOptions
  ): Promise<SendResult> {
    if (input.attachments === undefined || input.attachments.length === 0) {
      throw new TypeError('sendMedia needs at least one attachment');
    }
    return this.send(creatorId, conversationId, input);
  }

  /**
   * `getMessageStatus` — `receipt` (sent | delivered | read) and `paid` (with `purchased`) of one message, the DTO's
   * own names (`messageStatusWord()` folds them into one word). Prefer the `message.delivered` / `message.read` /
   * `ppv.purchased` events; poll this only as a fallback (`waitFor`).
   */
  status(creatorId: string, conversationId: string, messageId: string, options?: CallOptions): Promise<MessageStatus> {
    return this.invoke('getMessageStatus', { path: { creatorId, conversationId, messageId } }, callOptions(options));
  }

  // ── Reading around a message, search, edit/retract, reactions, report.

  /** `getMessageWindow` — the messages around `anchor` (a message id), for jumping to a quoted or searched message. */
  window(creatorId: string, conversationId: string, query: QueryParams<'getMessageWindow'>, options?: CallOptions): Promise<ResponseBody<'getMessageWindow'>> {
    return this.invoke('getMessageWindow', { path: { creatorId, conversationId }, query }, callOptions(options));
  }

  /** `listMessagesAfter` — one forward page (older → newer) after `cursor` (required; the next one is `newer`). */
  after(creatorId: string, conversationId: string, query: QueryParams<'listMessagesAfter'>, options?: CallOptions): Promise<ResponseBody<'listMessagesAfter'>> {
    return this.invoke('listMessagesAfter', { path: { creatorId, conversationId }, query }, callOptions(options));
  }

  /** `searchConversationMessages` — full-text search within one conversation (`q`, `before`, `take`). */
  search(creatorId: string, conversationId: string, query: QueryParams<'searchConversationMessages'>, options?: CallOptions): Promise<ResponseBody<'searchConversationMessages'>> {
    return this.invoke('searchConversationMessages', { path: { creatorId, conversationId }, query }, callOptions(options));
  }

  /** `editMessage` — edit the creator side's OWN message; answers the new `revision`. Attempted once (no key). */
  edit(
    creatorId: string,
    conversationId: string,
    messageId: string,
    body: RequestBody<'editMessage'>,
    options?: CallOptions
  ): Promise<ResponseBody<'editMessage'>> {
    return this.invoke('editMessage', { path: { creatorId, conversationId, messageId }, body }, callOptions(options));
  }

  /**
   * `retractMessage` — retract the creator side's OWN message (204). Under a live lease pass its CURRENT
   * `fencingToken` (or retract through `lease.retract`); without it the API answers `409 LEASE_HELD`, and while staff
   * holds the conversation no retract is accepted.
   */
  async retract(
    creatorId: string,
    conversationId: string,
    messageId: string,
    options?: CallOptions & { readonly fencingToken?: string }
  ): Promise<void> {
    const query = options?.fencingToken === undefined ? undefined : { fencingToken: options.fencingToken };
    await this.invoke('retractMessage', { path: { creatorId, conversationId, messageId }, query }, callOptions(options));
  }

  /** `toggleMessageReaction` — add or remove the creator's reaction. */
  react(
    creatorId: string,
    conversationId: string,
    messageId: string,
    body: RequestBody<'toggleMessageReaction'>,
    options?: CallOptions
  ): Promise<ResponseBody<'toggleMessageReaction'>> {
    return this.invoke('toggleMessageReaction', { path: { creatorId, conversationId, messageId }, body }, callOptions(options));
  }

  /** `reportMessage` — CONDITIONAL (`write:reports`): may raise `ApprovalRequiredError`. Answers 202 `{report}`. */
  report(
    creatorId: string,
    conversationId: string,
    messageId: string,
    body: RequestBody<'reportMessage'>,
    options?: CallOptions
  ): Promise<ResponseBody<'reportMessage'>> {
    return this.invoke('reportMessage', { path: { creatorId, conversationId, messageId }, body }, callOptions(options));
  }

  /** @internal a send (`sendMessage`): `{message}` with 201 (created) / 200 (the key replayed). */
  async post(path: string, body: Record<string, unknown>, options: SendOptions): Promise<SendResult> {
    const sent = await this.postKeyed<{ message?: Message } & Record<string, unknown>>(path, body, options);
    const message = (sent.data?.message ?? sent.data) as Message;
    return { message, created: sent.created, requestId: sent.requestId, idempotencyKey: sent.idempotencyKey };
  }

  /** @internal shared with PaidMessagesResource: one keyed POST (a generated key unless the caller passed one). */
  async postKeyed<T>(
    path: string,
    body: Record<string, unknown>,
    options: SendOptions
  ): Promise<{ data: T; created: boolean; requestId: string; idempotencyKey: string }> {
    const idempotencyKey = options.idempotencyKey ?? uuidv4();
    const response = await this.http.request<T>({
      method: 'POST',
      path,
      body,
      idempotencyKey,
      ...(options.approvalId === undefined ? {} : { approvalId: options.approvalId }),
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    });
    return { data: response.data, created: response.status === 201, requestId: response.requestId, idempotencyKey };
  }
}

/**
 * Whole minor units as a decimal string — the API never takes money as a JSON number. The SDK checks the SHAPE
 * only; bounds (100…1 000 000 today) and per-app price
 * ceilings are the server's to enforce, so a policy change never needs an SDK release.
 */
export function formatMinor(price: PriceInput): { minor: string; currency: 'USD' } {
  const currency = price.currency ?? CHAT_MONEY.currency;
  if (currency !== CHAT_MONEY.currency) throw new RangeError(`currency must be ${CHAT_MONEY.currency}`);
  let minor: string;
  if (typeof price.minor === 'bigint') minor = price.minor.toString();
  else if (typeof price.minor === 'number') {
    if (!Number.isSafeInteger(price.minor)) throw new RangeError('price.minor must be a safe integer of minor units');
    minor = String(price.minor);
  } else minor = price.minor.trim();
  if (!/^[1-9][0-9]{0,17}$/u.test(minor)) {
    throw new RangeError('price.minor must be a positive whole number of minor units (cents)');
  }
  return { minor, currency: CHAT_MONEY.currency };
}

/** Pay-per-view messages (PPV). Money flows only through EVVA's own checkout. */
export class PaidMessagesResource extends Resource {
  constructor(http: ConstructorParameters<typeof Resource>[0], private readonly messages: MessagesResource) {
    super(http);
  }

  /**
   * `sendPaidMessage` (pay-per-view; CONDITIONAL — may raise `ApprovalRequiredError`). Answers the server's whole
   * projection (`PaidMessageSendResult`): `messageRef`, the `authorship` it recorded, the `paid` terms and the `quote` —
   * with `created` (201, or 200 when the key replayed), `requestId` and the `idempotencyKey` it was sent with.
   */
  async send(creatorId: string, conversationId: string, input: SendPaidMessageInput): Promise<PaidSendResult> {
    const sent = await this.messages.postKeyed<Schemas['PaidMessageSendResult']>(
      pathFor('paidMessageSend', { creatorId, conversationId }),
      paidMessageBody(input),
      input
    );
    return { ...sent.data, created: sent.created, requestId: sent.requestId, idempotencyKey: sent.idempotencyKey };
  }

  /**
   * What a price means for the buyer, the platform and the creator in THIS conversation (`quotePaidMessage`,
   * `write:paid_messages`): the same body as `send`, answers `{quote}`. Informational — the ledger at unlock time is
   * authoritative. Attempted once (the route takes no Idempotency-Key; a quote changes nothing, so repeat it freely).
   */
  async quote(creatorId: string, conversationId: string, input: SendPaidMessageInput): Promise<ResponseBody<'quotePaidMessage'>> {
    return this.invoke(
      'quotePaidMessage',
      { path: { creatorId, conversationId }, body: paidMessageBody(input) as RequestBody<'quotePaidMessage'> },
      input.signal === undefined ? {} : { signal: input.signal }
    );
  }

  /** The creator-level quote (`quoteCreatorPaidPrice`): the same body without a conversation. Attempted once. */
  async quoteCreatorPrice(creatorId: string, input: SendPaidMessageInput): Promise<ResponseBody<'quoteCreatorPaidPrice'>> {
    return this.invoke(
      'quoteCreatorPaidPrice',
      { path: { creatorId }, body: paidMessageBody(input) as RequestBody<'quoteCreatorPaidPrice'> },
      input.signal === undefined ? {} : { signal: input.signal }
    );
  }
}

/**
 * The `SendPaidMessageRequest` body (no extra fields allowed): price, attachments, body, blurPreview, viewOnce,
 * expiresAt, automationRunId, and the send envelope (authorship + operator, conditional send, fencing token).
 */
function paidMessageBody(input: SendPaidMessageInput): Record<string, unknown> {
  const attachments = normaliseAttachments(input.attachments);
  if (attachments === undefined || attachments.length === 0) {
    throw new TypeError('a paid message locks at least one attachment');
  }
  return {
    [BODY_FIELDS.price]: formatMinor(input.price),
    [BODY_FIELDS.attachments]: attachments,
    ...(input.text === undefined ? {} : { [BODY_FIELDS.body]: input.text }),
    ...(input.blurPreview === undefined ? {} : { blurPreview: input.blurPreview }),
    ...(input.viewOnce === undefined ? {} : { viewOnce: input.viewOnce }),
    ...(input.expiresAt === undefined ? {} : { expiresAt: input.expiresAt }),
    ...(input.automationRunId === undefined ? {} : { automationRunId: input.automationRunId }),
    ...sendEnvelope(input),
  };
}
