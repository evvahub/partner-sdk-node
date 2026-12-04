import { LEASE, OPERATIONS, pathFor, type LeaseAction } from '../contract.js';
import {
  ConfigurationError,
  ConflictError,
  LeaseHeldError,
  LeaseLostError,
  StaleFencingTokenError,
} from '../errors.js';
import type { PartnerEvent } from '../events/envelope.js';
import { safeLogger, type Logger } from '../redact.js';
import type { HttpClient } from '../http/httpClient.js';
import type { CallOptions, RequestBody, ResponseBody } from '../operations.js';
import type {
  ConversationCoordination,
  ConversationLease,
  HandoffResult,
  LeaseReleased,
  PaidSendResult,
  SendMessageInput,
  SendOptions,
  SendPaidMessageInput,
  SendResult,
} from '../types.js';
import { Resource } from './base.js';
import type { AiFanRepliesResource } from './ai.js';
import type { ConversationsResource, MessagesResource, PaidMessagesResource } from './conversations.js';

export interface AcquireLeaseOptions {
  /** Lease lifetime, 15–300 s; default 60. The server clamps too. */
  readonly ttlSeconds?: number;
  readonly signal?: AbortSignal;
}

export interface WithLeaseOptions extends AcquireLeaseOptions {
  /** Renew this often while `fn` runs. Default: a third of the lifetime the server granted. */
  readonly renewEveryMs?: number;
}

/**
 * The live view of a lease inside `withLease`: `fencingToken` always names the CURRENT (renewed) token.
 *
 * Under an active lease EVERY write into the conversation must carry the current fencing token — sends, paid sends, AI
 * fan replies, edits, retracts, reactions, pins and unpins; there is no token-less write, not even by the holder (without
 * it: `409 LEASE_HELD`). Write through `lease.send` / `lease.sendText` / `lease.sendPaid` / `lease.sendAiFanReply` /
 * `lease.edit` / `lease.retract` / `lease.react` / `lease.pin` / `lease.unpin`: they attach the current token
 * automatically, refuse to send once the lease is lost or released (`LeaseLostError`, nothing goes out), and treat the
 * server's word that the lease is gone (`StaleFencingTokenError`, `LeaseHeldError`) as its end: it is marked lost, the
 * typed error is raised, and no release is sent. `AutomationPausedError` (a person replied or took the reply window;
 * `retryAfterMs` when its end is known) is TEMPORARY: it is raised and the hold is KEPT — write again later under the
 * same lease; if the lease is gone by then, the server answers `LEASE_HELD` / `STALE_FENCING_TOKEN`. A bulk item into a
 * leased conversation carries the token in its own `fencingToken`.
 */
export interface LeaseHandle {
  readonly current: ConversationLease;
  readonly fencingToken: string;
  /**
   * Aborted when the lease is lost (`LeaseLostError` as the reason: renewal refused, the `lease.lost` event, a lapse, a
   * write refused `STALE_FENCING_TOKEN` / `LEASE_HELD`) or when the caller's own `signal` aborts. Stop sending when it
   * fires.
   */
  readonly signal: AbortSignal;
  /** `messages.send` under this lease, with its current fencing token. */
  send(input: Omit<SendMessageInput, 'fencingToken'>): Promise<SendResult>;
  /** `messages.sendText` under this lease, with its current fencing token. */
  sendText(text: string, options?: Omit<SendOptions, 'fencingToken'>): Promise<SendResult>;
  /**
   * `paidMessages.send` (pay-per-view) under this lease, with its current fencing token: the server's whole
   * `PaidMessageSendResult` (`messageRef`, `authorship`, `paid`, `quote`) + `created` / `requestId` / `idempotencyKey`.
   */
  sendPaid(input: Omit<SendPaidMessageInput, 'fencingToken'>): Promise<PaidSendResult>;
  /** `ai.fanReplies.send` into this conversation under this lease, with its current fencing token. */
  sendAiFanReply(
    body: Omit<RequestBody<'sendAiFanReply'>, 'conversationRef' | 'fencingToken' | 'authorship'> & {
      readonly authorship?: RequestBody<'sendAiFanReply'>['authorship'];
    },
    options?: CallOptions
  ): Promise<ResponseBody<'sendAiFanReply'>>;
  /** `messages.edit` of the creator side's own message under this lease, with its current fencing token (in the body). */
  edit(messageId: string, body: Omit<RequestBody<'editMessage'>, 'fencingToken'>, options?: CallOptions): Promise<ResponseBody<'editMessage'>>;
  /** `messages.retract` of the creator side's own message under this lease, with its current fencing token (in the query). */
  retract(messageId: string, options?: CallOptions): Promise<void>;
  /** `messages.react` under this lease, with its current fencing token (in the body). */
  react(messageId: string, body: RequestBody<'toggleMessageReaction'>, options?: CallOptions): Promise<ResponseBody<'toggleMessageReaction'>>;
  /** `conversations.pinMessage` under this lease, with its current fencing token (in the body). */
  pin(body: RequestBody<'pinMessage'>, options?: CallOptions): Promise<void>;
  /** `conversations.unpinMessage` under this lease, with its current fencing token (in the query). */
  unpin(options?: CallOptions): Promise<void>;
}

interface ActiveHold {
  readonly creatorId: string;
  readonly token: () => string;
  readonly lose: (error: LeaseLostError) => void;
}

/** The allowed lease TTL: 15–300 s, default 60. */
export function leaseTtlSeconds(ttlSeconds: number | undefined): number {
  const ttl = ttlSeconds ?? LEASE.defaultTtlSeconds;
  if (!Number.isInteger(ttl) || ttl < LEASE.minTtlSeconds || ttl > LEASE.maxTtlSeconds) {
    throw new ConfigurationError(`ttlSeconds must be an integer from ${LEASE.minTtlSeconds} to ${LEASE.maxTtlSeconds}`);
  }
  return ttl;
}

/**
 * Conversation coordination: an application holds a lease on ONE conversation while it replies,
 * and passes the lease's fencing token with every send so a holder that lost the lease is refused
 * (`409 STALE_FENCING_TOKEN`) instead of interleaving. A person always wins: a staff takeover or a person's reply ends
 * the lease (`lease.lost`), and a person's reply pauses automation (`409 AUTOMATION_PAUSED`, 5 min by default) — the
 * SDK never retries into it. Leases are per conversation: hold as many at once as you serve.
 */
export class LeasesResource extends Resource {
  /** Every `withLease` in progress, by conversationId — `observe()` routes `lease.lost` to them. */
  private readonly active = new Map<string, Set<ActiveHold>>();

  constructor(
    http: HttpClient,
    private readonly logger: Logger = safeLogger(undefined),
    private readonly messages: MessagesResource | null = null,
    private readonly paidMessages: PaidMessagesResource | null = null,
    private readonly fanReplies: AiFanRepliesResource | null = null,
    private readonly conversations: ConversationsResource | null = null
  ) {
    super(http);
  }

  /** Who handles the conversation now: the lease, the automation pause, a pending handoff (`read:messages`). */
  async get(creatorId: string, conversationId: string, options: { signal?: AbortSignal } = {}): Promise<ConversationCoordination> {
    const response = await this.http.request<ConversationCoordination>({
      method: OPERATIONS.conversationLeaseGet.method,
      path: pathFor('conversationLeaseGet', { creatorId, conversationId }),
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    });
    return response.data;
  }

  /**
   * Acquire the lease. Never retried (a lost answer lapses in its TTL; a retry would meet our own lease). Throws
   * `LeaseHeldError` (`retryAfterMs`) while another holder has it and `AutomationPausedError` while a person's reply
   * pauses automation or a person was handed the conversation.
   */
  async acquire(creatorId: string, conversationId: string, options: AcquireLeaseOptions = {}): Promise<ConversationLease> {
    const ttlSeconds = leaseTtlSeconds(options.ttlSeconds);
    return this.call<ConversationLease>(creatorId, conversationId, 'acquire', { ttlSeconds }, options.signal);
  }

  /**
   * Extend the lease under its current token (`StaleFencingTokenError` once it is gone). Idempotent by token, but the
   * route declares no Idempotency-Key, so it is attempted once — `withLease` simply renews again at its next tick.
   */
  async renew(creatorId: string, conversationId: string, fencingToken: string, options: AcquireLeaseOptions = {}): Promise<ConversationLease> {
    const ttlSeconds = leaseTtlSeconds(options.ttlSeconds);
    return this.call<ConversationLease>(creatorId, conversationId, 'renew', { fencingToken, ttlSeconds }, options.signal);
  }

  /** Release the lease (idempotent by token; attempted once) → `{conversationId, released: true}`. */
  async release(creatorId: string, conversationId: string, fencingToken: string, options: { signal?: AbortSignal } = {}): Promise<LeaseReleased> {
    return this.call<LeaseReleased>(creatorId, conversationId, 'release', { fencingToken }, options.signal);
  }

  /**
   * Hand the conversation to a person: releases this application's lease (pass its `fencingToken` when you hold one)
   * and keeps automation off until a person hands it back. `reason` is a machine code (`^[a-z0-9_.:-]{1,64}$`, e.g.
   * `buyer_requested_human`) — free text is refused, and an application may not hand to an application
   * (`403 HANDOFF_NOT_PERMITTED`).
   */
  async handoff(
    creatorId: string,
    conversationId: string,
    input: { reason?: string; fencingToken?: string } = {},
    options: { signal?: AbortSignal } = {}
  ): Promise<HandoffResult> {
    const response = await this.http.request<HandoffResult>({
      method: OPERATIONS.conversationHandoff.method,
      path: pathFor('conversationHandoff', { creatorId, conversationId }),
      body: {
        ...(input.reason === undefined ? {} : { reason: input.reason }),
        ...(input.fencingToken === undefined ? {} : { fencingToken: input.fencingToken }),
      },
      idempotencyKey: false,
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    });
    return response.data;
  }

  /**
   * Route an event to the leases this client holds: a `lease.lost` naming a conversation (and token) held by
   * `withLease` aborts that hold. Call it from your event handler (`EventStream`, `FeedConsumer`, webhooks); returns
   * true when it ended a hold.
   */
  observe(event: PartnerEvent): boolean {
    if (event.type !== 'lease.lost') return false;
    const data = event.data as { conversationId?: unknown; fencingToken?: unknown; reason?: unknown };
    if (typeof data.conversationId !== 'string') return false;
    let ended = false;
    for (const hold of [...(this.active.get(data.conversationId) ?? [])]) {
      if (event.creatorId !== null && event.creatorId !== hold.creatorId) continue;
      if (typeof data.fencingToken === 'string' && data.fencingToken !== hold.token()) continue;
      hold.lose(new LeaseLostError(data.conversationId, typeof data.reason === 'string' ? data.reason : 'LEASE_LOST'));
      ended = true;
    }
    return ended;
  }

  /**
   * Acquire → run `fn(handle)` while the lease renews itself at a third of its lifetime → release (also when `fn`
   * throws or the caller's `signal` aborts). `handle.fencingToken` is current for the whole call. The lease is LOST —
   * `handle.signal` aborts with a `LeaseLostError`, renewal stops and nothing is released (it is not ours) — when a
   * renewal answers 409, when `observe()` sees its `lease.lost`, or when it lapses while renewals keep failing.
   * Acquire errors (`LeaseHeldError`, `AutomationPausedError`) are thrown as they are: the helper never loops.
   */
  async withLease<T>(
    creatorId: string,
    conversationId: string,
    fn: (lease: LeaseHandle) => Promise<T>,
    options: WithLeaseOptions = {}
  ): Promise<T> {
    const ttlSeconds = leaseTtlSeconds(options.ttlSeconds);
    let lease = await this.acquire(creatorId, conversationId, {
      ttlSeconds,
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    });
    const stop = new AbortController();
    let lostError: LeaseLostError | null = null;
    const lose = (error: LeaseLostError): void => {
      if (lostError !== null || stop.signal.aborted) return;
      lostError = error;
      this.logger.warn('conversation lease lost', { conversationId, reason: error.reason });
      stop.abort(error);
    };
    const onCallerAbort = (): void => stop.abort(options.signal?.reason);
    options.signal?.addEventListener('abort', onCallerAbort, { once: true });

    const hold: ActiveHold = { creatorId, token: () => lease.fencingToken, lose };
    const holds = this.active.get(conversationId) ?? new Set<ActiveHold>();
    holds.add(hold);
    this.active.set(conversationId, holds);

    let timer: ReturnType<typeof setTimeout> | null = null;
    let renewing: Promise<void> | null = null;
    const schedule = (): void => {
      if (stop.signal.aborted) return;
      const remaining = Date.parse(lease.expiresAt) - Date.now();
      // An unparseable expiresAt must not turn into a tight renewal loop against the API.
      const lifetimeMs = Number.isFinite(remaining) ? remaining : ttlSeconds * 1000;
      const every = options.renewEveryMs ?? Math.max(500, Math.floor(lifetimeMs * LEASE.renewFraction));
      timer = setTimeout(tick, Math.max(20, every));
      (timer as { unref?: () => void }).unref?.();
    };
    const tick = (): void => {
      renewing = this.renew(creatorId, conversationId, lease.fencingToken, { ttlSeconds, signal: stop.signal })
        .then((next) => {
          if (!stop.signal.aborted) lease = next;
        })
        .catch((error: unknown) => {
          if (stop.signal.aborted) return;
          if (error instanceof ConflictError) {
            lose(new LeaseLostError(conversationId, error.code, error));
          } else if (Date.parse(lease.expiresAt) <= Date.now()) {
            lose(new LeaseLostError(conversationId, 'EXPIRED', error));
          } else {
            this.logger.warn('lease renewal failed; retrying', { conversationId, error });
          }
        })
        .finally(() => {
          renewing = null;
          schedule();
        });
    };
    schedule();

    // Every write under the lease: refused locally once the lease is gone (never a token-less send), the CURRENT token
    // attached; STALE_FENCING_TOKEN / LEASE_HELD end the lease, AUTOMATION_PAUSED is temporary and keeps it.
    const messages = this.messages;
    const paidMessages = this.paidMessages;
    const fanReplies = this.fanReplies;
    const conversations = this.conversations;
    const need = <T>(resource: T | null): T => {
      if (resource === null) throw new ConfigurationError('lease.send/edit need the client\'s message resources (use EvvaPartnerClient)');
      return resource;
    };
    const underLease = async <R>(run: (token: string, signal: AbortSignal) => Promise<R>): Promise<R> => {
      if (stop.signal.aborted) throw lostError ?? new LeaseLostError(conversationId, 'RELEASED');
      try {
        return await run(lease.fencingToken, stop.signal);
      } catch (error) {
        if (error instanceof StaleFencingTokenError || error instanceof LeaseHeldError) {
          lose(new LeaseLostError(conversationId, error.code, error));
        }
        throw error;
      }
    };

    try {
      const handle: LeaseHandle = {
        get current() {
          return lease;
        },
        get fencingToken() {
          return lease.fencingToken;
        },
        signal: stop.signal,
        send: (input) =>
          underLease((fencingToken, signal) =>
            need(messages).send(creatorId, conversationId, { ...input, fencingToken, signal: input.signal ?? signal })
          ),
        sendText: (text, sendOptions = {}) =>
          underLease((fencingToken, signal) =>
            need(messages).sendText(creatorId, conversationId, text, { ...sendOptions, fencingToken, signal: sendOptions.signal ?? signal })
          ),
        sendPaid: (input) =>
          underLease((fencingToken, signal) =>
            need(paidMessages).send(creatorId, conversationId, { ...input, fencingToken, signal: input.signal ?? signal })
          ),
        sendAiFanReply: (body, callOptions = {}) =>
          underLease((fencingToken, signal) =>
            need(fanReplies).send(
              creatorId,
              { ...body, conversationRef: conversationId, fencingToken } as RequestBody<'sendAiFanReply'>,
              { ...callOptions, signal: callOptions.signal ?? signal }
            )
          ),
        edit: (messageId, body, callOptions = {}) =>
          underLease((fencingToken, signal) =>
            need(messages).edit(
              creatorId,
              conversationId,
              messageId,
              // The edit carries the lease's token in its body; the API refuses an edit while staff holds the lease.
              { ...body, fencingToken } as RequestBody<'editMessage'>,
              { ...callOptions, signal: callOptions.signal ?? signal }
            )
          ),
        retract: (messageId, callOptions = {}) =>
          underLease((fencingToken, signal) =>
            need(messages).retract(creatorId, conversationId, messageId, { ...callOptions, fencingToken, signal: callOptions.signal ?? signal })
          ),
        react: (messageId, body, callOptions = {}) =>
          underLease((fencingToken, signal) =>
            need(messages).react(creatorId, conversationId, messageId, { ...body, fencingToken } as RequestBody<'toggleMessageReaction'>, {
              ...callOptions,
              signal: callOptions.signal ?? signal,
            })
          ),
        pin: (body, callOptions = {}) =>
          underLease((fencingToken, signal) =>
            need(conversations).pinMessage(creatorId, conversationId, { ...body, fencingToken } as RequestBody<'pinMessage'>, {
              ...callOptions,
              signal: callOptions.signal ?? signal,
            })
          ),
        unpin: (callOptions = {}) =>
          underLease((fencingToken, signal) =>
            need(conversations).unpinMessage(creatorId, conversationId, { ...callOptions, fencingToken, signal: callOptions.signal ?? signal })
          ),
      };
      return await fn(handle);
    } finally {
      const wasLost = lostError !== null;
      if (!stop.signal.aborted) stop.abort(new Error('withLease finished'));
      if (timer !== null) clearTimeout(timer);
      if (renewing !== null) await renewing;
      options.signal?.removeEventListener('abort', onCallerAbort);
      holds.delete(hold);
      if (holds.size === 0) this.active.delete(conversationId);
      if (!wasLost) {
        try {
          await this.release(creatorId, conversationId, lease.fencingToken);
        } catch (error) {
          // The lease expires on its own; a failed release only delays the next holder by its TTL.
          this.logger.warn('lease release failed; it will expire', { conversationId, error });
        }
      }
    }
  }

  private async call<T>(
    creatorId: string,
    conversationId: string,
    action: LeaseAction,
    extra: Record<string, unknown>,
    signal: AbortSignal | undefined
  ): Promise<T> {
    const response = await this.http.request<T>({
      method: OPERATIONS.conversationLease.method,
      path: pathFor('conversationLease', { creatorId, conversationId }),
      body: { action, ...extra },
      // manageConversationLease declares no Idempotency-Key: none is sent and every action is attempted once (an
      // acquire's lost answer lapses in its TTL; renew and release are idempotent by token and simply happen again).
      idempotencyKey: false,
      ...(signal === undefined ? {} : { signal }),
    });
    return response.data;
  }
}
