import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ConsumerStoppedByHandlerError,
  CursorExpiredError,
  EvvaPartnerClient,
  FileCheckpointStore,
  FileDedupStore,
  InMemoryCheckpointStore,
  InMemoryDedupStore,
  InvalidEventError,
  PermissionError,
  StaticTokenProvider,
  type CheckpointStore,
  type PartnerEvent,
} from '../src/index.js';
import { makeEvent, sendJson, startMockHttp, waitFor, type MockHttpServer } from './helpers/mockHttp.js';

let server: MockHttpServer | null = null;
let dir = '';
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'evva-sdk-feed-'));
});
afterEach(async () => {
  await server?.close();
  server = null;
  await rm(dir, { recursive: true, force: true });
});

/** A feed of `total` events served `pageSize` at a time after the requested cursor (`c<n>`). */
function feedServer(total: number, pageSize = 2, extra?: (after: string | null) => { status: number; body: unknown } | null) {
  return startMockHttp((req, res) => {
    if (req.path !== '/partner/v1/events') return sendJson(res, 404, {});
    const after = req.query.get('after');
    const override = extra?.(after);
    if (override) return sendJson(res, override.status, override.body);
    const from = after === null ? 1 : Number(after.slice(1)) + 1;
    const items = [];
    for (let n = from; n <= Math.min(total, from + pageSize - 1); n += 1) items.push(makeEvent(n));
    const last = items.length > 0 ? `c${from + items.length - 1}` : after;
    sendJson(res, 200, { items, nextCursor: last, hasMore: from + items.length - 1 < total });
  });
}

function client(url: string): EvvaPartnerClient {
  return new EvvaPartnerClient({ baseUrl: url, tokenProvider: new StaticTokenProvider('evpa_test_feed'), maxAttempts: 1 });
}

/** Records the order of handler calls and checkpoint saves. */
class RecordingCheckpoints implements CheckpointStore {
  readonly log: string[] = [];
  private cursor: string | null;
  constructor(initial: string | null = null, private readonly trail?: string[]) {
    this.cursor = initial;
  }
  async load(): Promise<string | null> {
    return this.cursor;
  }
  async save(_id: string, cursor: string): Promise<void> {
    this.cursor = cursor;
    this.log.push(cursor);
    this.trail?.push(`save:${cursor}`);
  }
  get current(): string | null {
    return this.cursor;
  }
}

describe('FeedConsumer — at-least-once with checkpoints after the handler', () => {
  it('drain(): handles every event in order and checkpoints each one only after its handler', async () => {
    server = await feedServer(5);
    const trail: string[] = [];
    const checkpoints = new RecordingCheckpoints(null, trail);
    const consumer = client(server.url).feedConsumer({
      consumerId: 'bot-1',
      checkpointStore: checkpoints,
      handler: async (event) => {
        trail.push(`handle:${event.cursor}`);
      },
    });
    expect(await consumer.drain()).toBe(5);
    expect(trail).toEqual(['handle:c1', 'save:c1', 'handle:c2', 'save:c2', 'handle:c3', 'save:c3', 'handle:c4', 'save:c4', 'handle:c5', 'save:c5']);
    expect(server.requests.map((r) => r.query.get('after'))).toEqual([null, 'c2', 'c4']);
    expect(server.requests.every((r) => r.query.get('limit') === '100')).toBe(true);
  });

  it('a failing handler is retried and the checkpoint does NOT move until it succeeds', async () => {
    server = await feedServer(2);
    const checkpoints = new RecordingCheckpoints();
    let attempts = 0;
    const consumer = client(server.url).feedConsumer({
      consumerId: 'bot-1',
      checkpointStore: checkpoints,
      backoff: { baseMs: 1, maxMs: 2 },
      handler: async (event) => {
        if (event.cursor === 'c1') {
          attempts += 1;
          expect(checkpoints.current).toBeNull();
          if (attempts < 3) throw new Error('transient');
        }
      },
    });
    await consumer.drain();
    expect(attempts).toBe(3);
    expect(checkpoints.log).toEqual(['c1', 'c2']);
  });

  it("onHandlerError 'skip' moves past a poison event; 'stop' halts without checkpointing it", async () => {
    server = await feedServer(3);
    const skipping = new RecordingCheckpoints();
    const skipConsumer = client(server.url).feedConsumer({
      consumerId: 'a',
      checkpointStore: skipping,
      onHandlerError: () => 'skip',
      handler: async (event) => {
        if (event.cursor === 'c2') throw new Error('poison');
      },
    });
    await skipConsumer.drain();
    expect(skipping.log).toEqual(['c1', 'c2', 'c3']);

    const stopping = new RecordingCheckpoints();
    const stopConsumer = client(server.url).feedConsumer({
      consumerId: 'b',
      checkpointStore: stopping,
      onHandlerError: () => 'stop',
      handler: async (event) => {
        if (event.cursor === 'c2') throw new Error('poison');
      },
    });
    await expect(stopConsumer.drain()).rejects.toBeInstanceOf(ConsumerStoppedByHandlerError);
    expect(stopping.log).toEqual(['c1']);
  });

  it('dedup: an eventId already remembered is skipped but still checkpointed', async () => {
    server = await feedServer(3);
    const dedup = new InMemoryDedupStore();
    await dedup.remember('evt_0002', 60_000);
    const checkpoints = new RecordingCheckpoints();
    const handled: string[] = [];
    const consumer = client(server.url).feedConsumer({
      consumerId: 'bot-1',
      checkpointStore: checkpoints,
      dedupStore: dedup,
      handler: (event) => {
        handled.push(event.eventId);
      },
    });
    await consumer.drain();
    expect(handled).toEqual(['evt_0001', 'evt_0003']);
    expect(consumer.skippedDuplicates).toBe(1);
    expect(checkpoints.log).toEqual(['c1', 'c2', 'c3']);
    expect(await dedup.seen('evt_0003')).toBe(true);
  });

  it('410 CURSOR_EXPIRED calls onCursorExpired and continues from the cursor it returns', async () => {
    server = await feedServer(6, 10, (after) =>
      after === 'c-ancient' ? { status: 410, body: { code: 'CURSOR_EXPIRED', error: 'cursor out of retention', requestId: 'rq410' } } : null
    );
    const checkpoints = new RecordingCheckpoints('c-ancient');
    const expired: (string | null)[] = [];
    const handled: string[] = [];
    const consumer = client(server.url).feedConsumer({
      consumerId: 'bot-1',
      checkpointStore: checkpoints,
      onCursorExpired: async ({ expiredCursor, error }) => {
        expired.push(expiredCursor);
        expect(error).toBeInstanceOf(CursorExpiredError);
        expect(error.requestId).toBe('rq410');
        return 'c4'; // resynced from REST up to here
      },
      handler: (event) => {
        handled.push(event.cursor);
      },
    });
    await consumer.drain();
    expect(expired).toEqual(['c-ancient']);
    expect(handled).toEqual(['c5', 'c6']);
    expect(checkpoints.log[0]).toBe('c4');
  });

  it('410 without a callback stops the consumer with CursorExpiredError', async () => {
    server = await feedServer(1, 10, () => ({ status: 410, body: { code: 'CURSOR_EXPIRED', error: 'gone' } }));
    const consumer = client(server.url).feedConsumer({ consumerId: 'x', checkpointStore: new InMemoryCheckpointStore(), handler: () => {} });
    await expect(consumer.start()).rejects.toBeInstanceOf(CursorExpiredError);
  });

  it('auth/permission failures are fatal; 5xx polls are retried', async () => {
    let n = 0;
    server = await feedServer(1, 10, () => {
      n += 1;
      return n <= 2 ? { status: 503, body: { code: 'UNAVAILABLE', error: 'busy' } } : null;
    });
    const pollErrors: unknown[] = [];
    const handled: string[] = [];
    const consumer = client(server.url).feedConsumer({
      consumerId: 'x',
      checkpointStore: new InMemoryCheckpointStore(),
      backoff: { baseMs: 1, maxMs: 2 },
      onPollError: (e) => pollErrors.push(e),
      handler: (e) => {
        handled.push(e.eventId);
      },
    });
    await consumer.drain();
    expect(pollErrors).toHaveLength(2);
    expect(handled).toEqual(['evt_0001']);

    server.setHandler((_req, res) => sendJson(res, 403, { code: 'APP_SUSPENDED', error: 'suspended' }));
    const fatal = client(server.url).feedConsumer({ consumerId: 'y', checkpointStore: new InMemoryCheckpointStore(), handler: () => {} });
    await expect(fatal.start()).rejects.toBeInstanceOf(PermissionError);
  });

  it('adopts the server nextCursor past filtered rows on an empty page', async () => {
    server = await startMockHttp((req, res) => {
      const after = req.query.get('after');
      if (after === null) return sendJson(res, 200, { items: [], nextCursor: 'c-filtered-10', hasMore: true });
      return sendJson(res, 200, { items: [makeEvent(11)], nextCursor: 'c11', hasMore: false });
    });
    const checkpoints = new RecordingCheckpoints();
    const consumer = client(server.url).feedConsumer({ consumerId: 'x', checkpointStore: checkpoints, handler: () => {} });
    await consumer.drain();
    expect(server.requests.map((r) => r.query.get('after'))).toEqual([null, 'c-filtered-10']);
    expect(checkpoints.log).toEqual(['c-filtered-10', 'c11']);
  });

  it('graceful stop: the in-flight handler finishes and is checkpointed; nothing after it runs', async () => {
    server = await feedServer(10, 10);
    const checkpoints = new RecordingCheckpoints();
    const handled: string[] = [];
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const consumer = client(server.url).feedConsumer({
      consumerId: 'x',
      checkpointStore: checkpoints,
      handler: async (event, ctx) => {
        if (event.cursor === 'c3') {
          await gate;
          expect(ctx.signal.aborted).toBe(false);
        }
        handled.push(event.cursor);
      },
    });
    const run = consumer.start();
    await waitFor(() => handled.length === 2);
    const stopping = consumer.stop({ timeoutMs: 5000 });
    setTimeout(release, 50);
    await stopping;
    await run;
    expect(handled).toEqual(['c1', 'c2', 'c3']);
    expect(checkpoints.current).toBe('c3');
    expect(consumer.running).toBe(false);
  });

  it('stop deadline aborts the handler signal of a handler that will not finish', async () => {
    server = await feedServer(3, 10);
    let sawAbort = false;
    const consumer = client(server.url).feedConsumer({
      consumerId: 'x',
      checkpointStore: new InMemoryCheckpointStore(),
      onHandlerError: () => 'stop',
      handler: (_event, ctx) =>
        new Promise<void>((_resolve, reject) => {
          ctx.signal.addEventListener('abort', () => {
            sawAbort = true;
            reject(new Error('aborted'));
          });
        }),
    });
    const run = consumer.start().catch(() => undefined);
    await waitFor(() => server!.requests.length > 0);
    await new Promise((resolve) => setTimeout(resolve, 20));
    await consumer.stop({ timeoutMs: 30 });
    await run;
    expect(sawAbort).toBe(true);
  });

  it('start() keeps polling while idle and picks up new events', async () => {
    let total = 1;
    server = await startMockHttp((req, res) => {
      const after = req.query.get('after');
      const from = after === null ? 1 : Number(after.slice(1)) + 1;
      const items = from <= total ? [makeEvent(from)] : [];
      sendJson(res, 200, { items, nextCursor: items.length > 0 ? `c${from}` : after, hasMore: false });
    });
    const handled: string[] = [];
    const consumer = client(server.url).feedConsumer({
      consumerId: 'x',
      checkpointStore: new InMemoryCheckpointStore(),
      idleDelayMs: 20,
      handler: (e) => {
        handled.push(e.cursor);
      },
    });
    const run = consumer.start();
    await waitFor(() => handled.length === 1);
    total = 2;
    await waitFor(() => handled.length === 2);
    await consumer.stop();
    await run;
    expect(handled).toEqual(['c1', 'c2']);
  });
});

describe('durable file stores', () => {
  it('replay from checkpoint: a NEW consumer on the same files continues after the last handled event', async () => {
    server = await feedServer(4, 10);
    const cpDir = join(dir, 'checkpoints');
    const dedupPath = join(dir, 'dedup.log');

    const first: PartnerEvent[] = [];
    let checkpoints = await FileCheckpointStore.open(cpDir);
    let dedup = await FileDedupStore.open(dedupPath);
    let consumer = client(server.url).feedConsumer({
      consumerId: 'bot/primary',
      checkpointStore: checkpoints,
      dedupStore: dedup,
      onHandlerError: () => 'stop',
      handler: (event) => {
        if (event.cursor === 'c3') throw new Error('crash here');
        first.push(event);
      },
    });
    await expect(consumer.drain()).rejects.toBeInstanceOf(ConsumerStoppedByHandlerError);
    await checkpoints.close();
    await dedup.close();
    expect(first.map((e) => e.cursor)).toEqual(['c1', 'c2']);

    // "Restart": new stores over the same files, new consumer.
    checkpoints = await FileCheckpointStore.open(cpDir);
    dedup = await FileDedupStore.open(dedupPath);
    expect(await checkpoints.load('bot/primary')).toBe('c2');
    expect(await dedup.seen('evt_0002')).toBe(true);
    const second: string[] = [];
    consumer = client(server.url).feedConsumer({
      consumerId: 'bot/primary',
      checkpointStore: checkpoints,
      dedupStore: dedup,
      handler: (event) => {
        second.push(event.cursor);
      },
    });
    await consumer.drain();
    expect(second).toEqual(['c3', 'c4']);
    expect(server.requests.at(-1)!.query.get('after')).toBe('c2');
    await checkpoints.close();
    await dedup.close();
  });

  it('a crash between dedup and checkpoint re-delivers, and the durable dedup store skips it', async () => {
    server = await feedServer(2, 10);
    const dedupPath = join(dir, 'd.log');
    const dedup = await FileDedupStore.open(dedupPath);
    await dedup.remember('evt_0001', 60_000); // handled before the "crash", checkpoint never written
    await dedup.close();
    const reopened = await FileDedupStore.open(dedupPath);
    const handled: string[] = [];
    const consumer = client(server.url).feedConsumer({
      consumerId: 'x',
      checkpointStore: new InMemoryCheckpointStore(),
      dedupStore: reopened,
      handler: (e) => {
        handled.push(e.eventId);
      },
    });
    await consumer.drain();
    expect(handled).toEqual(['evt_0002']);
    await reopened.close();
  });

  it('checkpoint files are written atomically, private, and per consumer', async () => {
    const store = await FileCheckpointStore.open(join(dir, 'cp'));
    await store.save('a', 'cursor-a');
    await store.save('b:c', 'cursor-b');
    await store.save('a', 'cursor-a2');
    expect(await store.load('a')).toBe('cursor-a2');
    expect(await store.load('b:c')).toBe('cursor-b');
    expect(await store.load('missing')).toBeNull();
    const raw = JSON.parse(await readFile(join(dir, 'cp', 'a.checkpoint.json'), 'utf8')) as { cursor: string };
    expect(raw.cursor).toBe('cursor-a2');
    await store.close();
    await expect(store.save('a', 'x')).rejects.toThrow(/closed/);
  });

  it('a second opener of the same store fails while it is held; a dead owner\'s lock is taken over', async () => {
    const cpDir = join(dir, 'locked');
    const store = await FileCheckpointStore.open(cpDir);
    await expect(FileCheckpointStore.open(cpDir)).rejects.toThrow(/already open|locked/);
    await store.close();

    // Lock left behind by a process that no longer exists.
    await writeFile(join(cpDir, '.lock'), '2147483646');
    const takeover = await FileCheckpointStore.open(cpDir);
    await takeover.close();

    // Lock held by a live foreign process (pid 1 exists in every container/host).
    await writeFile(join(cpDir, '.lock'), '1');
    if (process.pid !== 1) await expect(FileCheckpointStore.open(cpDir)).rejects.toThrow(/locked by running process 1/);
  });

  it('dedup log: TTL expiry, a torn last line is ignored, compaction keeps only live entries', async () => {
    let now = 1_000_000;
    const path = join(dir, 'ttl.log');
    await writeFile(path, 'evt_old\t999999\nevt_live\t5000000\nevt_torn');
    const store = await FileDedupStore.open(path, { now: () => now });
    expect(await store.seen('evt_old')).toBe(false);
    expect(await store.seen('evt_live')).toBe(true);
    expect(await store.seen('evt_torn')).toBe(false);
    await store.remember('evt_short', 10);
    now += 20;
    expect(await store.seen('evt_short')).toBe(false);
    await store.compact();
    const lines = (await readFile(path, 'utf8')).trim().split('\n');
    expect(lines).toEqual(['evt_live\t5000000']);
    await expect(store.remember('bad\tid', 1)).rejects.toThrow(RangeError);
    await store.close();
  });

  it('in-memory dedup is bounded', async () => {
    const store = new InMemoryDedupStore({ maxEntries: 3 });
    for (const id of ['a', 'b', 'c', 'd']) await store.remember(id, 60_000);
    expect(store.size).toBe(3);
    expect(await store.seen('a')).toBe(false);
    expect(await store.seen('d')).toBe(true);
  });
});

describe('events resource', () => {
  it('list parses envelopes and passes after/limit', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { items: [makeEvent(1), makeEvent(2)], nextCursor: 'c2', hasMore: false }));
    const client = new EvvaPartnerClient({ baseUrl: server.url, tokenProvider: new StaticTokenProvider('evpa_test_res') });
    const page = await client.events.list({ after: 'c0', limit: 2 });
    expect(page.items.map((e) => e.eventId)).toEqual(['evt_0001', 'evt_0002']);
    expect(server.requests[0]!.query.get('after')).toBe('c0');
    expect(server.requests[0]!.query.get('limit')).toBe('2');
    await expect(client.events.list({ limit: 0 })).rejects.toThrow(RangeError);
  });

  it('a malformed envelope is an InvalidEventError', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, { items: [{ eventId: 'x' }], nextCursor: null, hasMore: false }));
    const client = new EvvaPartnerClient({ baseUrl: server.url, tokenProvider: new StaticTokenProvider('evpa_test_res') });
    await expect(client.events.list()).rejects.toBeInstanceOf(InvalidEventError);
  });
});
