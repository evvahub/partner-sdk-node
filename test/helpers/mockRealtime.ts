import { randomUUID } from 'node:crypto';
import { createServer, type IncomingHttpHeaders, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { WebSocketServer, type WebSocket } from 'ws';

/**
 * A mock realtime gateway speaking the Partner API's realtime frame protocol:
 * hello → welcome{connectionRef, protocolVersion, transport, resume}, subscribe → subscribed{granted, denied},
 * ping → pong, cumulative ack, per-channel dense seq, bounded ring for resume replay, RESUME_REJECTED with the
 * channel in the envelope, error frame + close 4401 for a refused credential, and the server's refusal of a
 * query string on the upgrade. Behaviour knobs let each test force one path.
 */

export interface Frame {
  protocolVersion: number;
  type: string;
  frameId: string;
  sentAt: string;
  channel: string | null;
  seq: number | null;
  correlationId: string | null;
  payload: Record<string, unknown>;
}

export interface Upgrade {
  readonly url: string;
  readonly headers: IncomingHttpHeaders;
}

interface Conn {
  readonly ws: WebSocket;
  connectionRef: string | null;
  readonly channels: Set<string>;
  readonly acked: Map<string, number>;
  readonly sent: Map<string, number>;
  resumeCursors: Map<string, number> | null;
  /** channels resumed by a FEED cursor (independent of the token): channel → {cursor, seq}. */
  sourcedResume: Map<string, { cursor: string; seq: number }>;
}

export interface MockRealtimeOptions {
  /** Credentials accepted in hello. */
  readonly validTokens: Set<string>;
  /** Channels answered `denied`. */
  readonly deny?: Set<string>;
  /** How many frames per channel the replay ring keeps. */
  readonly ringSize?: number;
}

export class MockRealtimeServer {
  readonly upgrades: Upgrade[] = [];
  readonly inbound: Frame[] = [];
  readonly acks: { channel: string; seq: number; connectionRef: string | null }[] = [];
  readonly helloPayloads: Record<string, unknown>[] = [];
  readonly closes: { code: number; reason: string }[] = [];
  /** Force the next resume(s) to be refused with this reason. */
  rejectResumeWith: 'unknown_token' | 'identity_mismatch' | 'revoked' | 'malformed' | null = null;
  /** Answer resumed subscribes with RESUME_REJECTED gap regardless of the ring. */
  forceGap = false;
  /** Ignore pings (to exercise the client's pong timeout). */
  dropPongs = false;
  /** Refuse the next N hellos as UNAUTHENTICATED (error frame + 4401). */
  refuseNextHellos = 0;
  /**
   * Refuse the next N hellos as the live server does when the application already holds its maximum number of
   * concurrent connections: `error` SUBSCRIPTION_LIMIT_EXCEEDED with `retryAfterSeconds`, then close 1001.
   */
  limitNextHellos: { count: number; retryAfterSeconds: number } | null = null;
  /** Close the next connection right after welcome with this code. */
  closeAfterWelcome: number | null = null;
  /** Channels an ACCEPTED resume leaves out of `welcome.resume.channels` (the record did not cover them). */
  readonly unvouch = new Set<string>();
  /** Channels denied from now on (in addition to `options.deny`) — e.g. after a revocation. */
  readonly denyFromNow = new Set<string>();
  /**
   * refuse the next N UPGRADES with this HTTP status (capacity 503) and `Retry-After` seconds, before any frame.
   * `refusedUpgrades` counts them.
   */
  refuseUpgrades: { count: number; status: number; retryAfterSec: number | null } | null = null;
  refusedUpgrades = 0;
  url = '';
  private readonly http: Server;
  private readonly wss: WebSocketServer;
  private readonly conns = new Set<Conn>();
  private readonly streams = new Map<string, { seq: number; ring: { seq: number; frame: Frame }[] }>();
  /** connectionRef → position remembered at close (cumulative ack per channel). */
  private readonly remembered = new Map<string, Map<string, number>>();
  private frameCounter = 0;

  constructor(private readonly options: MockRealtimeOptions) {
    this.http = createServer((_req, res) => {
      res.writeHead(426);
      res.end();
    });
    this.wss = new WebSocketServer({ noServer: true });
    this.http.on('upgrade', (req, socket, head) => {
      this.upgrades.push({ url: req.url ?? '', headers: req.headers });
      if (this.refuseUpgrades !== null && this.refuseUpgrades.count > 0) {
        this.refuseUpgrades.count -= 1;
        this.refusedUpgrades += 1;
        const retryAfter = this.refuseUpgrades.retryAfterSec === null ? '' : `Retry-After: ${this.refuseUpgrades.retryAfterSec}\r\n`;
        socket.write(`HTTP/1.1 ${this.refuseUpgrades.status} Service Unavailable\r\n${retryAfter}Connection: close\r\nContent-Length: 0\r\n\r\n`);
        socket.destroy();
        return;
      }
      if ((req.url ?? '').includes('?') || !(req.url ?? '').startsWith('/realtime')) {
        // The real gateway answers 400 to ANY query string, so a token never lands in an access log.
        socket.write('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
        socket.destroy();
        return;
      }
      this.wss.handleUpgrade(req, socket, head, (ws) => this.accept(ws));
    });
  }

  async listen(): Promise<this> {
    await new Promise<void>((resolve) => this.http.listen(0, '127.0.0.1', resolve));
    const { port } = this.http.address() as AddressInfo;
    this.url = `ws://127.0.0.1:${port}/realtime`;
    return this;
  }

  get openConnections(): number {
    return Array.from(this.conns).filter((conn) => conn.ws.readyState === 1).length;
  }

  /** Publish on the reliable lane (dense seq) — or the lossy lane (seq null). */
  publish(channel: string, payload: Record<string, unknown>, options: { lossy?: boolean } = {}): number | null {
    if (options.lossy) {
      const frame = this.frame('event', { channel, seq: null, payload });
      for (const conn of this.conns) if (conn.channels.has(channel)) this.send(conn, frame);
      return null;
    }
    const stream = this.streams.get(channel) ?? { seq: 0, ring: [] };
    this.streams.set(channel, stream);
    stream.seq += 1;
    const frame = this.frame('event', { channel, seq: stream.seq, payload });
    stream.ring.push({ seq: stream.seq, frame });
    while (stream.ring.length > (this.options.ringSize ?? 256)) stream.ring.shift();
    for (const conn of this.conns) {
      if (conn.channels.has(channel) && conn.ws.readyState === 1) {
        this.send(conn, frame);
        conn.sent.set(channel, stream.seq);
      }
    }
    return stream.seq;
  }

  /** Raw frame to every connection on a channel (to test duplicate/gap handling). */
  sendRaw(channel: string, seq: number | null, payload: Record<string, unknown>): void {
    const frame = this.frame('event', { channel, seq, payload });
    for (const conn of this.conns) if (conn.channels.has(channel)) this.send(conn, frame);
  }

  /**
   * the server's grant re-check dropped `channel` on every connection holding it — `error`
   * SUBSCRIPTION_REVOKED with the channel in the envelope (the connection stays open).
   */
  revoke(channel: string): void {
    for (const conn of this.conns) {
      if (!conn.channels.delete(channel)) continue;
      this.send(
        conn,
        this.frame('error', {
          channel,
          payload: { code: 'SUBSCRIPTION_REVOKED', detail: `channel '${channel}' access withdrawn` },
        })
      );
    }
  }

  closeAll(code: number, reason = ''): void {
    for (const conn of this.conns) conn.ws.close(code, reason);
  }

  async close(): Promise<void> {
    for (const conn of this.conns) conn.ws.terminate();
    await new Promise<void>((resolve) => this.wss.close(() => resolve()));
    await new Promise<void>((resolve) => {
      this.http.closeAllConnections?.();
      this.http.close(() => resolve());
    });
  }

  private frame(type: string, init: { channel?: string | null; seq?: number | null; payload?: Record<string, unknown>; frameId?: string }): Frame {
    this.frameCounter += 1;
    return {
      protocolVersion: 1,
      type,
      frameId: init.frameId ?? `srv-${this.frameCounter}`,
      sentAt: new Date().toISOString(),
      channel: init.channel ?? null,
      seq: init.seq ?? null,
      correlationId: null,
      payload: init.payload ?? {},
    };
  }

  private send(conn: Conn, frame: Frame): void {
    if (conn.ws.readyState === 1) conn.ws.send(JSON.stringify(frame));
  }

  private accept(ws: WebSocket): void {
    const conn: Conn = {
      ws,
      connectionRef: null,
      channels: new Set(),
      acked: new Map(),
      sent: new Map(),
      resumeCursors: null,
      sourcedResume: new Map(),
    };
    this.conns.add(conn);
    ws.on('message', (data, isBinary) => {
      if (isBinary) {
        ws.close(4400, 'PROTOCOL_VIOLATION');
        return;
      }
      const frame = JSON.parse(data.toString()) as Frame;
      this.inbound.push(frame);
      this.onFrame(conn, frame);
    });
    ws.on('close', (code, reason) => {
      this.closes.push({ code, reason: reason.toString() });
      if (conn.connectionRef !== null) this.remembered.set(conn.connectionRef, new Map(conn.acked));
      this.conns.delete(conn);
    });
  }

  private onFrame(conn: Conn, frame: Frame): void {
    if (conn.connectionRef === null) {
      if (frame.type !== 'hello') {
        conn.ws.close(4400, 'PROTOCOL_VIOLATION');
        return;
      }
      this.helloPayloads.push(frame.payload);
      const credential = frame.payload['credential'];
      if (this.limitNextHellos !== null && this.limitNextHellos.count > 0) {
        this.limitNextHellos.count -= 1;
        this.send(conn, this.frame('error', {
          frameId: frame.frameId,
          payload: { code: 'SUBSCRIPTION_LIMIT_EXCEEDED', detail: 'connection limit reached', retryAfterSeconds: this.limitNextHellos.retryAfterSeconds },
        }));
        conn.ws.close(1001, 'SERVER_SHUTDOWN');
        return;
      }
      if (this.refuseNextHellos > 0 || typeof credential !== 'string' || !this.options.validTokens.has(credential)) {
        if (this.refuseNextHellos > 0) this.refuseNextHellos -= 1;
        this.send(conn, this.frame('error', { frameId: frame.frameId, payload: { code: 'UNAUTHENTICATED', detail: 'credential did not authenticate' } }));
        conn.ws.close(4401, 'UNAUTHENTICATED');
        return;
      }
      conn.connectionRef = randomUUID();
      let resume: Record<string, unknown> = { attempted: false, ok: false };
      const requested = frame.payload['resume'] as { token?: string; cursors?: { channel: string; seq: number; cursor?: string }[] } | undefined;
      if (requested !== undefined) {
        // A channel resumed by a feed cursor is stashed for its subscribe WHATEVER
        // happens to the token — except a malformed resume, refused before any cursor is read.
        if (this.rejectResumeWith !== 'malformed') {
          for (const cursor of requested.cursors ?? []) {
            if (typeof cursor.cursor === 'string') conn.sourcedResume.set(cursor.channel, { cursor: cursor.cursor, seq: cursor.seq });
          }
        }
        if (this.rejectResumeWith !== null) {
          resume = { attempted: true, ok: false, reason: this.rejectResumeWith };
          this.rejectResumeWith = null;
        } else if (typeof requested.token !== 'string' || !this.remembered.has(requested.token)) {
          resume = { attempted: true, ok: false, reason: 'unknown_token' };
        } else {
          const cursors = new Map<string, number>();
          for (const cursor of requested.cursors ?? []) if (cursor.cursor === undefined) cursors.set(cursor.channel, cursor.seq);
          conn.resumeCursors = cursors;
          resume = { attempted: true, ok: true, channels: Array.from(cursors.keys()).filter((c) => !this.unvouch.has(c)) };
        }
      }
      this.send(
        conn,
        this.frame('welcome', {
          frameId: frame.frameId,
          payload: { connectionRef: conn.connectionRef, protocolVersion: 1, transport: 'websocket', resume },
        })
      );
      if (this.closeAfterWelcome !== null) {
        const code = this.closeAfterWelcome;
        this.closeAfterWelcome = null;
        setTimeout(() => conn.ws.close(code, 'test'), 5);
      }
      return;
    }
    switch (frame.type) {
      case 'ping':
        if (!this.dropPongs) this.send(conn, this.frame('pong', { frameId: frame.frameId }));
        return;
      case 'subscribe': {
        const channels = (frame.payload['channels'] as string[]) ?? [];
        const isDenied = (c: string): boolean => (this.options.deny?.has(c) ?? false) || this.denyFromNow.has(c);
        const granted = channels.filter((c) => !isDenied(c));
        const denied = channels.filter(isDenied);
        for (const channel of granted) conn.channels.add(channel);
        this.send(conn, this.frame('subscribed', { frameId: frame.frameId, payload: { granted, denied } }));
        for (const channel of granted) this.replay(conn, channel);
        return;
      }
      case 'ack':
        if (frame.channel !== null && frame.seq !== null) {
          this.acks.push({ channel: frame.channel, seq: frame.seq, connectionRef: conn.connectionRef });
          const previous = conn.acked.get(frame.channel) ?? 0;
          if (frame.seq > previous) conn.acked.set(frame.channel, frame.seq);
        }
        return;
      default:
        this.send(conn, this.frame('error', { frameId: frame.frameId, payload: { code: 'INVALID_FRAME', detail: 'unexpected' } }));
    }
  }

  private replay(conn: Conn, channel: string): void {
    const sourced = conn.sourcedResume.get(channel);
    if (sourced !== undefined) {
      // Replay from the journal after the feed cursor (here: the ring, matched on the envelope's `cursor`).
      conn.sourcedResume.delete(channel);
      const stream = this.streams.get(channel);
      const ring = stream?.ring ?? [];
      const at = ring.findIndex((entry) => entry.frame.payload['cursor'] === sourced.cursor);
      if (at < 0 || this.forceGap) {
        // The server's own RESUME_REJECTED details.
        const detail = this.forceGap
          ? 'resume gap: further behind than realtime replays; read /partner/v1/events from the cursor'
          : 'resume cursor is not a whole-feed cursor of this application: read /partner/v1/events';
        this.send(conn, this.frame('error', { channel, payload: { code: 'RESUME_REJECTED', detail: `channel '${channel}' ${detail}` } }));
        conn.sent.set(channel, stream?.seq ?? 0);
        return;
      }
      for (const entry of ring.slice(at + 1)) this.send(conn, entry.frame);
      conn.sent.set(channel, stream?.seq ?? 0);
      return;
    }
    const cursor = conn.resumeCursors?.get(channel);
    const stream = this.streams.get(channel);
    if (cursor === undefined) {
      conn.sent.set(channel, stream?.seq ?? 0);
      return;
    }
    conn.resumeCursors?.delete(channel);
    const head = stream?.seq ?? 0;
    const oldest = stream?.ring[0]?.seq ?? head + 1;
    if (this.forceGap || (cursor < head && cursor + 1 < oldest)) {
      this.send(
        conn,
        this.frame('error', {
          channel,
          payload: { code: 'RESUME_REJECTED', detail: `channel '${channel}' resume gap: refetch from the owning context` },
        })
      );
      conn.sent.set(channel, head);
      return;
    }
    for (const entry of stream?.ring ?? []) {
      if (entry.seq > cursor) this.send(conn, entry.frame);
    }
    conn.sent.set(channel, head);
  }
}
