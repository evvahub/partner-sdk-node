import { afterEach, describe, expect, it } from 'vitest';
import {
  APPLICATION_SCOPES,
  BUYER_CONTACT_REFUSALS,
  BUYER_INTEREST_SIGNALS,
  ConflictError,
  ERROR_CODES,
  EVENT_TYPES,
  EvvaPartnerClient,
  NotFoundError,
  OPERATIONS,
  RateLimitedError,
  StaticTokenProvider,
  buyerContactRefusalOf,
  isEventType,
  parseEventEnvelope,
  type BuyerInterestSummary,
} from '../src/index.js';
import { IDS, makeEvent, sendJson, startMockHttp, type MockHttpServer } from './helpers/mockHttp.js';

/**
 * Buyer interest and first contact: the list (window, signal filter, cursor walk), one buyer's detail, opening a first
 * conversation and its refusals (409 BUYER_NOT_CONTACTABLE with a typed reason, 429 COLD_CONTACT_LIMIT_REACHED), the
 * sandbox simulation, and the `buyer.interest` event. Synthetic ids only.
 */

let server: MockHttpServer | null = null;
afterEach(async () => {
  await server?.close();
  server = null;
});

const ACC = `/partner/v1/accounts/${IDS.creator}`;
const BUYER = 'buyer_Q7mK2vX9pL4nR8sT1wZ3yB';
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function evva(url: string): EvvaPartnerClient {
  return new EvvaPartnerClient({ baseUrl: url, tokenProvider: new StaticTokenProvider('evpa_test_bi'), backoff: { baseMs: 1, maxMs: 2 } });
}

function summary(n: number, extra: Partial<BuyerInterestSummary> = {}): BuyerInterestSummary {
  return {
    buyerRef: `buyer_${String(n).padStart(22, '0')}`,
    fanRef: null,
    firstSeenAt: '2026-12-19T18:00:00.000Z',
    lastSeenAt: '2026-12-22T09:00:00.000Z',
    signals: { profile_viewed: { count: 3, lastAt: '2026-12-22T09:00:00.000Z' } },
    isFollower: false,
    isSubscriber: false,
    conversationId: null,
    contact: { eligible: true, reason: null },
    ...extra,
  };
}

describe('the contract: scope, event type, operations, error codes', () => {
  it('read:buyer_interest, buyer.interest, the four operations (open: no key; simulate: keyed) and the new codes', () => {
    expect(APPLICATION_SCOPES).toContain('read:buyer_interest');
    expect(EVENT_TYPES).toContain('buyer.interest');
    expect([OPERATIONS.listBuyerInterest.method, OPERATIONS.listBuyerInterest.path]).toEqual(['GET', '/partner/v1/accounts/:creatorId/buyer-interest']);
    expect([OPERATIONS.getBuyerInterest.method, OPERATIONS.getBuyerInterest.path]).toEqual(['GET', '/partner/v1/accounts/:creatorId/buyers/:buyerRef/interest']);
    expect([OPERATIONS.openBuyerConversation.method, OPERATIONS.openBuyerConversation.path, OPERATIONS.openBuyerConversation.idempotency]).toEqual([
      'POST',
      '/partner/v1/accounts/:creatorId/buyers/:buyerRef/conversation',
      'none',
    ]);
    expect(OPERATIONS.openBuyerConversation.scopes).toEqual(['read:buyer_interest', 'write:messages']);
    expect([OPERATIONS.simulateSandboxInterest.path, OPERATIONS.simulateSandboxInterest.idempotency]).toEqual([
      '/partner/v1/sandbox/creators/:creatorId/simulate/interest',
      'optional',
    ]);
    expect([ERROR_CODES.buyerNotContactable, ERROR_CODES.coldContactLimitReached, ERROR_CODES.contentNotFound]).toEqual([
      'BUYER_NOT_CONTACTABLE',
      'COLD_CONTACT_LIMIT_REACHED',
      'CONTENT_NOT_FOUND',
    ]);
    expect(BUYER_INTEREST_SIGNALS).toContain('creator_saved');
    expect(BUYER_CONTACT_REFUSALS).toEqual(['NO_RECENT_INTEREST', 'ACTIVITY_SHARING_OFF', 'BLOCKED', 'MUTED', 'PROMOTIONAL_OPT_OUT']);
  });
});

describe('buyerInterest.list / iterate / get', () => {
  it('list sends the window, signal, cursor and limit as query parameters', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { items: [summary(1)], nextCursor: null }));
    const page = await evva(server.url).buyerInterest.list(IDS.creator, { since: '2026-12-15', signal: 'content_liked', cursor: 'cur_1', limit: 100 });
    expect(page.items[0]!.contact).toEqual({ eligible: true, reason: null });
    const [req] = server.requests;
    expect(`${req!.method} ${req!.path}`).toBe(`GET ${ACC}/buyer-interest`);
    expect(Object.fromEntries(req!.query)).toEqual({ since: '2026-12-15', signal: 'content_liked', cursor: 'cur_1', limit: '100' });
    expect(req!.headers['idempotency-key']).toBeUndefined();
  });

  it('iterate walks nextCursor → cursor, keeps the window and signal on every page, and goes on past an EMPTY page', async () => {
    const pages: Record<string, { items: BuyerInterestSummary[]; nextCursor: string | null }> = {
      first: { items: [summary(1), summary(2)], nextCursor: 'c2' },
      c2: { items: [], nextCursor: 'c3' }, // a short (empty) page while nextCursor is not null: keep reading
      c3: { items: [summary(3)], nextCursor: null },
    };
    server = await startMockHttp((req, res) => sendJson(res, 200, pages[req.query.get('cursor') ?? 'first']));
    const seen: string[] = [];
    for await (const buyer of evva(server.url).buyerInterest.iterate(IDS.creator, { since: '2026-12-15', signal: 'followed', limit: 2 })) {
      seen.push(buyer.buyerRef!);
    }
    expect(seen).toEqual([summary(1).buyerRef, summary(2).buyerRef, summary(3).buyerRef]);
    expect(server.requests.map((r) => [r.query.get('cursor'), r.query.get('since'), r.query.get('signal'), r.query.get('limit')])).toEqual([
      [null, '2026-12-15', 'followed', '2'],
      ['c2', '2026-12-15', 'followed', '2'],
      ['c3', '2026-12-15', 'followed', '2'],
    ]);
  });

  it('client.iterate reaches the same walk generically, and a repeated cursor is refused (PAGINATION_LOOP)', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { items: [summary(1)], nextCursor: 'same' }));
    const walk = evva(server.url).iterate('listBuyerInterest', { path: { creatorId: IDS.creator } });
    await expect(walk.toArray()).rejects.toMatchObject({ code: 'PAGINATION_LOOP' });
    expect(server.requests.map((r) => r.query.get('cursor'))).toEqual([null, 'same']);
  });

  it('get puts the buyerRef in the path and sends since; 404 is a NotFoundError', async () => {
    const detail = {
      interest: summary(1, { buyerRef: BUYER, isFollower: true }),
      days: [{ day: '2026-12-22', signal: 'content_liked', count: 4, lastAt: '2026-12-22T09:00:00.000Z' }],
    };
    let status = 200;
    server = await startMockHttp((_req, res) =>
      status === 200 ? sendJson(res, 200, detail) : sendJson(res, 404, { code: 'NOT_FOUND', error: 'Buyer not found', requestId: 'r404' })
    );
    const client = evva(server.url);
    const got = await client.buyerInterest.get(IDS.creator, BUYER, { since: '2026-12-15T00:00:00.000Z' });
    expect([got.interest.buyerRef, got.days[0]!.signal, got.days[0]!.count]).toEqual([BUYER, 'content_liked', 4]);
    expect(`${server.requests[0]!.method} ${server.requests[0]!.path}?${server.requests[0]!.query.toString()}`).toBe(
      `GET ${ACC}/buyers/${BUYER}/interest?since=2026-12-15T00%3A00%3A00.000Z`
    );
    status = 404;
    const missing = await client.buyerInterest.get(IDS.creator, 'buyer_unknown').catch((e: unknown) => e);
    expect(missing).toBeInstanceOf(NotFoundError);
    expect((missing as NotFoundError).requestId).toBe('r404');
  });
});

describe('buyerInterest.openConversation — first contact', () => {
  it('POSTs with no body and no Idempotency-Key, and returns {conversationId, opened, coldContact}', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { conversationId: 'cv_new', opened: true, coldContact: true }));
    const opened = await evva(server.url).buyerInterest.openConversation(IDS.creator, BUYER);
    expect(opened).toEqual({ conversationId: 'cv_new', opened: true, coldContact: true });
    const [req] = server.requests;
    expect(`${req!.method} ${req!.path}`).toBe(`POST ${ACC}/buyers/${BUYER}/conversation`);
    expect(req!.headers['idempotency-key']).toBeUndefined();
    expect(req!.text).toBe('');
  });

  it('a caller key is refused before anything is sent: the route takes none', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, {}));
    await expect(evva(server.url).buyerInterest.openConversation(IDS.creator, BUYER, { idempotencyKey: 'k1' })).rejects.toThrow(/takes no Idempotency-Key/);
    expect(server.requests).toHaveLength(0);
  });

  it('409 BUYER_NOT_CONTACTABLE → a ConflictError whose typed reason buyerContactRefusalOf reads; attempted once, never retried', async () => {
    let reason: unknown = 'PROMOTIONAL_OPT_OUT';
    let code = 'BUYER_NOT_CONTACTABLE';
    server = await startMockHttp((_req, res) => sendJson(res, 409, { code, error: 'This buyer cannot be contacted first', details: { reason }, requestId: 'r409' }));
    const client = evva(server.url);
    for (const word of BUYER_CONTACT_REFUSALS) {
      reason = word;
      const refused = await client.buyerInterest.openConversation(IDS.creator, BUYER).catch((e: unknown) => e);
      expect(refused).toBeInstanceOf(ConflictError);
      expect([(refused as ConflictError).code, (refused as ConflictError).requestId, buyerContactRefusalOf(refused)]).toEqual(['BUYER_NOT_CONTACTABLE', 'r409', word]);
    }
    expect(server.requests).toHaveLength(BUYER_CONTACT_REFUSALS.length);
    // A reason this SDK version does not know: null, the raw value kept in details.
    reason = 'SOMETHING_NEW';
    const unknown = (await client.buyerInterest.openConversation(IDS.creator, BUYER).catch((e: unknown) => e)) as ConflictError;
    expect([buyerContactRefusalOf(unknown), (unknown.details as { reason: string }).reason]).toEqual([null, 'SOMETHING_NEW']);
    // Another 409 (or anything that is not an API error) has no first-contact reason, whatever its details say.
    reason = 'MUTED';
    code = 'CONVERSATION_ADVANCED';
    expect(buyerContactRefusalOf(await client.buyerInterest.openConversation(IDS.creator, BUYER).catch((e: unknown) => e))).toBeNull();
    expect([buyerContactRefusalOf(new Error('x')), buyerContactRefusalOf(undefined)]).toEqual([null, null]);
  });

  it('429 COLD_CONTACT_LIMIT_REACHED → a RateLimitedError with that code and Retry-After; not retried', async () => {
    server = await startMockHttp((_req, res) =>
      sendJson(
        res,
        429,
        { code: 'COLD_CONTACT_LIMIT_REACHED', error: 'The daily limit of first contacts is reached', details: { retryAfterSec: 4320 }, requestId: 'r429' },
        { 'retry-after': '4320' }
      )
    );
    const limited = await evva(server.url).buyerInterest.openConversation(IDS.creator, BUYER).catch((e: unknown) => e);
    expect(limited).toBeInstanceOf(RateLimitedError);
    expect([(limited as RateLimitedError).code, (limited as RateLimitedError).retryAfterMs, (limited as RateLimitedError).level]).toEqual([
      ERROR_CODES.coldContactLimitReached,
      4_320_000,
      null,
    ]);
    expect(buyerContactRefusalOf(limited)).toBeNull();
    expect(server.requests).toHaveLength(1);
  });

  it('503 while the limits cannot be checked: surfaced, not retried (nothing was opened, and the route takes no key)', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 503, { code: 'SERVICE_UNAVAILABLE', error: 'Try again shortly', requestId: 'r' }, { 'retry-after': '1' }));
    await expect(evva(server.url).buyerInterest.openConversation(IDS.creator, BUYER)).rejects.toMatchObject({ status: 503 });
    expect(server.requests).toHaveLength(1);
  });
});

describe('sandbox.simulateInterest', () => {
  it('sends {signal, contentId?, conversationId?} with a generated (or the caller\'s) Idempotency-Key', async () => {
    server = await startMockHttp((_req, res) =>
      sendJson(res, 201, {
        sandbox: true,
        kind: 'interest',
        sourceEvents: ['engagement.reaction.changed'],
        events: [{ type: 'buyer.interest', conversationId: null }],
        conversationId: null,
        messageId: null,
      })
    );
    const client = evva(server.url);
    const simulation = await client.sandbox.simulateInterest(IDS.creator, { signal: 'content_liked', contentId: 'ct_1' });
    expect([simulation.kind, simulation.events[0]!.type]).toEqual(['interest', 'buyer.interest']);
    await client.sandbox.simulateInterest(IDS.creator, { signal: 'commented', conversationId: 'cv_9' }, { idempotencyKey: 'interest-1' });
    const [liked, commented] = server.requests;
    expect(`${liked!.method} ${liked!.path}`).toBe(`POST /partner/v1/sandbox/creators/${IDS.creator}/simulate/interest`);
    expect(liked!.json).toEqual({ signal: 'content_liked', contentId: 'ct_1' });
    expect(liked!.headers['idempotency-key']).toMatch(UUID_V4);
    expect(commented!.json).toEqual({ signal: 'commented', conversationId: 'cv_9' });
    expect(commented!.headers['idempotency-key']).toBe('interest-1');
  });

  it('404 CONTENT_NOT_FOUND surfaces as a NotFoundError with its code', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 404, { code: 'CONTENT_NOT_FOUND', error: 'Content not found', requestId: 'r' }));
    const missing = await evva(server.url).sandbox.simulateInterest(IDS.creator, { signal: 'content_saved', contentId: 'ct_x' }).catch((e: unknown) => e);
    expect(missing).toBeInstanceOf(NotFoundError);
    expect((missing as NotFoundError).code).toBe(ERROR_CODES.contentNotFound);
  });
});

describe('the buyer.interest event', () => {
  it('parses and narrows: signal, contentId, buyerRef (no conversation), sandbox; hour-rounded instants pass through', () => {
    const event = parseEventEnvelope(
      makeEvent(1, {
        type: 'buyer.interest',
        occurredAt: '2026-12-22T09:00:00.000Z',
        publishedAt: '2026-12-22T09:00:00.000Z',
        conversationId: null,
        data: { signal: 'content_liked', contentId: 'ct_1', buyerRef: BUYER, sandbox: true },
      })
    );
    expect(isEventType(event, 'buyer.interest')).toBe(true);
    if (!isEventType(event, 'buyer.interest')) return;
    const { signal, contentId, buyerRef, sandbox } = event.data;
    expect([signal, contentId, buyerRef, sandbox, event.conversationId, event.occurredAt]).toEqual([
      'content_liked',
      'ct_1',
      BUYER,
      true,
      null,
      '2026-12-22T09:00:00.000Z',
    ]);
  });

  it('a signal this SDK version does not know is passed through, not refused', () => {
    const event = parseEventEnvelope(makeEvent(2, { type: 'buyer.interest', conversationId: null, data: { signal: 'story_viewed', contentId: null, buyerRef: BUYER } }));
    expect(isEventType(event, 'buyer.interest') ? event.data.signal : undefined).toBe('story_viewed');
    expect((BUYER_INTEREST_SIGNALS as readonly string[]).includes('story_viewed')).toBe(false);
  });

  it('subscriber.* and a fan\'s comment.created name the buyer without a conversation', () => {
    const started = parseEventEnvelope(makeEvent(3, { type: 'subscriber.started', conversationId: null, data: { buyerRef: BUYER } }));
    expect(isEventType(started, 'subscriber.started') ? started.data.buyerRef : undefined).toBe(BUYER);
    const comment = parseEventEnvelope(
      makeEvent(4, {
        type: 'comment.created',
        conversationId: null,
        data: { commentId: 'cm_1', targetKind: 'CONTENT', contentId: 'ct_1', authorRole: 'FAN', createdAt: '2026-12-22T09:12:00.000Z', buyerRef: BUYER },
      })
    );
    expect(isEventType(comment, 'comment.created') ? [comment.data.contentId, comment.data.buyerRef] : undefined).toEqual(['ct_1', BUYER]);
  });
});
