import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ApprovalRequiredError,
  EvvaPartnerClient,
  FileDedupStore,
  RateLimitedError,
  StaticTokenProvider,
  WebhookHandler,
  isEventType,
  messageStatusWord,
  parseEventEnvelope,
  signWebhook,
} from '../src/index.js';
import { IDS, makeEvent, sendJson, startMockHttp, type MockHttpServer } from './helpers/mockHttp.js';

/**
 * Behaviours of the full application surface: 429 `details.level`, the 202 approval fields and the `Partner-Approval-Id`
 * re-send, the per-operation Idempotency-Key policy, the status waiters, grant-based byte downloads, the DTO status
 * words and a durable webhook dedup store that survives a restart.
 */

let server: MockHttpServer | null = null;
afterEach(async () => {
  await server?.close();
  server = null;
});

const ACC = `/partner/v1/accounts/${IDS.creator}`;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const fast = { sleep: async () => undefined, random: () => 0, initialDelayMs: 1, minDelayMs: 0, maxWaitMs: 60_000 } as const;

function evva(url: string, extra: { maxAttempts?: number } = {}): EvvaPartnerClient {
  return new EvvaPartnerClient({
    baseUrl: url,
    tokenProvider: new StaticTokenProvider('evpa_test_sdk2'),
    backoff: { baseMs: 1, maxMs: 2 },
    ...extra,
  });
}

describe('429 details.level (wait and retry — nothing is suspended)', () => {
  it('TOO_MANY_MESSAGES names the DM limit that refused; any other 429 has level null', async () => {
    let level: string | undefined = 'agency';
    server = await startMockHttp((_req, res) =>
      sendJson(
        res,
        429,
        { code: level === undefined ? 'RATE_LIMIT_EXCEEDED' : 'TOO_MANY_MESSAGES', error: 'slow down', details: { retryAfterSec: 120, ...(level === undefined ? {} : { level }) }, requestId: 'r1' },
        { 'retry-after': '120' }
      )
    );
    const client = evva(server.url);
    const refused = await client.messages.sendText(IDS.creator, IDS.conversation, 'hi').catch((e: unknown) => e);
    expect(refused).toBeInstanceOf(RateLimitedError);
    expect((refused as RateLimitedError).level).toBe('agency');
    expect((refused as RateLimitedError).retryAfterMs).toBe(120_000);
    expect(server.requests).toHaveLength(1); // Retry-After above the client's cap (60 s): surfaced, not slept
    level = 'galaxy';
    expect(((await client.messages.sendText(IDS.creator, IDS.conversation, 'hi').catch((e: unknown) => e)) as RateLimitedError).level).toBeNull();
    level = undefined;
    expect(((await client.conversations.unreadCount(IDS.creator).catch((e: unknown) => e)) as RateLimitedError).level).toBeNull();
  });
});

describe('conditional operations: 202 APPROVAL_REQUIRED and the Partner-Approval-Id re-send', () => {
  it('a conditional call raises ApprovalRequiredError with the 202 fields; the approved re-send carries the header and the same payload', async () => {
    let approved = false;
    server = await startMockHttp((req, res) => {
      if (req.headers['partner-approval-id'] === 'apr_000000000000000000000001') {
        approved = true;
        sendJson(res, 200, { id: 'ct_1' });
        return;
      }
      sendJson(res, 202, {
        code: 'APPROVAL_REQUIRED',
        error: 'a person must approve this action',
        approvalId: 'apr_000000000000000000000001',
        status: 'PENDING',
        reason: 'NO_POLICY',
        expiresAt: '2026-12-03T10:00:00.000Z',
        requestId: 'req_1',
      });
    });
    const client = evva(server.url);
    const pending = await client.content.delete(IDS.creator, 'ct_1').catch((e: unknown) => e);
    expect(pending).toBeInstanceOf(ApprovalRequiredError);
    const error = pending as ApprovalRequiredError;
    expect([error.approvalId, error.approvalStatus, error.approvalReason, error.expiresAt, error.status, error.requestId]).toEqual([
      'apr_000000000000000000000001',
      'PENDING',
      'NO_POLICY',
      '2026-12-03T10:00:00.000Z',
      202,
      'req_1',
    ]);
    expect(await client.content.delete(IDS.creator, 'ct_1', { approvalId: error.approvalId })).toEqual({ id: 'ct_1' });
    expect(approved).toBe(true);
    expect(server.requests.map((r) => `${r.method} ${r.path}`)).toEqual([`DELETE ${ACC}/content/ct_1`, `DELETE ${ACC}/content/ct_1`]);
  });

  it('a keyed conditional act: the 202 is never retried, and the approved re-send is a NEW logical call (fresh key)', async () => {
    server = await startMockHttp((req, res) =>
      req.headers['partner-approval-id'] === undefined
        ? sendJson(res, 202, { code: 'APPROVAL_REQUIRED', error: 'x', approvalId: 'apr_000000000000000000000002', status: 'PENDING', reason: 'LIMIT_EXCEEDED', expiresAt: 't' })
        : sendJson(res, 201, { listing: { ref: 'l1' } })
    );
    const client = evva(server.url);
    const body = { title: 'Custom video' } as never;
    const pending = (await client.marketplace.listings.create(IDS.creator, body).catch((e: unknown) => e)) as ApprovalRequiredError;
    expect(pending.approvalReason).toBe('LIMIT_EXCEEDED');
    await client.marketplace.listings.create(IDS.creator, body, { approvalId: pending.approvalId });
    const [first, second] = server.requests;
    expect(server.requests).toHaveLength(2);
    expect(first!.json).toEqual(second!.json);
    expect(UUID_V4.test(String(first!.headers['idempotency-key']))).toBe(true);
    expect(UUID_V4.test(String(second!.headers['idempotency-key']))).toBe(true);
    expect(first!.headers['idempotency-key']).not.toBe(second!.headers['idempotency-key']);
  });
});

describe('authorship is declared on every application send', () => {
  it('mass messages (create, update, queue), order-chat and AI fan-reply sends default to AI_AUTOMATED; an operator authorship needs operatorRef', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { ok: true }));
    const client = evva(server.url);
    await client.massMessages.create(IDS.creator, { body: 'hi all', blurPreview: false });
    await client.massMessages.update(IDS.creator, 'mm_1', { body: 'hi all' } as never);
    await client.massMessages.queue(IDS.creator, 'mm_1');
    await client.massMessages.queue(IDS.creator, 'mm_1', { authorship: 'HUMAN_AUTHORED', operatorRef: 'op-7' });
    await client.orders.sendMessage(IDS.creator, 'ord_1', { body: 'on its way' } as never);
    await client.ai.fanReplies.send(IDS.creator, { suggestionRef: 's1' } as never);
    const declared = server.requests.map((r) => [(r.json as { authorship?: string }).authorship, (r.json as { operatorRef?: string }).operatorRef]);
    expect(declared).toEqual([
      ['AI_AUTOMATED', undefined],
      ['AI_AUTOMATED', undefined],
      ['AI_AUTOMATED', undefined],
      ['HUMAN_AUTHORED', 'op-7'],
      ['AI_AUTOMATED', undefined],
      ['AI_AUTOMATED', undefined],
    ]);
    await expect(client.massMessages.queue(IDS.creator, 'mm_1', { authorship: 'HUMAN_AUTHORED' })).rejects.toThrow(/operatorRef/);
    expect(server.requests).toHaveLength(6);
  });
});

describe('the per-operation Idempotency-Key policy (only safe operations are retried)', () => {
  it('required: a key is always sent and `false` is refused; optional: a caller key is sent and retried; none: no key, one attempt', async () => {
    let calls = 0;
    server = await startMockHttp((_req, res) => {
      calls += 1;
      if (calls === 1) sendJson(res, 503, { code: 'SERVICE_UNAVAILABLE', error: 'busy', requestId: 'r' });
      else sendJson(res, 201, { template: { ref: 't1' } });
    });
    const client = evva(server.url);
    await expect(client.marketplace.listings.publish(IDS.creator, 'l1', { expectedVersion: '1' }, { idempotencyKey: false })).rejects.toThrow(
      /requires an Idempotency-Key/
    );
    // optional (createMessageTemplate): the caller's key, retried after the 503 with the SAME key.
    await client.templates.create(IDS.creator, { name: 'Hi', body: 'hello' } as never, { idempotencyKey: 'tpl-1' });
    expect(server.requests.map((r) => r.headers['idempotency-key'])).toEqual(['tpl-1', 'tpl-1']);
    // none (createMediaAlbum): no key, and a 503 is not retried.
    calls = 0;
    await expect(client.media.albums.create(IDS.creator, { name: 'A' } as never)).rejects.toMatchObject({ status: 503 });
    expect(server.requests.at(-1)!.headers['idempotency-key']).toBeUndefined();
    expect(server.requests).toHaveLength(3);
    await expect(client.media.albums.create(IDS.creator, { name: 'A' } as never, { idempotencyKey: 'x' })).rejects.toThrow(/takes no Idempotency-Key/);
  });
});

describe('status waiters (backoff + full jitter; prefer events)', () => {
  function sequence(bodies: unknown[]): (req: unknown, res: Parameters<Parameters<typeof startMockHttp>[0]>[1]) => void {
    let i = 0;
    return (_req, res) => sendJson(res, 200, bodies[Math.min(i++, bodies.length - 1)]);
  }

  it('media.waitUntilProcessed polls the status route until ready/failed/unavailable', async () => {
    server = await startMockHttp(
      sequence([
        { assets: [{ mediaAssetId: 'ma_1', state: 'processing' }] },
        { assets: [{ mediaAssetId: 'ma_1', state: 'processing' }] },
        { assets: [{ mediaAssetId: 'ma_1', state: 'ready' }] },
      ])
    );
    const result = await evva(server.url).media.waitUntilProcessed(IDS.creator, 'ma_1', fast);
    expect(result).toEqual({ mediaAssetId: 'ma_1', state: 'ready' });
    expect(server.requests).toHaveLength(3);
    expect(server.requests[0]!.query.get('ids')).toBe('ma_1');
  });

  it('AI jobs: studio image, workflow run, automation run and fan-reply suggestion wait for a terminal state', async () => {
    server = await startMockHttp((req, res) => {
      const done = server!.requests.filter((r) => r.path === req.path).length > 1;
      if (req.path.includes('/studio/images/')) sendJson(res, 200, { generation: { ref: 'g', state: done ? 'SUCCEEDED' : 'RUNNING' } });
      else if (req.path.includes('/workflows/runs/')) sendJson(res, 200, { run: { state: done ? 'FAILED' : 'PLANNED' } });
      else if (req.path.includes('/automations/runs/')) sendJson(res, 200, { run: { state: done ? 'CANCELLED' : 'RUNNING' } });
      else sendJson(res, 200, { suggestion: { state: done ? 'READY' : 'PENDING', ...(done ? { text: 'hey' } : {}) } });
    });
    const client = evva(server.url);
    expect(await client.ai.studio.waitForImage(IDS.creator, 'g', fast)).toEqual({ generation: { ref: 'g', state: 'SUCCEEDED' } });
    expect(await client.ai.workflows.waitForRun(IDS.creator, 'r1', fast)).toEqual({ run: { state: 'FAILED' } });
    expect(await client.ai.automations.waitForRun(IDS.creator, 'r2', fast)).toEqual({ run: { state: 'CANCELLED' } });
    expect(await client.ai.fanReplies.waitForSuggestion(IDS.creator, 's1', fast)).toEqual({ suggestion: { state: 'READY', text: 'hey' } });
    expect(server.requests).toHaveLength(8);
  });

  it('content.waitUntilPublished waits while the scheduled post is a DRAFT; a 503 on the way waits its Retry-After and continues', async () => {
    let i = 0;
    server = await startMockHttp((_req, res) => {
      i += 1;
      if (i === 2) sendJson(res, 503, { code: 'SERVICE_UNAVAILABLE', error: 'busy', requestId: 'r' }, { 'retry-after': '0' });
      else sendJson(res, 200, { item: { id: 'ct_1', status: i >= 3 ? 'PUBLISHED' : 'DRAFT' } });
    });
    const client = evva(server.url, { maxAttempts: 1 });
    const envelope = await client.content.waitUntilPublished(IDS.creator, 'ct_1', fast);
    expect((envelope as { item: { status: string } }).item.status).toBe('PUBLISHED');
  });
});

describe('byte grants', () => {
  it('download = createMediaFetchGrant({role}) + fetchMediaAssetBytes(grant) with the same bearer; the bytes are streamed, not parsed', async () => {
    server = await startMockHttp((req, res) => {
      if (req.path.endsWith('/fetch-grant')) {
        sendJson(res, 201, { mediaAssetId: 'ma_1', role: 'preview', mimeType: 'image/png', sizeBytes: 3, url: `${ACC}/media/assets/ma_1/bytes?grant=g%2F1`, expiresAt: 't' });
        return;
      }
      res.writeHead(200, { 'content-type': 'application/octet-stream' });
      res.end(Buffer.from([0, 255, 7]));
    });
    const { grant, response } = await evva(server.url).media.download(IDS.creator, 'ma_1', { role: 'preview' });
    expect(grant.mimeType).toBe('image/png');
    expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([0, 255, 7]);
    const bytes = server.requests[1]!;
    expect(`${bytes.method} ${bytes.path}`).toBe(`GET ${ACC}/media/assets/ma_1/bytes`);
    expect(bytes.query.get('grant')).toBe('g/1');
    expect(bytes.headers.authorization).toBe('Bearer evpa_test_sdk2');
  });

  it('a grant URL that is not this asset\'s bytes path on the API is refused — the bearer never leaves for another URL', async () => {
    server = await startMockHttp((_req, res) =>
      sendJson(res, 201, { mediaAssetId: 'ma_1', role: 'preview', mimeType: 'image/png', sizeBytes: 3, url: 'https://elsewhere.example/steal?grant=g', expiresAt: 't' })
    );
    await expect(evva(server.url).media.download(IDS.creator, 'ma_1', { role: 'preview' })).rejects.toMatchObject({ code: 'UNEXPECTED_GRANT_URL' });
    expect(server.requests).toHaveLength(1);
  });
});

describe('message status words: the REST DTO\'s own names', () => {
  it('purchased wins over the receipt; a fan\'s message has none', () => {
    expect(messageStatusWord({ receipt: 'sent', paid: null })).toBe('sent');
    expect(messageStatusWord({ receipt: 'delivered' })).toBe('delivered');
    expect(messageStatusWord({ receipt: 'read', paid: { purchased: true } })).toBe('purchased');
    expect(messageStatusWord({ receipt: 'read', paid: { purchased: false } })).toBe('read');
    expect(messageStatusWord({ receipt: null, paid: null })).toBeNull();
  });

  it('every event carries the reading application\'s buyerRef (A1) in data, typed', () => {
    const event = parseEventEnvelope(makeEvent(1, { data: { messageId: 'm', conversationId: 'c', senderRole: 'USER', buyerRef: 'buyer_aaaaaaaaaaaaaaaaaaaaaa' } }));
    expect(isEventType(event, 'message.received') ? event.data.buyerRef : undefined).toBe('buyer_aaaaaaaaaaaaaaaaaaaaaa');
  });
});

describe('webhooks: a PERSISTENT dedup store survives an application restart', () => {
  it('handled before the restart → a duplicate after it (new store, new handler, same file)', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'evva-webhook-dedup-'));
    try {
      const secret = `whsec_${randomBytes(32).toString('base64')}`;
      const ts = 1_800_000_000;
      const body = JSON.stringify(makeEvent(7));
      const delivery = { headers: { 'webhook-id': 'evt_0007', 'webhook-timestamp': String(ts), 'webhook-signature': signWebhook({ secret, id: 'evt_0007', timestamp: ts, body }) }, body };
      const handled: string[] = [];
      const start = async () => {
        const store = await FileDedupStore.open(join(dir, 'webhook-dedup.log'), { now: () => ts * 1000 });
        const handler = new WebhookHandler({ secret, dedupStore: store, now: () => ts * 1000, onEvent: (event) => void handled.push(event.eventId) });
        return { store, handler };
      };
      const first = await start();
      expect(await first.handler.handle(delivery)).toMatchObject({ outcome: 'handled', status: 204 });
      await first.store.close(); // the process stops (graceful) …
      const second = await start(); // … and starts again
      expect(await second.handler.handle(delivery)).toMatchObject({ outcome: 'duplicate', status: 204, eventId: 'evt_0007' });
      await second.store.close();
      expect(handled).toEqual(['evt_0007']);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe('fans are named by the application\'s buyerRef; subscribers page by offset', () => {
  it('a fan method puts the buyerRef in the fan path segment; the sandbox simulation is keyed', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 201, { sandbox: true, kind: 'tip', sourceEvents: [], events: [], conversationId: null, messageId: null }));
    const client = evva(server.url);
    await client.fans.createNote(IDS.creator, 'buyer_ref_1', { body: 'prefers short replies' });
    await client.fans.mute(IDS.creator, 'buyer_ref_1');
    const simulation = await client.sandbox.simulateTip(IDS.creator, { conversationId: 'conv_1' }, { idempotencyKey: 'tip-1' });
    expect(simulation.kind).toBe('tip');
    const [note, mute, tip] = server.requests;
    expect(`${note!.method} ${note!.path}`).toBe(`POST ${ACC}/fans/buyer_ref_1/notes`);
    expect(note!.json).toEqual({ body: 'prefers short replies' });
    expect(note!.headers['idempotency-key']).toMatch(UUID_V4);
    expect(`${mute!.method} ${mute!.path}`).toBe(`PUT ${ACC}/fans/buyer_ref_1/mute`);
    expect(mute!.headers['idempotency-key']).toBeUndefined();
    expect(`${tip!.method} ${tip!.path}`).toBe(`POST /partner/v1/sandbox/creators/${IDS.creator}/simulate/tip`);
    expect(tip!.headers['idempotency-key']).toBe('tip-1');
    expect(tip!.json).toEqual({ conversationId: 'conv_1' });
  });

  it('subscribers.iterate walks skip/take until total, and stops on an empty page', async () => {
    const all = Array.from({ length: 5 }, (_, i) => ({ buyerRef: `b${i}` }));
    server = await startMockHttp((req, res) => {
      const skip = Number(req.query.get('skip'));
      const take = Number(req.query.get('take'));
      sendJson(res, 200, { total: all.length, skip, take, items: all.slice(skip, skip + take) });
    });
    const seen: string[] = [];
    for await (const row of evva(server.url).subscribers.iterate(IDS.creator, { take: 2 })) seen.push((row as { buyerRef: string }).buyerRef);
    expect(seen).toEqual(['b0', 'b1', 'b2', 'b3', 'b4']);
    expect(server.requests.map((r) => `${r.query.get('skip')}/${r.query.get('take')}`)).toEqual(['0/2', '2/2', '4/2']);
  });
});
