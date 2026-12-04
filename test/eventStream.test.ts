import { afterEach, describe, expect, it } from 'vitest';
import {
  EvvaPartnerClient,
  InMemoryCheckpointStore,
  InMemoryDedupStore,
  StaticTokenProvider,
  applicationChannel,
  type PartnerEvent,
} from '../src/index.js';
import { IDS, makeEvent, sendJson, startMockHttp, waitFor, type MockHttpServer } from './helpers/mockHttp.js';
import { MockRealtimeServer } from './helpers/mockRealtime.js';

const CHANNEL = applicationChannel(IDS.application);
const TOKEN = 'evpa_test_stream';

let http: MockHttpServer | null = null;
let rt: MockRealtimeServer | null = null;
let evva: EvvaPartnerClient | null = null;
afterEach(async () => {
  await evva?.close({ timeoutMs: 500 });
  evva = null;
  await http?.close();
  await rt?.close();
  http = null;
  rt = null;
});

/** The durable feed: a mutable list of events served after a cursor. */
function feed(events: Record<string, unknown>[]) {
  return startMockHttp((req, res) => {
    if (req.path !== '/partner/v1/events') return sendJson(res, 404, {});
    const after = req.query.get('after');
    const index = after === null ? 0 : events.findIndex((e) => e['cursor'] === after) + 1;
    const items = events.slice(index, index + 100);
    sendJson(res, 200, { items, nextCursor: items.length > 0 ? (items.at(-1)!['cursor'] as string) : after, hasMore: false });
  });
}

describe('EventStream: realtime for latency, the feed for completeness, one handler', () => {
  it('catches up from the checkpoint, then takes realtime events; an event seen on both paths is handled ONCE', async () => {
    const events = [makeEvent(1), makeEvent(2)];
    http = await feed(events);
    rt = await new MockRealtimeServer({ validTokens: new Set([TOKEN]) }).listen();
    evva = new EvvaPartnerClient({ baseUrl: http.url, realtimeUrl: rt.url, tokenProvider: new StaticTokenProvider(TOKEN) });
    const handled: { id: string; source: string }[] = [];
    const checkpoints = new InMemoryCheckpointStore();
    const stream = evva.eventStream({
      consumerId: 'bot',
      applicationId: IDS.application,
      checkpointStore: checkpoints,
      dedupStore: new InMemoryDedupStore(),
      catchUpIntervalMs: 60_000,
      handler: (event: PartnerEvent, ctx) => {
        handled.push({ id: event.eventId, source: ctx.source });
      },
    });
    await stream.start();
    expect(handled).toEqual([
      { id: 'evt_0001', source: 'feed' },
      { id: 'evt_0002', source: 'feed' },
    ]);
    expect(await checkpoints.load('bot')).toBe('c2');

    // A new event arrives on realtime first…
    events.push(makeEvent(3));
    rt.publish(CHANNEL, makeEvent(3));
    await waitFor(() => handled.length === 3);
    expect(handled[2]).toEqual({ id: 'evt_0003', source: 'realtime' });
    await waitFor(() => rt!.acks.length === 1);
    // …realtime never moves the feed checkpoint…
    expect(await checkpoints.load('bot')).toBe('c2');
    // …and the next catch-up sees it in the feed but does not handle it again.
    await stream.catchUp();
    expect(handled).toHaveLength(3);
    expect(await checkpoints.load('bot')).toBe('c3');
  });

  it('RESUME_REJECTED triggers an immediate catch-up that recovers what realtime lost', async () => {
    const events = [makeEvent(1)];
    http = await feed(events);
    rt = await new MockRealtimeServer({ validTokens: new Set([TOKEN]) }).listen();
    evva = new EvvaPartnerClient({ baseUrl: http.url, realtimeUrl: rt.url, tokenProvider: new StaticTokenProvider(TOKEN) });
    const handled: string[] = [];
    const resyncs: string[] = [];
    const stream = evva.eventStream({
      consumerId: 'bot',
      applicationId: IDS.application,
      checkpointStore: new InMemoryCheckpointStore(),
      catchUpIntervalMs: 60_000,
      realtime: { backoff: { baseMs: 5, maxMs: 10 } },
      onResync: (info) => resyncs.push(info.reason),
      handler: (event) => {
        handled.push(event.eventId);
      },
    });
    await stream.start();
    rt.publish(CHANNEL, makeEvent(2));
    events.push(makeEvent(2));
    await waitFor(() => handled.length === 2 && rt!.acks.length === 1);

    // While the connection is down, two events are committed — the realtime window cannot replay them.
    rt.forceGap = true;
    events.push(makeEvent(3), makeEvent(4));
    rt.closeAll(1001);
    await waitFor(() => handled.length === 4, 5000);
    expect(handled).toEqual(['evt_0001', 'evt_0002', 'evt_0003', 'evt_0004']);
    expect(resyncs).toContain('gap');
  });

  it('falls back to feed-only polling when realtime cannot authenticate', async () => {
    const events = [makeEvent(1)];
    http = await feed(events);
    rt = await new MockRealtimeServer({ validTokens: new Set(['some-other-token']) }).listen();
    evva = new EvvaPartnerClient({ baseUrl: http.url, realtimeUrl: rt.url, tokenProvider: new StaticTokenProvider(TOKEN) });
    const handled: string[] = [];
    const errors: unknown[] = [];
    const stream = evva.eventStream({
      consumerId: 'bot',
      applicationId: IDS.application,
      checkpointStore: new InMemoryCheckpointStore(),
      feedOnlyPollMs: 20,
      onError: (e) => errors.push(e),
      handler: (event) => {
        handled.push(event.eventId);
      },
    });
    await stream.start();
    expect(errors.length).toBeGreaterThan(0);
    events.push(makeEvent(2));
    await waitFor(() => handled.length === 2, 3000);
    expect(handled).toEqual(['evt_0001', 'evt_0002']);
  });
});
