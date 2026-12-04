import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ApprovalRequiredError,
  AutomationPausedError,
  ConfigurationError,
  ConflictError,
  ConversationAdvancedError,
  LeaseHeldError,
  LeaseLostError,
  StaleFencingTokenError,
  EvvaPartnerClient,
  PAGING,
  Paginator,
  RESERVED_HEADERS,
  pagingOf,
  StaticTokenProvider,
  bulkItemIdempotencyKey,
  formatMinor,
  pathFor,
  OPERATIONS,
} from '../src/index.js';
import { IDS, makeEvent, sendJson, startMockHttp, type MockHttpServer, type RecordedRequest } from './helpers/mockHttp.js';

let server: MockHttpServer | null = null;
afterEach(async () => {
  await server?.close();
  server = null;
});

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const ACC = `/partner/v1/accounts/${IDS.creator}`;
const CONV = `${ACC}/conversations/${IDS.conversation}`;

function evva(url: string): EvvaPartnerClient {
  return new EvvaPartnerClient({ baseUrl: url, tokenProvider: new StaticTokenProvider('evpa_test_res') });
}

describe('contract helpers', () => {
  it('pathFor expands and URI-encodes every segment', () => {
    expect(pathFor('messageSend', { creatorId: 'a/b', conversationId: 'c d' })).toBe(
      '/partner/v1/accounts/a%2Fb/conversations/c%20d/messages'
    );
    expect(() => pathFor('messageSend', { creatorId: '', conversationId: 'x' })).toThrow(/creatorId/);
  });

  it('every operation lives under /partner/v1 and names every placeholder in params', () => {
    for (const [name, operation] of Object.entries(OPERATIONS)) {
      expect(operation.path.startsWith('/partner/v1/'), name).toBe(true);
      const placeholders = Array.from(operation.path.matchAll(/:([A-Za-z]+)/g), (m) => m[1]);
      expect(placeholders, name).toEqual([...operation.params]);
      expect(['SERVED', 'PROPOSED']).toContain(operation.status);
    }
  });
});

describe('discovery and accounts', () => {
  it('app.me / app.capabilities / accounts.list', async () => {
    server = await startMockHttp((req, res) => {
      // The served M2 bodies (applicationRouter.ts).
      if (req.path === '/partner/v1/app/me') {
        return sendJson(res, 200, {
          application: { id: IDS.application, name: 'CRM', clientId: 'evc_x', status: 'ACTIVE', environment: 'SANDBOX', allowedScopes: [], createdAt: 't', lastUsedAt: null },
          agency: { id: IDS.agency },
          environment: 'SANDBOX',
          scopes: ['read:messages'],
          rateLimits: {},
        });
      }
      if (req.path === '/partner/v1/app/capabilities') {
        return sendJson(res, 200, {
          apiVersion: 'v1',
          principal: 'application',
          operations: [{ operation: 'messages.send', method: 'POST', path: '/partner/v1/accounts/:creatorId/conversations/:conversationId/messages', scopes: ['write:messages'] }],
          authentication: {},
        });
      }
      if (req.path === '/partner/v1/accounts') {
        return sendJson(res, 200, { items: [{ creatorId: 'cr_a' }, { creatorId: 'cr_b' }] });
      }
      sendJson(res, 404, { code: 'NOT_FOUND', error: 'no' });
    });
    const client = evva(server.url);
    const me = await client.app.me();
    expect(me.environment).toBe('SANDBOX');
    expect(me.application.id).toBe(IDS.application);
    expect(me.agency.id).toBe(IDS.agency);
    expect((await client.app.capabilities()).operations.map((op) => op.operation)).toEqual(['messages.send']);
    // listAccounts takes no query and is not paged: one answer, nothing sent beyond the path.
    const creators = (await client.accounts.list()).items;
    expect(creators.map((c) => c.creatorId)).toEqual(['cr_a', 'cr_b']);
    expect(server.requests.filter((r) => r.path === '/partner/v1/accounts').map((r) => [...r.query.keys()])).toEqual([[]]);
  });
});

describe('per-call headers', () => {
  it('an extra header goes out as given; a RESERVED one (the one list of 11, any case) raises before anything is sent', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { ok: true }));
    const client = evva(server.url);
    await client.call('getUnreadCount', { path: { creatorId: IDS.creator } }, { headers: { 'X-Creator-Id': IDS.creator } });
    expect(server.requests[0]!.headers['x-creator-id']).toBe(IDS.creator);
    expect(RESERVED_HEADERS).toHaveLength(11);
    for (const name of RESERVED_HEADERS) {
      for (const spelled of [name, name.toLowerCase(), name.toUpperCase()]) {
        await expect(client.call('getApplicationMe', { path: {} }, { headers: { [spelled]: 'x' } })).rejects.toThrow(TypeError);
        await expect(client.call('sendMessage', { path: { creatorId: IDS.creator, conversationId: 'cv_1' }, body: { body: 'hi' } }, { headers: { [spelled]: 'x' } })).rejects.toThrow(/reserved/);
      }
    }
    // nothing but the first call went out: a reserved header never reaches the wire, dropped or not
    expect(server.requests).toHaveLength(1);
  });
});

describe('pagination', () => {
  it('conversations.iterate walks every page with the spec\'s cursor and sends only the spec\'s parameters', async () => {
    server = await startMockHttp((req, res) => {
      const cursor = req.query.get('cursor');
      const pages: Record<string, unknown> = {
        none: { items: [{ id: 'c1' }, { id: 'c2' }], nextCursor: 'k2' },
        k2: { items: [{ id: 'c3' }], nextCursor: 'k3' },
        k3: { items: [], nextCursor: null },
      };
      sendJson(res, 200, pages[cursor ?? 'none']);
    });
    const client = evva(server.url);
    const ids = (await client.conversations.iterate(IDS.creator, { take: 2, sort: 'unanswered' }).toArray()).map((c) => c.id);
    expect(ids).toEqual(['c1', 'c2', 'c3']);
    expect(server.requests.map((r) => r.query.get('cursor'))).toEqual([null, 'k2', 'k3']);
    expect(server.requests.every((r) => r.query.get('take') === '2' && r.query.get('sort') === 'unanswered')).toBe(true);
    for (const r of server.requests) expect([...r.query.keys()].every((k) => ['cursor', 'take', 'sort'].includes(k))).toBe(true);
    expect(server.requests[0]!.path).toBe(`${ACC}/conversations`);
  });

  it('messages.iterateAfter walks FORWARD on listMessagesAfter (cursor → newer); iterateBefore walks listMessages back', async () => {
    server = await startMockHttp((req, res) => {
      if (req.path === `${CONV}/messages/after`) {
        const cursor = req.query.get('cursor');
        if (cursor === 'm0') return sendJson(res, 200, { conversation: {}, messages: [{ id: 'm1' }, { id: 'm2' }], newer: 'm2' });
        return sendJson(res, 200, { conversation: {}, messages: [{ id: 'm3' }], newer: null });
      }
      const before = req.query.get('before');
      if (before === null) return sendJson(res, 200, { messages: [{ id: 'm9' }], hasMore: true, nextCursor: 'b9' });
      return sendJson(res, 200, { messages: [{ id: 'm8' }], hasMore: false, nextCursor: null });
    });
    const client = evva(server.url);
    const forward = (await client.messages.iterateAfter(IDS.creator, IDS.conversation, { after: 'm0', limit: 2 }).toArray()).map((m) => m.id);
    expect(forward).toEqual(['m1', 'm2', 'm3']);
    expect(server.requests.map((r) => [r.path, r.query.get('cursor'), r.query.get('limit')])).toEqual([
      [`${CONV}/messages/after`, 'm0', '2'],
      [`${CONV}/messages/after`, 'm2', '2'],
    ]);
    const backward = (await client.messages.iterateBefore(IDS.creator, IDS.conversation, { limit: 30 }).toArray()).map((m) => m.id);
    expect(backward).toEqual(['m9', 'm8']);
    expect(server.requests.slice(2).map((r) => [r.path, r.query.get('before'), r.query.get('take'), r.query.has('after')])).toEqual([
      [`${CONV}/messages`, null, '30', false],
      [`${CONV}/messages`, 'b9', '30', false],
    ]);
    expect(() => client.messages.iterateAfter(IDS.creator, IDS.conversation, { after: '' })).toThrow(/cursor/);
  });

  it('client.iterate pages every list of the spec\'s PAGING table — cursor by its own parameter, offset by skip/take', async () => {
    server = await startMockHttp((req, res) => {
      if (req.path === `${ACC}/fans`) {
        return sendJson(res, 200, req.query.get('cursor') === null ? { items: [{ buyerRef: 'b1' }], nextCursor: 'n2' } : { items: [{ buyerRef: 'b2' }], nextCursor: null });
      }
      if (req.path === `${ACC}/media/assets`) {
        // listMediaAssets is OFFSET-paged: skip / take, total — never a cursor (the SDKX PAGINATION_LOOP bug)
        const skip = Number(req.query.get('skip') ?? '0');
        const all = [{ mediaAssetId: 'a1' }, { mediaAssetId: 'a2' }, { mediaAssetId: 'a3' }];
        return sendJson(res, 200, { items: all.slice(skip, skip + 2), total: 3, skip, take: 2 });
      }
      sendJson(res, 404, { code: 'NOT_FOUND', error: 'no' });
    });
    const client = evva(server.url);
    expect(Object.keys(PAGING)).toHaveLength(25);
    expect(pagingOf('listMediaAssets')).toEqual({ style: 'offset', skip: 'skip', take: 'take', items: 'items', total: 'total' });
    expect(pagingOf('getApplicationMe')).toBeNull();
    const fans = (await client.iterate('listFans', { path: { creatorId: IDS.creator }, query: { take: 1 } }).toArray()).map((f) => f.buyerRef);
    expect(fans).toEqual(['b1', 'b2']);
    const assets = (await client.media.iterate(IDS.creator, { take: 2 }).toArray()).map((a) => a.mediaAssetId);
    expect(assets).toEqual(['a1', 'a2', 'a3']);
    const media = server.requests.filter((r) => r.path === `${ACC}/media/assets`);
    expect(media.map((r) => [r.query.get('skip'), r.query.get('take'), r.query.has('cursor')])).toEqual([
      [null, '2', false],
      ['2', '2', false],
    ]);
    expect(() => client.iterate('getApplicationMe' as never, { path: {} } as never)).toThrow(/not a paged/);
  });

  it('a repeated cursor stops pagination instead of looping', async () => {
    const paginator = new Paginator<number>(async () => ({ items: [1], nextCursor: 'same', hasMore: true }));
    await expect(paginator.toArray()).rejects.toThrow(/repeated/);
  });
});

describe('sending', () => {
  function sendServer(statusFor: (req: RecordedRequest) => number): Promise<MockHttpServer> {
    return startMockHttp((req, res) => sendJson(res, statusFor(req), { message: { id: 'msg_1', conversationId: IDS.conversation } }));
  }

  it('sendText posts {body, authorship: AI_AUTOMATED} with a UUID Idempotency-Key; 201 = created', async () => {
    server = await sendServer(() => 201);
    const client = evva(server.url);
    const result = await client.messages.sendText(IDS.creator, IDS.conversation, 'Hello from a test', {
      expectedLastMessageId: 'msg_0',
      fencingToken: 'ft_7',
    });
    const req = server.requests[0]!;
    expect(req.method).toBe('POST');
    expect(req.path).toBe(`${CONV}/messages`);
    expect(req.json).toEqual({ body: 'Hello from a test', authorship: 'AI_AUTOMATED', expectedLastMessageId: 'msg_0', fencingToken: 'ft_7' });
    expect(String(req.headers['idempotency-key'])).toMatch(UUID_V4);
    expect(result.idempotencyKey).toBe(req.headers['idempotency-key']);
    expect(result.created).toBe(true);
    expect(result.message.id).toBe('msg_1');
  });

  it('a replayed key (200) reports created=false; a caller key is used verbatim', async () => {
    server = await sendServer(() => 200);
    const client = evva(server.url);
    const result = await client.messages.sendText(IDS.creator, IDS.conversation, 'again', { idempotencyKey: 'ext-42' });
    expect(result.created).toBe(false);
    expect(server.requests[0]!.headers['idempotency-key']).toBe('ext-42');
  });

  it('authorship: refuses an undeclarable authorship, an operator authorship without operatorRef, and empty messages before any request', async () => {
    server = await sendServer(() => 201);
    const client = evva(server.url);
    await expect(
      client.messages.sendText(IDS.creator, IDS.conversation, 'x', { authorship: 'AI_GENERATED_APPROVED' as never })
    ).rejects.toThrow(RangeError);
    await expect(client.messages.sendText(IDS.creator, IDS.conversation, 'x', { authorship: 'HUMAN_AUTHORED' })).rejects.toThrow(/operatorRef/);
    await expect(
      client.messages.sendText(IDS.creator, IDS.conversation, 'x', { authorship: 'AI_AUTOMATED', operatorRef: 'op_1' })
    ).rejects.toThrow(/operator-authored/);
    await expect(
      client.messages.sendText(IDS.creator, IDS.conversation, 'x', { authorship: 'AI_DRAFTED_HUMAN_SENT', operatorRef: ' padded ' })
    ).rejects.toThrow(/printable/);
    await expect(client.messages.send(IDS.creator, IDS.conversation, {})).rejects.toThrow(/text or at least one attachment/);
    expect(server.requests).toHaveLength(0);
  });

  it('sendMedia sends legacy ids and canonical attachments', async () => {
    server = await sendServer(() => 201);
    const client = evva(server.url);
    await client.messages.sendMedia(IDS.creator, IDS.conversation, {
      attachments: ['ma_1', { mediaAssetId: 'ma_2', caption: 'look' }],
      authorship: 'HUMAN_AUTHORED',
      operatorRef: 'crm-operator-17',
    });
    // an operator of the agency's CRM wrote it — declared with the operator's opaque ref.
    expect(server.requests[0]!.json).toEqual({
      attachments: ['ma_1', { mediaAssetId: 'ma_2', caption: 'look' }],
      authorship: 'HUMAN_AUTHORED',
      operatorRef: 'crm-operator-17',
    });
  });

  it('paid messages send money as a decimal string of minor units, USD only', async () => {
    server = await sendServer(() => 201);
    const client = evva(server.url);
    await client.paidMessages.send(IDS.creator, IDS.conversation, {
      price: { minor: 1500 },
      attachments: [{ mediaAssetId: 'ma_locked' }, { mediaAssetId: 'ma_free', freeSample: true }],
      text: 'unlock me',
      blurPreview: true,
    });
    const req = server.requests[0]!;
    expect(req.path).toBe(`${CONV}/paid-messages`);
    expect(req.json).toEqual({
      price: { minor: '1500', currency: 'USD' },
      attachments: [{ mediaAssetId: 'ma_locked' }, { mediaAssetId: 'ma_free', freeSample: true }],
      body: 'unlock me',
      blurPreview: true,
      authorship: 'AI_AUTOMATED', // an application declares the authorship of a paid message too
    });
    expect(formatMinor({ minor: 999n })).toEqual({ minor: '999', currency: 'USD' });
    expect(formatMinor({ minor: ' 250 ' })).toEqual({ minor: '250', currency: 'USD' });
    expect(() => formatMinor({ minor: 12.5 })).toThrow(RangeError);
    expect(() => formatMinor({ minor: '0' })).toThrow(RangeError);
    expect(() => formatMinor({ minor: '-5' })).toThrow(RangeError);
    expect(() => formatMinor({ minor: 500, currency: 'EUR' as 'USD' })).toThrow(/USD/);
    await expect(
      client.paidMessages.send(IDS.creator, IDS.conversation, { price: { minor: 500 }, attachments: [] })
    ).rejects.toThrow(/at least one attachment/);
  });

  it('bulk send (A4): one batch Idempotency-Key, wire items, 207 per-item results, the 100-item ceiling', async () => {
    server = await startMockHttp((_req, res) =>
      sendJson(res, 207, { items: [{ index: 0, status: 201, message: { id: 'm1' } }, { index: 1, status: 403, error: { code: 'SCOPE_REQUIRED', error: 'no', requestId: 'r' } }] })
    );
    const client = evva(server.url);
    const result = await client.bulk.sendMessages(
      [
        { creatorId: IDS.creator, conversationId: IDS.conversation, text: 'hi', attachments: ['ma_1'] },
        { creatorId: 'cr_2', conversationId: 'cv_2', text: 'hello' },
      ],
      { idempotencyKey: 'batch_1' }
    );
    expect(result.items.map((item) => item.status)).toEqual([201, 403]);
    const request = server.requests[0]!;
    expect(request.headers['idempotency-key']).toBe('batch_1');
    expect((request.json as { items: unknown[] }).items).toEqual([
      { creatorId: IDS.creator, conversationId: IDS.conversation, body: 'hi', authorship: 'AI_AUTOMATED', attachments: ['ma_1'] },
      { creatorId: 'cr_2', conversationId: 'cv_2', body: 'hello', authorship: 'AI_AUTOMATED' },
    ]);
    // The derived item key (documented by A4): base64url(SHA-256("evva.bulk.messages.v1:" + key + ":" + i)).
    expect(bulkItemIdempotencyKey('batch_1', 0)).toBe(createHash('sha256').update('evva.bulk.messages.v1:batch_1:0').digest('base64url'));
    expect(bulkItemIdempotencyKey('batch_1', 0)).toHaveLength(43);
    await client.bulk.sendMessages([{ creatorId: 'c', conversationId: 'v', text: 't' }]);
    expect(String(server.requests[1]!.headers['idempotency-key'])).toMatch(UUID_V4); // generated per call
    const tooMany = Array.from({ length: 101 }, () => ({ creatorId: 'c', conversationId: 'v', text: 't' }));
    await expect(client.bulk.sendMessages(tooMany)).rejects.toThrow(RangeError);
  });
});

describe('media upload: create → PUT signed URL → finalize', () => {
  function uploadServer(): Promise<MockHttpServer> {
    return startMockHttp((req, res) => {
      if (req.path === `${ACC}/media/uploads`) {
        const body = req.json as { sizeBytes: number; mimeType: string };
        return sendJson(res, 201, {
          uploadSession: { id: 'us_1', kind: 'image', mimeType: body.mimeType, sizeBytes: body.sizeBytes, expiresAt: '2026-12-01T11:00:00.000Z' },
          upload: { method: 'PUT', url: `${server!.url}/bucket/obj?X-Signature=sig123`, headers: {}, expiresInSec: 600 },
          library: 'private',
        });
      }
      if (req.path === '/bucket/obj') {
        res.writeHead(200);
        res.end();
        return;
      }
      if (req.path === `${ACC}/media/uploads/us_1/finalize`) return sendJson(res, 200, { asset: { id: 'ma_new', kind: 'image' } });
      sendJson(res, 404, { code: 'NOT_FOUND', error: req.path });
    });
  }

  it('bytes: sha256 and size are computed; the PUT carries no bearer token', async () => {
    server = await uploadServer();
    const client = evva(server.url);
    const bytes = new Uint8Array(Buffer.from('synthetic image bytes for a test'));
    const result = await client.media.upload(IDS.creator, { source: bytes, mimeType: 'image/png', library: 'private' });
    expect(result.asset.id).toBe('ma_new');
    const [create, put, finalize] = server.requests;
    expect(create!.json).toEqual({
      kind: 'image',
      mimeType: 'image/png',
      sizeBytes: bytes.byteLength,
      sha256: createHash('sha256').update(bytes).digest('hex'),
      library: 'private',
      // The SDK can drive a multipart upload; the API answers a one-part PUT below its size threshold.
      supportsResumable: true,
    });
    expect(create!.headers['idempotency-key']).toMatch(/-create$/);
    expect(put!.method).toBe('PUT');
    expect(put!.headers.authorization).toBeUndefined();
    expect(put!.headers['content-type']).toBe('image/png');
    expect(put!.headers['content-length']).toBe(String(bytes.byteLength));
    expect(Buffer.compare(put!.body, Buffer.from(bytes))).toBe(0);
    expect(finalize!.json).toEqual({ library: 'private' });
    expect(finalize!.headers['idempotency-key']).toMatch(/-finalize$/);
  });

  it('file path: streamed from disk', async () => {
    server = await uploadServer();
    const dir = await mkdtemp(join(tmpdir(), 'evva-sdk-upload-'));
    try {
      const file = join(dir, 'clip.mp4');
      const content = Buffer.alloc(200_000, 7);
      await writeFile(file, content);
      const client = evva(server.url);
      await client.media.upload(IDS.creator, { source: { path: file }, mimeType: 'video/mp4' });
      const create = server.requests[0]!.json as { sizeBytes: number; sha256: string; kind: string };
      expect(create.kind).toBe('video');
      expect(create.sizeBytes).toBe(200_000);
      expect(create.sha256).toBe(createHash('sha256').update(content).digest('hex'));
      expect(server.requests[1]!.body.length).toBe(200_000);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('streams must declare sha256 and size; with them the bytes are streamed through', async () => {
    server = await uploadServer();
    const client = evva(server.url);
    const chunks = [Buffer.from('part-one-'), Buffer.from('part-two')];
    async function* gen() {
      for (const c of chunks) yield new Uint8Array(c);
    }
    await expect(client.media.upload(IDS.creator, { source: gen(), mimeType: 'audio/mpeg' })).rejects.toBeInstanceOf(ConfigurationError);
    const all = Buffer.concat(chunks);
    await client.media.upload(IDS.creator, {
      source: gen(),
      mimeType: 'audio/mpeg',
      sizeBytes: all.length,
      sha256: createHash('sha256').update(all).digest('hex'),
    });
    const put = server.requests.find((r) => r.method === 'PUT')!;
    expect(put.body.toString()).toBe('part-one-part-two');
  });

  /** A gateway answering the MULTIPART layout for `partSize`, signing part URLs, storing parts, finalizing. */
  function multipartServer(partSize: number, options: { failPart?: number; failStatus?: number; urlTtlSec?: number } = {}) {
    const parts = new Map<number, Buffer>();
    const signed: number[][] = [];
    const ready = startMockHttp((req, res) => {
      if (req.path === `${ACC}/media/uploads`) {
        const body = req.json as { sizeBytes: number; mimeType: string; supportsResumable?: boolean };
        const upload = body.supportsResumable === true
          ? { method: 'MULTIPART', partSizeBytes: partSize, partCount: Math.ceil(body.sizeBytes / partSize), maxConcurrency: 4 }
          : { method: 'PUT', url: `${server!.url}/bucket/whole`, headers: {}, expiresInSec: 600 };
        return sendJson(res, 201, {
          uploadSession: { id: 'us_mp', kind: 'video', mimeType: body.mimeType, sizeBytes: body.sizeBytes, expiresAt: 't' },
          upload,
          library: 'public',
        });
      }
      if (req.path === `${ACC}/media/uploads/us_mp/parts`) {
        const numbers = (req.json as { partNumbers: number[] }).partNumbers;
        signed.push(numbers);
        return sendJson(res, 200, {
          parts: numbers.map((n) => ({ partNumber: n, url: `${server!.url}/bucket/part/${n}?sig=s`, expiresInSec: options.urlTtlSec ?? 600 })),
        });
      }
      const part = /^\/bucket\/part\/(\d+)$/.exec(req.path);
      if (part !== null && req.method === 'PUT') {
        const n = Number(part[1]);
        if (n === options.failPart) {
          res.writeHead(options.failStatus ?? 403);
          res.end();
          return;
        }
        parts.set(n, req.body);
        res.writeHead(200, { etag: `"e${n}"` });
        res.end();
        return;
      }
      if (req.path === '/bucket/whole') {
        res.writeHead(200);
        res.end();
        return;
      }
      if (req.path === `${ACC}/media/uploads/us_mp/finalize`) return sendJson(res, 200, { asset: { id: 'ma_mp', kind: 'video' } });
      if (req.path === `${ACC}/media/uploads/us_mp/abort`) {
        res.writeHead(204);
        res.end();
        return;
      }
      sendJson(res, 404, { code: 'NOT_FOUND', error: req.path });
    });
    return { ready, parts, signed };
  }

  it('multipart: above the API threshold the upload goes up in parts automatically — signed in a batch, PUT in order, finalized', async () => {
    const mp = multipartServer(4);
    server = await mp.ready;
    const client = evva(server.url);
    const bytes = new Uint8Array(Buffer.from('0123456789')); // 10 bytes → parts of 4, 4, 2
    const result = await client.media.upload(IDS.creator, { source: bytes, mimeType: 'video/mp4' });
    expect(result.asset.id).toBe('ma_mp');
    expect(mp.signed).toEqual([[1, 2, 3]]);
    expect([...mp.parts.entries()].map(([n, b]) => `${n}:${b.toString()}`)).toEqual(['1:0123', '2:4567', '3:89']);
    const puts = server.requests.filter((r) => r.method === 'PUT');
    expect(puts.every((r) => r.headers.authorization === undefined)).toBe(true);
    expect(puts.map((r) => r.headers['content-length'])).toEqual(['4', '4', '2']);
    expect(server.requests.at(-1)!.path).toBe(`${ACC}/media/uploads/us_mp/finalize`);
    expect(server.requests.some((r) => r.path.endsWith('/abort'))).toBe(false);
  });

  it('multipart from a one-shot stream and from a file path: each part is exact, the stream is read once', async () => {
    const mp = multipartServer(5);
    server = await mp.ready;
    const client = evva(server.url);
    const all = Buffer.from('abcdefghijklmnop'); // 16 bytes → 5, 5, 5, 1
    async function* gen() {
      yield new Uint8Array(all.subarray(0, 3));
      yield new Uint8Array(all.subarray(3, 12));
      yield new Uint8Array(all.subarray(12));
    }
    await client.media.upload(IDS.creator, {
      source: gen(),
      mimeType: 'video/mp4',
      sizeBytes: all.length,
      sha256: createHash('sha256').update(all).digest('hex'),
    });
    expect([...mp.parts.values()].map((b) => b.toString())).toEqual(['abcde', 'fghij', 'klmno', 'p']);
    mp.parts.clear();
    const dir = await mkdtemp(join(tmpdir(), 'evva-sdk-multipart-'));
    try {
      const file = join(dir, 'clip.mp4');
      await writeFile(file, all);
      await client.media.upload(IDS.creator, { source: { path: file }, mimeType: 'video/mp4' });
      expect([...mp.parts.values()].map((b) => b.toString())).toEqual(['abcde', 'fghij', 'klmno', 'p']);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('multipart: a part storage refuses aborts the session and raises; resumable:false asks for the one-part PUT', async () => {
    const mp = multipartServer(4, { failPart: 2, failStatus: 403 });
    server = await mp.ready;
    const client = evva(server.url);
    const bytes = new Uint8Array(Buffer.from('0123456789'));
    await expect(client.media.upload(IDS.creator, { source: bytes, mimeType: 'video/mp4' })).rejects.toMatchObject({ code: 'UPLOAD_PUT_FAILED', status: 403 });
    expect(server.requests.some((r) => r.path === `${ACC}/media/uploads/us_mp/abort`)).toBe(true);
    expect(server.requests.some((r) => r.path.endsWith('/finalize'))).toBe(false);
    const before = server.requests.length;
    await client.media.upload(IDS.creator, { source: bytes, mimeType: 'video/mp4', resumable: false });
    const created = server.requests[before]!.json as Record<string, unknown>;
    expect(created['supportsResumable']).toBeUndefined();
    expect(server.requests.some((r, i) => i > before && r.path === '/bucket/whole')).toBe(true);
  });

  it('multipart: part URLs about to expire are signed again before use', async () => {
    const mp = multipartServer(4, { urlTtlSec: 1 }); // every URL is within the 5 s safety margin
    server = await mp.ready;
    await evva(server.url).media.upload(IDS.creator, { source: new Uint8Array(Buffer.from('0123456789')), mimeType: 'video/mp4' });
    expect(mp.signed).toEqual([[1, 2, 3], [2, 3], [3]]);
    expect([...mp.parts.keys()]).toEqual([1, 2, 3]);
  });

  it('a declared size or digest that does not match the bytes is refused before upload', async () => {
    server = await uploadServer();
    const client = evva(server.url);
    await expect(client.media.upload(IDS.creator, { source: new Uint8Array([1, 2]), mimeType: 'image/png', sizeBytes: 3 })).rejects.toThrow(RangeError);
    await expect(client.media.upload(IDS.creator, { source: new Uint8Array([1, 2]), mimeType: 'image/png', sha256: 'a'.repeat(64) })).rejects.toThrow(RangeError);
    await expect(client.media.upload(IDS.creator, { source: new Uint8Array([1]), mimeType: 'application/pdf' })).rejects.toThrow(/kind/);
    expect(server.requests).toHaveLength(0);
  });

  it('fetchGrant posts {role} to the asset grant route, attempted once (the route takes no Idempotency-Key)', async () => {
    server = await startMockHttp((_req, res) =>
      sendJson(res, 201, {
        mediaAssetId: 'ma_9',
        role: 'preview',
        mimeType: 'image/jpeg',
        sizeBytes: 3,
        url: `${ACC}/media/assets/ma_9/bytes?grant=g1`,
        expiresAt: '2026-12-01T10:10:00.000Z',
      })
    );
    const client = evva(server.url);
    const grant = await client.media.fetchGrant(IDS.creator, 'ma_9', { role: 'preview' });
    expect(grant.url).toContain('grant=g1');
    expect(server.requests[0]!.path).toBe(`${ACC}/media/assets/ma_9/fetch-grant`);
    expect(server.requests[0]!.json).toEqual({ role: 'preview' });
    expect(server.requests[0]!.headers['idempotency-key']).toBeUndefined();
  });
});

describe('conversation leases', () => {
  const leaseBody = (token: string, ms = 30_000) => ({
    conversationId: IDS.conversation,
    fencingToken: token,
    expiresAt: new Date(Date.now() + ms).toISOString(),
    holder: 'APPLICATION',
    heldByYou: true,
    released: false,
  });
  const released = { conversationId: IDS.conversation, released: true };
  const leaseActions = () => server!.requests.filter((r) => r.path.endsWith('/lease')).map((r) => (r.json as { action: string }).action);

  it('withLease acquires (ttl 60, never keyed), renews with the current token, and releases', async () => {
    let token = 0;
    server = await startMockHttp((req, res) => {
      const body = req.json as { action: string };
      if (req.path === `${CONV}/lease`) {
        if (body.action === 'release') return sendJson(res, 200, released);
        token += 1;
        return sendJson(res, 200, leaseBody(String(token)));
      }
      if (req.path === `${CONV}/messages`) return sendJson(res, 201, { message: { id: 'm' } });
      sendJson(res, 404, {});
    });
    const client = evva(server.url);
    const tokensUsed: string[] = [];
    await client.leases.withLease(
      IDS.creator,
      IDS.conversation,
      async (lease) => {
        tokensUsed.push(lease.fencingToken);
        // Until the first renewal has landed (renewEveryMs 40), not a fixed 120 ms: under a loaded suite the timer can
        // fire later than that, and the assertion is about what fn sees, not about the timer's punctuality.
        for (const started = Date.now(); lease.fencingToken === '1' && Date.now() - started < 5000; ) {
          await new Promise((resolve) => setTimeout(resolve, 10));
        }
        tokensUsed.push(lease.fencingToken);
        await client.messages.sendText(IDS.creator, IDS.conversation, 'reply', { fencingToken: lease.fencingToken });
      },
      { renewEveryMs: 40 }
    );
    const actions = leaseActions();
    expect(actions[0]).toBe('acquire');
    expect(actions).toContain('renew');
    expect(actions[actions.length - 1]).toBe('release');
    const acquire = server.requests[0]!;
    expect(acquire.json).toEqual({ action: 'acquire', ttlSeconds: 60 });
    expect(acquire.headers['idempotency-key']).toBeUndefined();
    // manageConversationLease declares no Idempotency-Key: renew and release carry none either (attempted once)
    expect(server.requests.filter((r) => r.path.endsWith('/lease')).every((r) => r.headers['idempotency-key'] === undefined)).toBe(true);
    expect(tokensUsed[0]).toBe('1');
    expect(tokensUsed[1]).not.toBe('1'); // the renewed token is visible to fn
    const renew = server.requests.find((r) => (r.json as { action?: string })?.action === 'renew')!;
    expect(renew.json).toEqual({ action: 'renew', fencingToken: '1', ttlSeconds: 60 }); // verbatim decimal string
    const send = server.requests.find((r) => r.path === `${CONV}/messages`)!;
    expect((send.json as { fencingToken: string }).fencingToken).toBe(tokensUsed[1]);
  });

  it('under a lease every send and edit carries the CURRENT fencing token automatically (lease.sendText / send / edit)', async () => {
    let token = 0;
    server = await startMockHttp((req, res) => {
      const body = req.json as { action: string };
      if (req.path === `${CONV}/lease`) {
        if (body.action === 'release') return sendJson(res, 200, released);
        token += 1;
        return sendJson(res, 200, leaseBody(String(token)));
      }
      if (req.path === `${CONV}/messages`) return sendJson(res, 201, { message: { id: 'm' } });
      if (req.path === `${CONV}/messages/m1`) return sendJson(res, 200, { revision: 2 });
      sendJson(res, 404, {});
    });
    const client = evva(server.url);
    let renewedToken = '';
    await client.leases.withLease(
      IDS.creator,
      IDS.conversation,
      async (lease) => {
        await lease.sendText('first');
        await new Promise((resolve) => setTimeout(resolve, 120));
        renewedToken = lease.fencingToken;
        await lease.send({ text: 'second', attachments: ['ma_1'] });
        await lease.edit('m1', { body: 'fixed' } as never);
      },
      { renewEveryMs: 40 }
    );
    const sends = server.requests.filter((r) => r.path === `${CONV}/messages`).map((r) => r.json as { body: string; fencingToken: string });
    expect(sends.map((b) => [b.body, b.fencingToken])).toEqual([
      ['first', '1'],
      ['second', renewedToken],
    ]);
    expect(renewedToken).not.toBe('1');
    const edit = server.requests.find((r) => r.method === 'PATCH')!;
    expect(edit.json).toEqual({ body: 'fixed', fencingToken: renewedToken });
  });

  it('a retract and an AI fan reply under a lease carry the current token too (query / body); bulk items pass theirs', async () => {
    server = await startMockHttp((req, res) => {
      const body = req.json as { action: string };
      if (req.path === `${CONV}/lease`) return body.action === 'release' ? sendJson(res, 200, released) : sendJson(res, 200, leaseBody('9'));
      if (req.method === 'DELETE' && req.path === `${CONV}/messages/m1`) {
        res.writeHead(204);
        res.end();
        return;
      }
      if (req.path === `/partner/v1/accounts/${IDS.creator}/ai/fan-replies/sends`) return sendJson(res, 201, { message: { id: 'm2' }, alreadySent: false });
      if (req.path === '/partner/v1/bulk/messages') return sendJson(res, 207, { items: [{ index: 0, status: 201 }] });
      sendJson(res, 404, {});
    });
    const client = evva(server.url);
    await client.leases.withLease(IDS.creator, IDS.conversation, async (lease) => {
      await lease.retract('m1');
      await lease.sendAiFanReply({ body: 'Thanks!' });
      await client.bulk.sendMessages([{ creatorId: IDS.creator, conversationId: IDS.conversation, text: 'hi', fencingToken: lease.fencingToken }]);
    });
    const retract = server.requests.find((r) => r.method === 'DELETE')!;
    expect(retract.query.get('fencingToken')).toBe('9');
    const reply = server.requests.find((r) => r.path.endsWith('/ai/fan-replies/sends'))!;
    expect(reply.json).toEqual({ body: 'Thanks!', conversationRef: IDS.conversation, fencingToken: '9', authorship: 'AI_AUTOMATED' });
    const bulk = server.requests.find((r) => r.path === '/partner/v1/bulk/messages')!;
    expect((bulk.json as { items: { fencingToken?: string }[] }).items[0]!.fencingToken).toBe('9');
  });

  it('reactions, pins and unpins under a lease carry the current token (body / body / query)', async () => {
    server = await startMockHttp((req, res) => {
      const body = req.json as { action: string };
      if (req.path === `${CONV}/lease`) return body.action === 'release' ? sendJson(res, 200, released) : sendJson(res, 200, leaseBody('5'));
      if (req.path === `${CONV}/messages/m1/reactions`) return sendJson(res, 200, { reactions: [] });
      if (req.path === `${CONV}/pin`) {
        res.writeHead(204);
        res.end();
        return;
      }
      sendJson(res, 404, {});
    });
    const client = evva(server.url);
    await client.leases.withLease(IDS.creator, IDS.conversation, async (lease) => {
      await lease.react('m1', { emoji: '❤️' } as never);
      await lease.pin({ messageRef: 'm1' });
      await lease.unpin();
    });
    const react = server.requests.find((r) => r.path.endsWith('/reactions'))!;
    expect((react.json as { fencingToken?: string }).fencingToken).toBe('5');
    const pin = server.requests.find((r) => r.method === 'PUT' && r.path === `${CONV}/pin`)!;
    expect(pin.json).toEqual({ messageRef: 'm1', fencingToken: '5' });
    const unpin = server.requests.find((r) => r.method === 'DELETE' && r.path === `${CONV}/pin`)!;
    expect(unpin.query.get('fencingToken')).toBe('5');
  });

  it('a lease refusal of a send ends the lease; afterwards nothing is sent — never a token-less send', async () => {
    server = await startMockHttp((req, res) => {
      const body = req.json as { action: string };
      if (req.path === `${CONV}/lease`) return body.action === 'release' ? sendJson(res, 200, released) : sendJson(res, 200, leaseBody('3'));
      if (req.path === `${CONV}/messages`) {
        return sendJson(res, 409, { code: 'STALE_FENCING_TOKEN', error: 'staff took the conversation over', requestId: 'r' });
      }
      sendJson(res, 404, {});
    });
    const client = evva(server.url);
    let aborted: unknown = null;
    let second: unknown = null;
    await client.leases.withLease(IDS.creator, IDS.conversation, async (lease) => {
      await expect(lease.sendText('hi')).rejects.toBeInstanceOf(StaleFencingTokenError);
      aborted = lease.signal.reason;
      second = await lease.sendText('again').catch((e: unknown) => e);
    });
    expect(aborted).toBeInstanceOf(LeaseLostError);
    expect(second).toBeInstanceOf(LeaseLostError);
    expect(server.requests.filter((r) => r.path === `${CONV}/messages`)).toHaveLength(1);
    expect(leaseActions()).toEqual(['acquire']); // a lost lease is not ours to release
  });

  it('LEASE_HELD on a write ends the lease too; AUTOMATION_PAUSED is temporary — raised, the hold kept, the next write sent with the same token', async () => {
    let answer: { code: string; retryAfter?: string } | null = { code: 'AUTOMATION_PAUSED', retryAfter: '30' };
    server = await startMockHttp((req, res) => {
      const body = req.json as { action: string };
      if (req.path === `${CONV}/lease`) return body.action === 'release' ? sendJson(res, 200, released) : sendJson(res, 200, leaseBody('4'));
      if (req.path === `${CONV}/messages`) {
        const refusal = answer;
        answer = null;
        if (refusal !== null) {
          const headers: Record<string, string> = refusal.retryAfter === undefined ? {} : { 'Retry-After': refusal.retryAfter };
          return sendJson(res, 409, { code: refusal.code, error: 'a person replied', requestId: 'r' }, headers);
        }
        return sendJson(res, 201, { message: { id: 'm' } });
      }
      sendJson(res, 404, {});
    });
    const client = evva(server.url);
    let paused: unknown = null;
    let aborted = true;
    await client.leases.withLease(IDS.creator, IDS.conversation, async (lease) => {
      paused = await lease.sendText('hi').catch((e: unknown) => e);
      aborted = lease.signal.aborted;
      expect((await lease.sendText('again')).message.id).toBe('m');
    });
    expect(paused).toBeInstanceOf(AutomationPausedError);
    expect((paused as AutomationPausedError).retryAfterMs).toBe(30_000);
    expect(aborted).toBe(false);
    const sends = server.requests.filter((r) => r.path === `${CONV}/messages`);
    expect(sends.map((r) => (r.json as { fencingToken: string }).fencingToken)).toEqual(['4', '4']);
    const release = server.requests.find((r) => (r.json as { action?: string })?.action === 'release')!;
    expect(release.json).toEqual({ action: 'release', fencingToken: '4' }); // the hold was kept, so it is released

    // LEASE_HELD on a write: the lease is gone — lost, the next write refused locally, nothing released
    answer = { code: 'LEASE_HELD' };
    const before = server.requests.length;
    let second: unknown = null;
    await client.leases.withLease(IDS.creator, IDS.conversation, async (lease) => {
      await expect(lease.sendText('hi')).rejects.toBeInstanceOf(LeaseHeldError);
      second = await lease.sendText('again').catch((e: unknown) => e);
    });
    expect(second).toBeInstanceOf(LeaseLostError);
    const after = server.requests.slice(before);
    expect(after.filter((r) => r.path === `${CONV}/messages`)).toHaveLength(1);
    expect(after.filter((r) => r.path.endsWith('/lease')).map((r) => (r.json as { action: string }).action)).toEqual(['acquire']);
  });

  it('the TTL is 15–300 s: anything else is refused before a request', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, leaseBody('1')));
    const client = evva(server.url);
    for (const ttlSeconds of [14, 301, 1.5]) {
      await expect(client.leases.acquire(IDS.creator, IDS.conversation, { ttlSeconds })).rejects.toBeInstanceOf(ConfigurationError);
    }
    expect(server.requests).toHaveLength(0);
    await client.leases.acquire(IDS.creator, IDS.conversation, { ttlSeconds: 15 });
    await client.leases.acquire(IDS.creator, IDS.conversation, { ttlSeconds: 300 });
    expect(server.requests.map((r) => (r.json as { ttlSeconds: number }).ttlSeconds)).toEqual([15, 300]);
  });

  it('a renewal answered STALE_FENCING_TOKEN loses the lease: the signal aborts with LeaseLostError, nothing is released', async () => {
    server = await startMockHttp((req, res) => {
      const body = req.json as { action: string };
      if (body.action === 'acquire') return sendJson(res, 200, leaseBody('7'));
      if (body.action === 'renew') return sendJson(res, 409, { code: 'STALE_FENCING_TOKEN', error: 'a person took over', requestId: 'r' });
      sendJson(res, 200, released);
    });
    const client = evva(server.url);
    let reason: unknown;
    await client.leases.withLease(
      IDS.creator,
      IDS.conversation,
      (lease) =>
        new Promise<void>((resolve) => {
          lease.signal.addEventListener('abort', () => {
            reason = lease.signal.reason;
            resolve();
          });
        }),
      { renewEveryMs: 20 }
    );
    expect(reason).toBeInstanceOf(LeaseLostError);
    expect((reason as LeaseLostError).reason).toBe('STALE_FENCING_TOKEN');
    expect(leaseActions()).not.toContain('release');
  });

  it('AUTOMATION_PAUSED and LEASE_HELD on acquire are typed, carry Retry-After, and are never retried', async () => {
    let answer = { code: 'AUTOMATION_PAUSED', retryAfter: '300' };
    server = await startMockHttp((_req, res) =>
      sendJson(res, 409, { code: answer.code, error: 'busy', requestId: 'r' }, { 'retry-after': answer.retryAfter })
    );
    const client = evva(server.url);
    let ran = false;
    const paused = await client.leases
      .withLease(IDS.creator, IDS.conversation, async () => {
        ran = true;
      })
      .catch((e: unknown) => e);
    expect(paused).toBeInstanceOf(AutomationPausedError);
    expect(paused).toBeInstanceOf(ConflictError);
    expect((paused as AutomationPausedError).retryAfterMs).toBe(300_000);
    answer = { code: 'LEASE_HELD', retryAfter: '42' };
    const held = await client.leases.acquire(IDS.creator, IDS.conversation).catch((e: unknown) => e);
    expect(held).toBeInstanceOf(LeaseHeldError);
    expect((held as LeaseHeldError).retryAfterMs).toBe(42_000);
    expect(ran).toBe(false);
    expect(server.requests).toHaveLength(2); // one attempt each
  });

  it('many leases at once; observe(lease.lost) ends only the hold it names', async () => {
    const tokens: Record<string, string> = { cv_a: '11', cv_b: '12', cv_c: '13' };
    server = await startMockHttp((req, res) => {
      const body = req.json as { action: string };
      const conversationId = req.path.split('/')[6]!;
      if (body.action === 'release') return sendJson(res, 200, { conversationId, released: true });
      return sendJson(res, 200, { ...leaseBody(tokens[conversationId]!), conversationId });
    });
    const client = evva(server.url);
    const outcome: Record<string, string> = {};
    let release!: () => void;
    const done = new Promise<void>((resolve) => (release = resolve));
    const hold = (conversationId: string) =>
      client.leases.withLease(IDS.creator, conversationId, async (lease) => {
        await Promise.race([done, new Promise((resolve) => lease.signal.addEventListener('abort', resolve))]);
        outcome[conversationId] = lease.signal.aborted ? (lease.signal.reason as LeaseLostError).reason : 'finished';
      });
    const all = Promise.all(['cv_a', 'cv_b', 'cv_c'].map(hold));
    await new Promise((resolve) => setTimeout(resolve, 50));
    const lost = (conversationId: string, fencingToken: string) =>
      ({ ...makeEvent(1), type: 'lease.lost', creatorId: IDS.creator, data: { conversationId, fencingToken, reason: 'HUMAN_REPLIED' } }) as never;
    expect(client.leases.observe(lost('cv_b', '999'))).toBe(false); // an older token: not this hold
    expect(client.leases.observe(lost('cv_b', '12'))).toBe(true);
    release();
    await all;
    expect(outcome).toEqual({ cv_a: 'finished', cv_b: 'HUMAN_REPLIED', cv_c: 'finished' });
    const releasedConversations = server.requests.filter((r) => (r.json as { action: string }).action === 'release').map((r) => r.path.split('/')[6]);
    expect(releasedConversations.sort()).toEqual(['cv_a', 'cv_c']); // the lost one is not ours to release
  });

  it("the caller's abort stops the helper and releases the lease", async () => {
    server = await startMockHttp((req, res) =>
      sendJson(res, 200, (req.json as { action: string }).action === 'release' ? released : leaseBody('3'))
    );
    const client = evva(server.url);
    const controller = new AbortController();
    await client.leases.withLease(
      IDS.creator,
      IDS.conversation,
      (lease) =>
        new Promise<void>((resolve) => {
          lease.signal.addEventListener('abort', () => resolve());
          setTimeout(() => controller.abort(), 20);
        }),
      { signal: controller.signal }
    );
    expect(leaseActions()).toEqual(['acquire', 'release']);
  });

  it('get, handoff and conditional sends use the served shapes', async () => {
    server = await startMockHttp((req, res) => {
      if (req.method === 'GET') {
        return sendJson(res, 200, {
          conversationId: IDS.conversation,
          lease: null,
          automation: { paused: true, reason: 'HUMAN_REPLIED', resumesAt: '2026-12-01T10:05:00Z' },
          handoff: null,
        });
      }
      if (req.path.endsWith('/handoff')) {
        return sendJson(res, 200, { conversationId: IDS.conversation, status: 'HANDED_TO_HUMAN', to: 'HUMAN', applicationId: null });
      }
      sendJson(res, 409, { code: 'CONVERSATION_ADVANCED', error: 'newer message', requestId: 'r' });
    });
    const client = evva(server.url);
    const state = await client.leases.get(IDS.creator, IDS.conversation);
    expect(state.automation).toEqual({ paused: true, reason: 'HUMAN_REPLIED', resumesAt: '2026-12-01T10:05:00Z' });
    expect(server.requests[0]!.path).toBe(`${CONV}/lease`);
    const result = await client.leases.handoff(IDS.creator, IDS.conversation, { reason: 'buyer_requested_human', fencingToken: '5' });
    expect(result.status).toBe('HANDED_TO_HUMAN');
    expect(server.requests[1]!.json).toEqual({ reason: 'buyer_requested_human', fencingToken: '5' }); // no `note`
    const advanced = await client.messages
      .sendText(IDS.creator, IDS.conversation, 'hi', { expectedLastMessageId: 'msg_1', fencingToken: '5' })
      .catch((e: unknown) => e);
    expect(advanced).toBeInstanceOf(ConversationAdvancedError);
  });
});

describe('campaign resources', () => {
  it('mass messages and automations hit their routes (mass-message ids travel as the `mid` parameter)', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { ok: true }));
    const client = evva(server.url);
    await client.massMessages.create(IDS.creator, { body: 'hi all', blurPreview: false });
    await client.massMessages.queue(IDS.creator, 'mm_1');
    await client.massMessages.cancel(IDS.creator, 'mm_1');
    await client.automations.put(IDS.creator, 'TIP_RECEIVED', { body: 'thanks!', blurPreview: false, delaySeconds: 0, enabled: true });
    await client.automations.delete(IDS.creator, 'TIP_RECEIVED');
    await client.subscribers.fanList(IDS.creator, 'vip');
    await client.automations.get(IDS.creator, 'TIP_RECEIVED');
    await client.automations.history(IDS.creator, 'TIP_RECEIVED');
    expect(server.requests.map((r) => `${r.method} ${r.path}`)).toEqual([
      `POST ${ACC}/mass-messages`,
      `POST ${ACC}/mass-messages/mm_1/queue`,
      `POST ${ACC}/mass-messages/mm_1/cancel`,
      `PUT ${ACC}/message-automations/TIP_RECEIVED`,
      `DELETE ${ACC}/message-automations/TIP_RECEIVED`,
      `GET ${ACC}/fan-lists/vip`,
      `GET ${ACC}/message-automations/TIP_RECEIVED`,
      `GET ${ACC}/message-automations/TIP_RECEIVED/history`,
    ]);
    // listMessageAutomationHistory takes no paging parameters (openapi): none are sent.
    expect(Object.fromEntries(server.requests.at(-1)!.query)).toEqual({});
    // Keyed routes carry one: create/queue/cancel, and the upsert (its Idempotency-Key is declared — optional, required
    // with a price: an application's priced rule is approved under that key). The delete declares none.
    expect(server.requests.slice(0, 4).every((r) => UUID_V4.test(String(r.headers['idempotency-key'])))).toBe(true);
    expect(server.requests[4]!.headers['idempotency-key']).toBeUndefined();
    // The rule sends messages as the creator later: its authorship is declared like a send's.
    expect((server.requests[3]!.json as { authorship?: string }).authorship).toBe('AI_AUTOMATED');
  });
});

describe('read marks, consumer groups and approvals', () => {
  it('markRead posts to the served route with no body and no Idempotency-Key (the route declares none): attempted once', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { id: 'cv_1', lastMessageAt: null, unreadCount: 0 }));
    const client = evva(server.url);
    expect((await client.conversations.markRead(IDS.creator, 'cv_1')).unreadCount).toBe(0);
    const req = server.requests[0]!;
    expect(`${req.method} ${req.path}`).toBe(`POST ${ACC}/conversations/cv_1/read`);
    expect(req.text).toBe('');
    expect(req.headers['idempotency-key']).toBeUndefined();
    server.setHandler((_req, res) => sendJson(res, 503, { code: 'SERVICE_UNAVAILABLE', error: 'busy', requestId: 'r' }));
    await expect(client.conversations.markRead(IDS.creator, 'cv_1')).rejects.toMatchObject({ status: 503 });
    expect(server.requests).toHaveLength(2); // no retry of a mutation the server would not collapse
    await expect(client.conversations.markRead(IDS.creator, 'cv_1', { idempotencyKey: 'k1' })).rejects.toThrow(/takes no Idempotency-Key/);
  });

  it('consumer groups: getCheckpoint acquires/renews the lease, commitCheckpoint sends the token (E2 shapes)', async () => {
    const lease = { consumer: 'workers', cursor: 'c1.x.y', fencingToken: '7', leaseExpiresAt: 't', partitions: [0, 1] };
    server = await startMockHttp((req, res) =>
      req.method === 'GET' ? sendJson(res, 200, lease) : sendJson(res, 200, { consumer: 'workers', leaseExpiresAt: 't' })
    );
    const client = evva(server.url);
    expect(await client.events.getCheckpoint('workers', { partitions: [0, 1] })).toEqual(lease);
    await client.events.getCheckpoint('workers', { fencingToken: '7' });
    await client.events.commitCheckpoint({ consumer: 'workers', cursor: 'c1.x.z', fencingToken: '7' });
    expect(Object.fromEntries(server.requests[0]!.query)).toEqual({ consumer: 'workers', partitions: '0,1' });
    expect(Object.fromEntries(server.requests[1]!.query)).toEqual({ consumer: 'workers', fencingToken: '7' });
    expect(server.requests[2]!.json).toEqual({ consumer: 'workers', cursor: 'c1.x.z', fencingToken: '7' });
  });

  it('202 APPROVAL_REQUIRED surfaces as ApprovalRequiredError; the re-send carries Partner-Approval-Id', async () => {
    let calls = 0;
    server = await startMockHttp((req, res) => {
      calls += 1;
      if (req.headers['partner-approval-id'] === undefined) {
        return sendJson(res, 202, { code: 'APPROVAL_REQUIRED', error: 'over the agency limit', approvalId: 'apr_1' });
      }
      // the served PaidMessageSendResult: the whole projection, authorship as the server recorded it
      sendJson(res, 201, {
        messageRef: 'm_1',
        authorship: 'AI_AUTOMATED',
        paid: { priceMinor: '500', currency: 'USD', blurPreview: true },
        quote: { priceMinor: '500', currency: 'USD' },
      });
    });
    const client = evva(server.url);
    const input = { price: { minor: '500', currency: 'USD' as const }, attachments: [{ mediaAssetId: 'ma_1' }] };
    const error = await client.paidMessages.send(IDS.creator, 'cv_1', input).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApprovalRequiredError);
    expect((error as ApprovalRequiredError).approvalId).toBe('apr_1');
    expect((error as ApprovalRequiredError).status).toBe(202);
    expect(calls).toBe(1); // a 202 is never retried
    const sent = await client.paidMessages.send(IDS.creator, 'cv_1', { ...input, approvalId: 'apr_1' });
    expect(sent.messageRef).toBe('m_1');
    expect(sent.authorship).toBe('AI_AUTOMATED');
    expect(sent.paid).toEqual({ priceMinor: '500', currency: 'USD', blurPreview: true });
    expect(sent.quote).toEqual({ priceMinor: '500', currency: 'USD' });
    expect([sent.created, sent.idempotencyKey]).toEqual([true, server.requests[1]!.headers['idempotency-key']]);
    expect(server.requests[1]!.headers['partner-approval-id']).toBe('apr_1');
  });

  it('a 202 without APPROVAL_REQUIRED is an ordinary success', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 202, { status: 'QUEUED' }));
    const client = evva(server.url);
    expect(await client.massMessages.queue(IDS.creator, 'mm_1')).toEqual({ status: 'QUEUED' });
  });
});

describe('content and profile', () => {
  it('list/create/update/attach and profile get/update hit their routes; keyed routes carry an Idempotency-Key, the PUT attach and the profile update do not', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { ok: true }));
    const client = evva(server.url);
    await client.content.list(IDS.creator, { skip: 0, take: 20, status: 'PUBLISHED' });
    await client.content.create(IDS.creator, { title: 'Hello', body: 'hello' });
    await client.content.update(IDS.creator, 'ct_1', { body: 'hi' });
    await client.content.attachMedia(IDS.creator, 'ct_1', 'ma_1');
    await client.profile.get(IDS.creator);
    await client.profile.update(IDS.creator, { bio: 'x' });
    expect(server.requests.map((r) => `${r.method} ${r.path}`)).toEqual([
      `GET ${ACC}/content`,
      `POST ${ACC}/content`,
      `PATCH ${ACC}/content/ct_1`,
      `PUT ${ACC}/content/ct_1/attachments/ma_1`,
      `GET ${ACC}/profile`,
      `PATCH ${ACC}/profile`,
    ]);
    expect(Object.fromEntries(server.requests[0]!.query)).toEqual({ skip: '0', take: '20', status: 'PUBLISHED' });
    const keyed = [server.requests[1]!, server.requests[2]!];
    expect(keyed.every((r) => UUID_V4.test(String(r.headers['idempotency-key'])))).toBe(true);
    // attachContentMedia and updateAccountProfile declare no Idempotency-Key: sent without one, attempted once.
    expect(server.requests[3]!.headers['idempotency-key']).toBeUndefined();
    expect(server.requests[5]!.headers['idempotency-key']).toBeUndefined();
  });
});

describe('paid-message quotes and message paging', () => {
  it('quote / quoteCreatorPrice post the SendPaidMessageRequest body; history pages with take', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { quote: { priceMinor: '500' }, messages: [], hasMore: false }));
    const client = evva(server.url);
    const input = { price: { minor: 500 }, attachments: [{ mediaAssetId: 'ma_1' }] };
    await client.paidMessages.quote(IDS.creator, IDS.conversation, input);
    await client.paidMessages.quoteCreatorPrice(IDS.creator, input);
    await client.messages.list(IDS.creator, IDS.conversation, { before: 'm9', limit: 30 });
    expect(server.requests.map((r) => `${r.method} ${r.path}`)).toEqual([
      `POST ${CONV}/paid-messages/quote`,
      `POST ${ACC}/paid-messages/quote`,
      `GET ${CONV}/messages`,
    ]);
    expect(server.requests[0]!.json).toEqual({ price: { minor: '500', currency: 'USD' }, attachments: [{ mediaAssetId: 'ma_1' }], authorship: 'AI_AUTOMATED' });
    expect(Object.fromEntries(server.requests[2]!.query)).toEqual({ before: 'm9', take: '30' });
  });
});
