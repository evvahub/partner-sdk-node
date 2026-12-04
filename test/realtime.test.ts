import { afterEach, describe, expect, it } from 'vitest';
import WebSocket from 'ws';
import {
  ConfigurationError,
  RealtimeClient,
  RealtimeError,
  applicationChannel,
  realtimeUrlFromBaseUrl,
  type AccessToken,
  type RealtimeClientOptions,
  type RealtimeEvent,
  type ResyncInfo,
  type TokenProvider,
  type WebSocketLike,
  wsPackageWebSocketFactory,
} from '../src/index.js';
import { IDS, makeEvent, waitFor } from './helpers/mockHttp.js';
import { MockRealtimeServer } from './helpers/mockRealtime.js';

const CHANNEL = applicationChannel(IDS.application);

/** Hands out tok-1, tok-2, … and records invalidations. */
class SequenceTokens implements TokenProvider {
  issued = 0;
  readonly invalidated: string[] = [];
  private current: string | null = null;
  async getToken(): Promise<AccessToken> {
    if (this.current === null) {
      this.issued += 1;
      this.current = `evpa_test_tok-${this.issued}`;
    }
    return { value: this.current, tokenType: 'Bearer', expiresAt: Date.now() + 900_000, scopes: [] };
  }
  invalidate(token: string): void {
    this.invalidated.push(token);
    if (token === this.current) this.current = null;
  }
}

let server: MockRealtimeServer | null = null;
const clients: RealtimeClient[] = [];
afterEach(async () => {
  for (const client of clients.splice(0)) await client.stop({ timeoutMs: 200 }).catch(() => undefined);
  await server?.close();
  server = null;
});

async function setup(
  tokens: Set<string>,
  options: Partial<RealtimeClientOptions> & { handler?: RealtimeClientOptions['handler'] } = {},
  provider: TokenProvider = new SequenceTokens()
) {
  server = await new MockRealtimeServer({ validTokens: tokens }).listen();
  const handled: RealtimeEvent[] = [];
  const resyncs: ResyncInfo[] = [];
  const client = new RealtimeClient({
    url: server.url,
    tokenProvider: provider,
    channels: [CHANNEL],
    backoff: { baseMs: 5, maxMs: 20 },
    handler: async (event) => {
      handled.push(event);
    },
    onResyncNeeded: (info) => {
      resyncs.push(info);
    },
    ...options,
  });
  clients.push(client);
  return { client, handled, resyncs, provider };
}

describe('handshake', () => {
  it('connects with NO query string, NO Origin and NO Cookie; hello carries the token and principal', async () => {
    const { client } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    const upgrade = server!.upgrades[0]!;
    expect(upgrade.url).toBe('/realtime');
    expect(upgrade.headers.origin).toBeUndefined();
    expect(upgrade.headers.cookie).toBeUndefined();
    expect(upgrade.headers.authorization).toBeUndefined();
    const hello = server!.inbound[0]!;
    expect(hello.type).toBe('hello');
    expect(hello.protocolVersion).toBe(1);
    expect(hello.channel).toBeNull();
    expect(hello.seq).toBeNull();
    expect(hello.correlationId).toBeNull();
    expect(hello.sentAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(hello.payload).toEqual({ credential: 'evpa_test_tok-1', principal: 'application' });
    const subscribe = server!.inbound[1]!;
    expect(subscribe.type).toBe('subscribe');
    expect(subscribe.payload).toEqual({ channels: [CHANNEL] });
    expect(client.currentState).toBe('open');
  });

  it('refuses a URL with a query string, and derives wss://host/realtime from the API base URL', () => {
    expect(
      () => new RealtimeClient({ url: 'wss://api.example.test/realtime?token=x', tokenProvider: new SequenceTokens(), channels: ['a'], handler: () => {} })
    ).toThrow(ConfigurationError);
    expect(realtimeUrlFromBaseUrl('https://api.example.test')).toBe('wss://api.example.test/realtime');
    expect(realtimeUrlFromBaseUrl('http://127.0.0.1:8080/ignored?x=1')).toBe('ws://127.0.0.1:8080/realtime');
  });

  it('principal: null omits the PROPOSED field', async () => {
    const { client } = await setup(new Set(['evpa_test_tok-1']), { principal: null });
    await client.start();
    expect(server!.helloPayloads[0]).toEqual({ credential: 'evpa_test_tok-1' });
  });

  it('works with an injected `ws` transport too', async () => {
    const { client } = await setup(new Set(['evpa_test_tok-1']), {
      webSocketFactory: (url) => new WebSocket(url) as unknown as WebSocketLike,
    });
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    await waitFor(() => server!.acks.length === 1);
  });
});

describe('events and acknowledgements', () => {
  it('acks AFTER the handler finished, cumulatively per channel, and parses the envelope', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const seen: RealtimeEvent[] = [];
    const { client } = await setup(new Set(['evpa_test_tok-1']), {
      handler: async (event) => {
        seen.push(event);
        if (event.seq === 1) await gate;
      },
    });
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    server!.publish(CHANNEL, makeEvent(2));
    await waitFor(() => seen.length === 1);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(server!.acks).toEqual([]); // handler still running → no ack
    expect(seen).toHaveLength(1); // and the next event waits its turn
    release();
    await waitFor(() => server!.acks.length === 2);
    expect(server!.acks.map((a) => [a.channel, a.seq])).toEqual([
      [CHANNEL, 1],
      [CHANNEL, 2],
    ]);
    expect(seen[0]!.event?.eventId).toBe('evt_0001');
    expect(seen[0]!.event?.type).toBe('message.received');
    const ackFrame = server!.inbound.find((f) => f.type === 'ack')!;
    expect(ackFrame.channel).toBe(CHANNEL);
    expect(ackFrame.payload).toEqual({});
  });

  it('a lossy (seq null) event is delivered and never acked; a non-envelope payload has event=null', async () => {
    const { client, handled } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.publish(CHANNEL, { signal: 'typing' }, { lossy: true });
    await waitFor(() => handled.length === 1);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(handled[0]!.seq).toBeNull();
    expect(handled[0]!.event).toBeNull();
    expect(server!.acks).toEqual([]);
  });

  it('a failing handler is retried before the ack; `skip` acks without success', async () => {
    let calls = 0;
    const { client } = await setup(new Set(['evpa_test_tok-1']), {
      handlerBackoff: { baseMs: 1, maxMs: 2 },
      handler: async () => {
        calls += 1;
        if (calls < 3) throw new Error('transient');
      },
    });
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    await waitFor(() => server!.acks.length === 1);
    expect(calls).toBe(3);
  });

  it('drops duplicates by per-channel seq and reports a local gap', async () => {
    const { client, handled, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.sendRaw(CHANNEL, 5, makeEvent(5));
    server!.sendRaw(CHANNEL, 5, makeEvent(5)); // duplicate
    server!.sendRaw(CHANNEL, 8, makeEvent(8)); // 6 and 7 never arrived
    await waitFor(() => handled.length === 2);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(handled.map((e) => e.seq)).toEqual([5, 8]);
    expect(client.stats.duplicates).toBe(1);
    expect(resyncs).toEqual([{ channel: CHANNEL, reason: 'gap', detail: 'expected 6, got 8' }]);
  });

  it('a stream restart (seq back to 1) resets the baseline and asks for a resync', async () => {
    const { client, handled, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.sendRaw(CHANNEL, 40, makeEvent(40));
    server!.sendRaw(CHANNEL, 1, makeEvent(41));
    await waitFor(() => handled.length === 2);
    expect(resyncs.map((r) => r.reason)).toEqual(['stream_restarted']);
  });

  it('a denied channel is reported and resynced; with nothing held the client stops (SUBSCRIPTION_DENIED)', async () => {
    server = await new MockRealtimeServer({ validTokens: new Set(['evpa_test_tok-1']), deny: new Set([CHANNEL]) }).listen();
    const denied: string[][] = [];
    const resyncs: ResyncInfo[] = [];
    const client = new RealtimeClient({
      url: server.url,
      tokenProvider: new SequenceTokens(),
      channels: [CHANNEL],
      handler: () => {},
      onDenied: (channels) => denied.push([...channels]),
      onResyncNeeded: (info) => {
        resyncs.push(info);
      },
    });
    clients.push(client);
    const error = await client.start().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(RealtimeError);
    expect((error as RealtimeError).code).toBe('SUBSCRIPTION_DENIED');
    expect(denied).toEqual([[CHANNEL]]);
    expect(resyncs).toEqual([{ channel: CHANNEL, reason: 'subscription_denied' }]);
    expect(client.currentState).toBe('failed');
    // Fatal: no reconnect loop against a denial.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(server.helloPayloads).toHaveLength(1);
  });

  it('a partial denial keeps the held channels and reports only the denied one', async () => {
    const other = applicationChannel('c00000000000000000000other');
    server = await new MockRealtimeServer({ validTokens: new Set(['evpa_test_tok-1']), deny: new Set([other]) }).listen();
    const resyncs: ResyncInfo[] = [];
    const client = new RealtimeClient({
      url: server.url,
      tokenProvider: new SequenceTokens(),
      channels: [CHANNEL, other],
      handler: () => {},
      onResyncNeeded: (info) => {
        resyncs.push(info);
      },
    });
    clients.push(client);
    await client.start();
    expect(client.currentState).toBe('open');
    expect(resyncs).toEqual([{ channel: other, reason: 'subscription_denied' }]);
  });
});

describe('SUBSCRIPTION_REVOKED — drop, resync, one paced re-subscribe', () => {
  it('drops the channel, resyncs at once, re-subscribes ONCE after the pace and restores it', async () => {
    const { client, handled, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    await waitFor(() => server!.acks.length === 1);
    expect(client.resumeState.cursors.get(CHANNEL)).toBe(1);

    const started = Date.now();
    server!.revoke(CHANNEL);
    await waitFor(() => resyncs.length === 1);
    expect(resyncs[0]).toMatchObject({ channel: CHANNEL, reason: 'subscription_revoked' });
    // The server's position is gone, so is ours.
    expect(client.resumeState.cursors.has(CHANNEL)).toBe(false);

    await waitFor(() => resyncs.length === 2, 4000);
    expect(Date.now() - started).toBeGreaterThanOrEqual(900); // paced: 1 s for the first drop
    expect(resyncs[1]).toEqual({ channel: CHANNEL, reason: 'subscription_restored' });
    const subscribes = server!.inbound.filter((frame) => frame.type === 'subscribe');
    expect(subscribes).toHaveLength(2);
    expect(server!.helloPayloads).toHaveLength(1); // the connection itself was never touched

    // Held again: new events flow and are acked.
    server!.publish(CHANNEL, makeEvent(2));
    await waitFor(() => handled.length === 2);
  });

  it('a denied re-subscribe stops the client with SUBSCRIPTION_DENIED (the feed carries on)', async () => {
    const { client, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.denyFromNow.add(CHANNEL);
    server!.revoke(CHANNEL);
    await expect(client.closed()).rejects.toMatchObject({ code: 'SUBSCRIPTION_DENIED' });
    expect(resyncs.map((r) => r.reason)).toEqual(['subscription_revoked', 'subscription_denied']);
    expect(client.currentState).toBe('failed');
    expect(server!.helloPayloads).toHaveLength(1);
  });

  it('a revocation for a channel the client does not hold is ignored', async () => {
    const { client, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.revoke(applicationChannel('c00000000000000000000other'));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(resyncs).toEqual([]);
    expect(client.currentState).toBe('open');
  });
});

describe('reconnect, resume and fallback', () => {
  it('reconnects after a server shutdown and RESUMES: token + cursor, missed events replayed in order', async () => {
    const { client, handled, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    server!.publish(CHANNEL, makeEvent(2));
    await waitFor(() => server!.acks.length === 2);
    const firstRef = client.resumeState.token;
    server!.closeAll(1001, 'SERVER_SHUTDOWN');
    await waitFor(() => server!.openConnections === 0);
    server!.publish(CHANNEL, makeEvent(3)); // published while the client is away: retained in the ring
    server!.publish(CHANNEL, makeEvent(4));
    await waitFor(() => handled.length === 4);
    const resumeHello = server!.helloPayloads[1]!;
    // The feed cursor of the last handled event travels with its seq.
    expect(resumeHello['resume']).toEqual({ token: firstRef, cursors: [{ channel: CHANNEL, seq: 2, cursor: 'c2' }], supersede: true });
    expect(handled.map((e) => e.seq)).toEqual([1, 2, 3, 4]);
    expect(resyncs).toEqual([]);
    await waitFor(() => server!.acks.length === 4);
  });

  it('RESUME_REJECTED for a channel (gap) → onResyncNeeded(channel) → fall back to the durable feed', async () => {
    const { client, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    await waitFor(() => server!.acks.length === 1);
    server!.forceGap = true;
    server!.closeAll(1001);
    await waitFor(() => resyncs.length === 1);
    expect(resyncs[0]!.channel).toBe(CHANNEL);
    expect(resyncs[0]!.reason).toBe('gap');
    // The baseline was reset: the next live event is accepted, not flagged as another gap.
    server!.forceGap = false;
    server!.publish(CHANNEL, makeEvent(9));
    await waitFor(() => client.stats.handled === 2);
    expect(resyncs).toHaveLength(1);
  });

  it('an accepted resume that does not vouch for a channel re-reads it (resume_unvouched)', async () => {
    const { client, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.publish(CHANNEL, { kind: 'invalidate' }); // not an envelope: no feed cursor to resume by
    await waitFor(() => server!.acks.length === 1);
    server!.unvouch.add(CHANNEL);
    server!.closeAll(1001);
    await waitFor(() => resyncs.length === 1);
    expect(resyncs[0]).toEqual({ channel: CHANNEL, reason: 'resume_unvouched' });
    await waitFor(() => client.currentState === 'open');
  });

  it('a refused resume (unknown_token) resyncs every channel', async () => {
    const { client, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.publish(CHANNEL, { kind: 'invalidate' }); // not an envelope: no feed cursor to resume by
    await waitFor(() => server!.acks.length === 1);
    server!.rejectResumeWith = 'unknown_token';
    server!.closeAll(1001);
    await waitFor(() => resyncs.length === 1);
    expect(resyncs[0]).toEqual({ channel: null, reason: 'resume_unknown_token' });
    expect(client.resumeState.cursors.size).toBe(0);
  });

  it('item 21: with the feed cursor a refused token (unknown_token) still resumes — replay after the cursor, no resync, no gap', async () => {
    const { client, handled, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    server!.publish(CHANNEL, makeEvent(2));
    await waitFor(() => server!.acks.length === 2);
    server!.rejectResumeWith = 'unknown_token';
    server!.closeAll(1001, '');
    await waitFor(() => server!.openConnections === 0);
    server!.publish(CHANNEL, makeEvent(3));
    server!.publish(CHANNEL, makeEvent(4));
    await waitFor(() => handled.length === 4);
    expect(server!.helloPayloads[1]!['resume']).toMatchObject({ cursors: [{ channel: CHANNEL, seq: 2, cursor: 'c2' }] });
    expect(handled.map((e) => e.event?.cursor)).toEqual(['c1', 'c2', 'c3', 'c4']);
    expect(resyncs).toEqual([]);
    expect(client.resumeState.feedCursors.get(CHANNEL)).toBe('c4');
  });

  it('item 21: a channel resumed by its feed cursor is never "unvouched"; a cursor the server cannot serve is RESUME_REJECTED → resync', async () => {
    const { client, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    await waitFor(() => server!.acks.length === 1);
    server!.unvouch.add(CHANNEL);
    server!.closeAll(1001);
    await waitFor(() => server!.helloPayloads.length === 2 && client.currentState === 'open');
    expect(resyncs).toEqual([]);
    server!.forceGap = true;
    server!.closeAll(1001);
    await waitFor(() => resyncs.length === 1);
    expect(resyncs[0]).toMatchObject({ channel: CHANNEL, reason: 'gap' });
    expect(client.resumeState.feedCursors.has(CHANNEL)).toBe(false);
  });

  it('item 21: a malformed resume ignores every cursor (the server refuses before reading one) → every channel resyncs', async () => {
    const { client, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    await waitFor(() => server!.acks.length === 1);
    server!.rejectResumeWith = 'malformed';
    server!.closeAll(1001);
    await waitFor(() => resyncs.length === 1);
    expect(resyncs[0]).toEqual({ channel: null, reason: 'resume_malformed' });
    expect(client.resumeState.cursors.size).toBe(0);
    expect(client.resumeState.feedCursors.size).toBe(0);
  });

  it('item 31: a 503 at the WebSocket upgrade (Node global WebSocket hides the status) is retried with backoff, never an auth failure, and resumes with the same request', async () => {
    const provider = new SequenceTokens();
    const errors: unknown[] = [];
    const { client, handled } = await setup(new Set(['evpa_test_tok-1']), { onError: (error) => errors.push(error) }, provider);
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    await waitFor(() => server!.acks.length === 1);
    const token = client.resumeState.token;
    server!.refuseUpgrades = { count: 3, status: 503, retryAfterSec: null };
    server!.closeAll(1001, '');
    await waitFor(() => server!.helloPayloads.length === 2 && client.currentState === 'open', 5000);
    expect(server!.refusedUpgrades).toBe(3);
    expect(server!.helloPayloads[1]!['resume']).toEqual({ token, cursors: [{ channel: CHANNEL, seq: 1, cursor: 'c1' }], supersede: true });
    expect(provider.invalidated).toEqual([]); // never treated as a credential problem
    expect(errors.some((error) => error instanceof RealtimeError && error.code === 'UNAUTHENTICATED')).toBe(false);
    server!.publish(CHANNEL, makeEvent(2));
    await waitFor(() => handled.length === 2);
  });

  it('item 31 / Node 22: a transport that reports a refused upgrade with `error` and NO `close` (undici in Node 22) does not hang — the attempt ends 1006 and the client reconnects', async () => {
    server = await new MockRealtimeServer({ validTokens: new Set(['evpa_test_tok-1']) }).listen();
    let attempts = 0;
    const factory = (url: string): WebSocketLike => {
      attempts += 1;
      if (attempts <= 2) {
        // Exactly what Node 22.23.5's global WebSocket does on a 503 upgrade: one `error`, readyState stays CONNECTING.
        const fake: WebSocketLike = {
          readyState: 0,
          send() {},
          close() {
            (fake as { readyState: number }).readyState = 2;
          },
          onopen: null,
          onmessage: null,
          onclose: null,
          onerror: null,
        };
        setTimeout(() => fake.onerror?.({}), 5);
        return fake;
      }
      return new WebSocket(url) as unknown as WebSocketLike;
    };
    const client = new RealtimeClient({
      url: server.url,
      tokenProvider: new SequenceTokens(),
      channels: [CHANNEL],
      backoff: { baseMs: 5, maxMs: 20 },
      webSocketFactory: factory,
      handler: () => undefined,
    });
    clients.push(client);
    await client.start();
    expect(attempts).toBe(3);
    expect(client.currentState).toBe('open');
  });

  it('item 31: through wsPackageWebSocketFactory the upgrade Retry-After is honoured as a floor (plus jitter), then the client resumes', async () => {
    const { client } = await setup(new Set(['evpa_test_tok-1']), {
      webSocketFactory: wsPackageWebSocketFactory(WebSocket),
      random: () => 0,
      backoff: { baseMs: 5, maxMs: 20 },
    });
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    await waitFor(() => server!.acks.length === 1);
    server!.refuseUpgrades = { count: 1, status: 503, retryAfterSec: 1 };
    const closedAt = Date.now();
    server!.closeAll(1001, '');
    await waitFor(() => server!.upgrades.length === 3, 5000); // the refused one, then the retry
    expect(Date.now() - closedAt).toBeGreaterThanOrEqual(950);
    await waitFor(() => client.currentState === 'open' && server!.helloPayloads.length === 2, 5000);
    expect(server!.helloPayloads[1]!['resume']).toMatchObject({ cursors: [{ channel: CHANNEL, seq: 1, cursor: 'c1' }] });
  });

  it('a hello refused with SUBSCRIPTION_LIMIT_EXCEEDED waits at least retryAfterSeconds, then resumes with the same request (never fatal)', async () => {
    const errors: unknown[] = [];
    const { client } = await setup(new Set(['evpa_test_tok-1']), {
      random: () => 0,
      backoff: { baseMs: 5, maxMs: 20 },
      onError: (error) => errors.push(error),
    });
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    await waitFor(() => server!.acks.length === 1);
    server!.limitNextHellos = { count: 1, retryAfterSeconds: 1 };
    const closedAt = Date.now();
    server!.closeAll(1001, '');
    await waitFor(() => server!.helloPayloads.length === 3 && client.currentState === 'open', 5000);
    // The refused hello came back within the jittered backoff; the next one only after the server's floor.
    expect(Date.now() - closedAt).toBeGreaterThanOrEqual(950);
    expect(errors.some((error) => error instanceof RealtimeError && error.code === 'SUBSCRIPTION_LIMIT_EXCEEDED')).toBe(true);
    expect(server!.helloPayloads[2]!['resume']).toMatchObject({ cursors: [{ channel: CHANNEL, seq: 1, cursor: 'c1' }] });
  });

  it('a close WITHOUT a text reason (as WebTransport and abrupt drops deliver it) reconnects and resumes like any retryable close', async () => {
    const { client, handled, resyncs } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    await waitFor(() => server!.acks.length === 1);
    server!.closeAll(1011);
    await waitFor(() => server!.helloPayloads.length === 2 && client.currentState === 'open');
    server!.closeAll(4429);
    await waitFor(() => server!.helloPayloads.length === 3 && client.currentState === 'open');
    server!.publish(CHANNEL, makeEvent(2));
    await waitFor(() => handled.length === 2);
    expect(resyncs).toEqual([]);
    expect(server!.closes.slice(0, 2).map((close) => close.reason)).toEqual(['', '']);
  });

  it('the FIRST reconnect and the 4401 retry are jittered (no storm after a mass disconnect)', async () => {
    // Deterministic RNG 0.5 over a 400 ms base step → every reconnect waits 200 ms, never 0.
    const { client } = await setup(new Set(['evpa_test_tok-1', 'evpa_test_tok-2']), {
      random: () => 0.5,
      backoff: { baseMs: 400, maxMs: 400 },
    });
    server!.refuseNextHellos = 1; // 4401 on the first hello
    const started = Date.now();
    await client.start();
    expect(Date.now() - started).toBeGreaterThanOrEqual(180);
    expect(server!.helloPayloads).toHaveLength(2);
    const closedAt = Date.now();
    server!.closeAll(1001, 'SERVER_SHUTDOWN');
    await waitFor(() => server!.helloPayloads.length === 3);
    expect(Date.now() - closedAt).toBeGreaterThanOrEqual(180);
  });

  it('4401: the token is invalidated and the next connection uses a FRESH one', async () => {
    const provider = new SequenceTokens();
    const { client } = await setup(new Set(['evpa_test_tok-2']), {}, provider);
    await client.start(); // tok-1 refused (error frame + 4401), tok-2 accepted
    expect(provider.invalidated).toEqual(['evpa_test_tok-1']);
    expect(server!.helloPayloads.map((p) => p['credential'])).toEqual(['evpa_test_tok-1', 'evpa_test_tok-2']);
    expect(client.currentState).toBe('open');
  });

  it('two consecutive 4401s are fatal: start() rejects with RealtimeError', async () => {
    const { client } = await setup(new Set([]));
    const error = await client.start().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(RealtimeError);
    expect((error as RealtimeError).code).toBe('UNAUTHENTICATED');
    expect(client.currentState).toBe('failed');
    await expect(client.closed()).rejects.toBeInstanceOf(RealtimeError);
    expect(server!.helloPayloads).toHaveLength(2);
  });

  it('a non-retryable close (4400) after open is fatal; a retryable one (4429) reconnects', async () => {
    const { client } = await setup(new Set(['evpa_test_tok-1']));
    await client.start();
    server!.closeAll(4429, 'CONNECTION_TOO_SLOW');
    await waitFor(() => server!.helloPayloads.length === 2 && client.currentState === 'open');
    server!.closeAll(4400, 'PROTOCOL_VIOLATION');
    await expect(client.closed()).rejects.toMatchObject({ closeCode: 4400 });
    expect(client.currentState).toBe('failed');
  });

  it('a missing pong triggers a reconnect', async () => {
    const { client } = await setup(new Set(['evpa_test_tok-1']), { heartbeatIntervalMs: 30, pongTimeoutMs: 60 });
    await client.start();
    await waitFor(() => server!.inbound.some((f) => f.type === 'ping'));
    server!.dropPongs = true;
    await waitFor(() => server!.helloPayloads.length >= 2, 3000);
    server!.dropPongs = false;
    expect(server!.closes.some((c) => c.code === 4000)).toBe(true);
  });

  it('rotates before the lifetime cap and resumes on the new connection', async () => {
    const { client } = await setup(new Set(['evpa_test_tok-1']), { maxConnectionLifetimeMs: 1300, reconnectBeforeLifetimeMs: 300 });
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    await waitFor(() => server!.acks.length === 1);
    await waitFor(() => server!.helloPayloads.length === 2, 4000);
    expect(server!.helloPayloads[1]!['resume']).toMatchObject({ cursors: [{ channel: CHANNEL, seq: 1 }] });
    await waitFor(() => client.currentState === 'open');
  });

  it('asks the token provider for a token on every connection (renewal before reconnect)', async () => {
    let calls = 0;
    const provider: TokenProvider = {
      async getToken() {
        calls += 1;
        return { value: 'evpa_test_tok-1', tokenType: 'Bearer', expiresAt: Date.now() + 1000, scopes: [] };
      },
      invalidate() {},
    };
    const { client } = await setup(new Set(['evpa_test_tok-1']), {}, provider);
    await client.start();
    server!.closeAll(1001);
    await waitFor(() => server!.helloPayloads.length === 2 && client.currentState === 'open');
    expect(calls).toBe(2);
  });
});

describe('graceful stop', () => {
  it('lets the in-flight handler finish, acks it, drops the queue, closes 1000', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const seen: number[] = [];
    const { client } = await setup(new Set(['evpa_test_tok-1']), {
      handler: async (event) => {
        seen.push(event.seq ?? -1);
        if (event.seq === 1) await gate;
      },
    });
    await client.start();
    server!.publish(CHANNEL, makeEvent(1));
    server!.publish(CHANNEL, makeEvent(2));
    await waitFor(() => seen.length === 1);
    const stopping = client.stop({ timeoutMs: 2000 });
    setTimeout(release, 30);
    await stopping;
    expect(seen).toEqual([1]);
    expect(server!.acks.map((a) => a.seq)).toEqual([1]);
    await waitFor(() => server!.closes.length === 1);
    expect(server!.closes[0]!.code).toBe(1000);
    expect(client.currentState).toBe('stopped');
  });
});
