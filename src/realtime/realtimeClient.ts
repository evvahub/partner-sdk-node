import {
  CLOSE_CODES,
  DEFAULT_MAX_CHANNELS_PER_FRAME,
  DEFAULT_MAX_CONNECTION_LIFETIME_MS,
  DEFAULT_MAX_RESUME_CURSORS,
  NON_RETRYABLE_CLOSE_CODES,
  REALTIME_APPLICATION_PRINCIPAL,
  REALTIME_HELLO_FIELDS,
  REALTIME_PATH,
  SEQ_FIRST,
} from '../contract.js';
import { AuthError, ConfigurationError, RealtimeError } from '../errors.js';
import type { TokenProvider } from '../auth/tokenProvider.js';
import { parseEventEnvelope, type PartnerEvent } from '../events/envelope.js';
import { deferred, fullJitterDelay, retryAfterDelay, sleep, type BackoffPolicy, type Deferred, type RandomSource } from '../internal/util.js';
import { safeLogger, type Logger } from '../redact.js';
import {
  buildClientFrame,
  parseServerFrame,
  type ErrorPayload,
  type RealtimeFrame,
  type SubscriptionResponsePayload,
  type WelcomePayload,
} from './protocol.js';
import { defaultWebSocketFactory, WS_OPEN, type WebSocketFactory, type WebSocketLike } from './transport.js';

/** One delivered realtime event. */
export interface RealtimeEvent {
  readonly channel: string;
  /** Per-channel delivery sequence on the reliable lane; `null` on the lossy lane (never acked). */
  readonly seq: number | null;
  readonly frameId: string;
  readonly sentAt: string;
  readonly correlationId: string | null;
  readonly payload: Readonly<Record<string, unknown>>;
  /** The event envelope v1, when the payload is one (the partner application channel). */
  readonly event: PartnerEvent | null;
}

export type RealtimeHandler = (event: RealtimeEvent, context: { signal: AbortSignal; attempt: number }) => Promise<void> | void;

/**
 * Why the realtime stream cannot vouch for what was missed. In every case the integrator must catch up from
 * the durable feed (from its last checkpoint) — `EventStream` does this automatically.
 */
export interface ResyncInfo {
  /** The affected channel, or `null` for every channel (a refused resume). */
  readonly channel: string | null;
  readonly reason:
    | 'resume_rejected'
    | 'resume_unknown_token'
    | 'resume_identity_mismatch'
    | 'resume_revoked'
    | 'resume_malformed'
    | 'resume_not_attempted'
    | 'resume_unvouched'
    | 'gap'
    | 'stream_restarted'
    | 'reconnected'
    | 'subscription_revoked'
    | 'subscription_restored'
    | 'subscription_denied';
  readonly detail?: string;
}

export type RealtimeState = 'idle' | 'connecting' | 'open' | 'reconnecting' | 'stopping' | 'stopped' | 'failed';

export interface RealtimeClientOptions {
  /** `wss://api.<domain>/realtime` — no query string (the server refuses one). */
  readonly url: string;
  readonly tokenProvider: TokenProvider;
  /** Channels to hold, e.g. `[applicationChannel(applicationId)]`. */
  readonly channels: readonly string[];
  readonly handler: RealtimeHandler;
  readonly webSocketFactory?: WebSocketFactory;
  readonly onResyncNeeded?: (info: ResyncInfo) => void | Promise<void>;
  readonly onStateChange?: (state: RealtimeState) => void;
  /**
   * Channels the server denied (at subscribe, or on the one re-subscribe after `SUBSCRIPTION_REVOKED`). Each is also
   * reported to `onResyncNeeded` (`subscription_denied`); when EVERY channel is denied the client stops with
   * `RealtimeError` code `SUBSCRIPTION_DENIED` (an `EventStream` then continues on the durable feed alone).
   */
  readonly onDenied?: (channels: readonly string[]) => void;
  /** Non-fatal problems (bad frames, transient connect failures). */
  readonly onError?: (error: unknown) => void;
  /** Handler failure policy. Default `retry` with backoff (the event, and the ones behind it, wait). */
  readonly onHandlerError?: (error: unknown, event: RealtimeEvent, attempt: number) => 'retry' | 'skip' | Promise<'retry' | 'skip'>;
  /** PROPOSED hello field. `null` omits it (e.g. for a staff-session credential). */
  readonly principal?: string | null;
  /** Application-level `ping` cadence. Default 25 s (the browser client's). */
  readonly heartbeatIntervalMs?: number;
  /** Reconnect when a `pong` does not arrive within this. Default 10 s. */
  readonly pongTimeoutMs?: number;
  /** Open + hello → welcome must finish within this. Default 10 s. */
  readonly handshakeTimeoutMs?: number;
  /** Reconnect backoff. Default 500 ms · 2^n, max 30 s, full jitter (the browser client's). */
  readonly backoff?: BackoffPolicy;
  /**
   * The longest upgrade `Retry-After` honoured as given (default 300 s); a longer one is clamped to it. The client never
   * gives up on a refused upgrade: reconnection continues indefinitely until `stop()`.
   */
  readonly maxRetryAfterMs?: number;
  readonly handlerBackoff?: BackoffPolicy;
  /** The server closes every connection at this age (4440). Default 1 h. */
  readonly maxConnectionLifetimeMs?: number;
  /** Reconnect this long BEFORE the lifetime cap, so the rotation is ours and resumes cleanly. Default 60 s. */
  readonly reconnectBeforeLifetimeMs?: number;
  readonly logger?: Logger;
  readonly random?: RandomSource;
}

interface QueuedEvent {
  readonly event: RealtimeEvent;
  readonly generation: number;
}

interface Pending {
  readonly resolve: (frame: RealtimeFrame) => void;
  readonly reject: (error: unknown) => void;
}

/** What the server accepts as a feed cursor in a resume. */
const FEED_CURSOR_PATTERN = /^[A-Za-z0-9._~-]{1,512}$/u;

/** Derive `wss://host/realtime` from the API base URL. */
export function realtimeUrlFromBaseUrl(baseUrl: string): string {
  const url = new URL(baseUrl);
  url.protocol = url.protocol === 'http:' ? 'ws:' : 'wss:';
  url.pathname = REALTIME_PATH;
  url.search = '';
  url.hash = '';
  return url.toString();
}

/**
 * Server-side realtime client for the EXISTING frame protocol over WebSocket.
 *
 *   hello{credential, principal, resume?} → welcome → subscribe → subscribed → event … → ack (AFTER the
 *   handler finished) · ping/pong heartbeat · reconnect with full-jitter backoff · resume token (the previous
 *   `connectionRef`) + per-channel cursors · RESUME_REJECTED / gap / refused resume / a channel the accepted
 *   resume did not vouch for → `onResyncNeeded` (fall back to the durable feed) · a fresh token for every
 *   connection, and exactly one immediate retry with a renewed token after a 4401 · SUBSCRIPTION_REVOKED → the
 *   channel is dropped, resynced at once and re-subscribed ONCE, paced · a denied channel is reported and resynced,
 *   and when every channel is denied the client stops (`SUBSCRIPTION_DENIED`).
 *
 * The official EVVA Partner SDKs for other languages implement the same rules, with the same resync reasons.
 *
 * Delivery on this transport is at-most-once with bounded replay (≈60 s / 256 frames per channel): it is
 * the LOW-LATENCY path. Durability comes from the event feed; use `EventStream` to get both.
 */
export class RealtimeClient {
  private state: RealtimeState = 'idle';
  private generation = 0;
  private ws: WebSocketLike | null = null;
  private frameCounter = 0;
  private readonly pending = new Map<string, Pending>();
  /** The last connection's `connectionRef` — the resume token. */
  private resumeToken: string | null = null;
  /** Per-channel high-water of HANDLED reliable events; `undefined` = no baseline yet. */
  private readonly handled = new Map<string, number>();
  /**
   * Per-channel durable-feed `cursor` of the last HANDLED event (the application channel's envelope carries it). Sent in
   * the resume with the `seq`: the server replays from the event journal after it, whatever the resume token's fate —
   * so a reconnect needs no feed catch-up.
   */
  private readonly handledCursors = new Map<string, string>();
  /** The upgrade `Retry-After` of the last connection that failed before opening (a capacity 503), if the transport saw it. */
  private upgradeRetryAfterMs: number | null = null;
  /** Ends the current attempt as abnormal after a grace when its transport never reports the close (see onerror). */
  private abandonCurrent: ((graceMs: number) => void) | null = null;
  private readonly queue: QueuedEvent[] = [];
  private draining: Promise<void> | null = null;
  private currentHandler: Promise<void> | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private pongTimer: ReturnType<typeof setTimeout> | null = null;
  private lifetimeTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private authRetried = false;
  private stopping = false;
  private supervisor: Promise<void> | null = null;
  private backoffAbort: AbortController | null = null;
  private ready: Deferred<void> = deferred<void>();
  private readyEverResolved = false;
  private handlerAbort = new AbortController();
  private readonly logger: Logger;
  private readonly factory: WebSocketFactory;
  private readonly random: RandomSource;
  private fatal: unknown = null;
  /** Channels the CURRENT connection holds (granted and not dropped since). */
  private readonly held = new Set<string>();
  /** Channels denied on the current connection: not asked again until the next one (the browser client's rule). */
  private readonly denied = new Set<string>();
  /** `SUBSCRIPTION_REVOKED` drops per channel on the current connection — paces the one re-subscribe each earns. */
  private readonly revocations = new Map<string, number>();
  private readonly revokedRetryTimers = new Map<string, ReturnType<typeof setTimeout>>();
  /** `#private`: the bearer of the current connection, invisible to `console.log`. */
  #lastCredential: string | null = null;
  /** Counters for observability and tests. */
  readonly stats = { connects: 0, handled: 0, acked: 0, duplicates: 0, resyncs: 0 };

  constructor(private readonly options: RealtimeClientOptions) {
    let url: URL;
    try {
      url = new URL(options.url);
    } catch {
      throw new ConfigurationError('realtime url must be an absolute ws(s):// URL');
    }
    if (url.protocol !== 'wss:' && url.protocol !== 'ws:') throw new ConfigurationError('realtime url must be ws:// or wss://');
    if (url.search.length > 0 || url.hash.length > 0) {
      // The server refuses any query string so a credential can never land in a proxy log.
      throw new ConfigurationError('realtime url must not carry a query string or fragment');
    }
    if (options.channels.length === 0) throw new ConfigurationError('at least one channel is required');
    if (options.channels.length > DEFAULT_MAX_RESUME_CURSORS) {
      throw new ConfigurationError(`at most ${DEFAULT_MAX_RESUME_CURSORS} channels per connection`);
    }
    this.logger = safeLogger(options.logger);
    this.factory = options.webSocketFactory ?? defaultWebSocketFactory();
    this.random = options.random ?? Math.random;
  }

  get currentState(): RealtimeState {
    return this.state;
  }

  /** The resume position the next connection will present (for diagnostics). */
  get resumeState(): { token: string | null; cursors: ReadonlyMap<string, number>; feedCursors: ReadonlyMap<string, string> } {
    return { token: this.resumeToken, cursors: new Map(this.handled), feedCursors: new Map(this.handledCursors) };
  }

  /** Forget one channel's resume position (its seq baseline and its feed cursor). */
  private forgetPosition(channel: string): void {
    this.handled.delete(channel);
    this.handledCursors.delete(channel);
  }

  private forgetAllPositions(): void {
    this.handled.clear();
    this.handledCursors.clear();
  }

  /**
   * Connect and keep the connection. Resolves once the first connection is open and subscribed; rejects
   * if the client fails before that (bad credentials, non-retryable close). Later failures are retried.
   */
  start(): Promise<void> {
    if (this.supervisor === null) {
      this.stopping = false;
      this.fatal = null;
      this.ready = deferred<void>();
      this.readyEverResolved = false;
      this.handlerAbort = new AbortController();
      this.supervisor = this.supervise().finally(() => {
        this.supervisor = null;
      });
      this.supervisor.catch(() => undefined);
      // Marked handled here so a caller that never awaits `start()` cannot crash the process with an
      // unhandled rejection; a caller that awaits it still receives the error.
      this.ready.promise.catch(() => undefined);
    }
    return this.ready.promise;
  }

  /** Resolves when the client has stopped; rejects with the fatal error if it failed. */
  async closed(): Promise<void> {
    if (this.supervisor !== null) await this.supervisor;
    if (this.fatal !== null) throw this.fatal;
  }

  /**
   * Graceful stop: no reconnect; the in-flight handler gets `timeoutMs` (default 30 s) to finish and is
   * acked; queued-but-unstarted events are dropped (the server replays them on the next resume, and the
   * feed has them regardless); the socket is closed 1000.
   */
  async stop(options: { timeoutMs?: number } = {}): Promise<void> {
    if (this.supervisor === null && this.ws === null) {
      this.setState('stopped');
      return;
    }
    this.stopping = true;
    this.setState('stopping');
    this.queue.length = 0;
    this.backoffAbort?.abort();
    const deadline = setTimeout(() => this.handlerAbort.abort(new Error('realtime stop deadline')), options.timeoutMs ?? 30_000);
    deadline.unref?.();
    try {
      if (this.currentHandler !== null) await this.currentHandler.catch(() => undefined);
      if (this.draining !== null) await this.draining.catch(() => undefined);
    } finally {
      clearTimeout(deadline);
    }
    this.teardown(CLOSE_CODES.CLIENT_CLOSED, 'client stopping');
    if (this.supervisor !== null) await this.supervisor.catch(() => undefined);
    if (!this.readyEverResolved) this.ready.reject(new RealtimeError('stopped before the first connection opened', 'STOPPED'));
    this.setState('stopped');
  }

  // ── supervision ──────────────────────────────────────────────────────────────────────────────

  private async supervise(): Promise<void> {
    while (!this.stopping) {
      let closeCode: number;
      try {
        closeCode = await this.runConnection();
      } catch (error) {
        if (this.stopping) break;
        if (
          error instanceof AuthError ||
          error instanceof ConfigurationError ||
          (error instanceof RealtimeError && error.code === 'SUBSCRIPTION_DENIED')
        ) {
          this.fail(error);
          return;
        }
        this.options.onError?.(error);
        this.logger.warn('realtime connection attempt failed', { error });
        closeCode = CLOSE_CODES.ABNORMAL;
      }
      if (this.stopping) break;
      // A failure decided while the connection was live (a re-subscribe that was denied) already tore it down.
      if (this.fatal !== null) return;

      if (closeCode === CLOSE_CODES.UNAUTHENTICATED) {
        // An access token can simply have expired (15 min < connection lifetime 1 h): drop it and retry ONCE, at once,
        // with a renewed one; a second consecutive 4401 is fatal (no reconnect storm on a disabled application).
        if (this.#lastCredential !== null) this.options.tokenProvider.invalidate(this.#lastCredential);
        if (this.authRetried) {
          this.fail(new RealtimeError('realtime refused the credential twice (4401)', 'UNAUTHENTICATED', closeCode));
          return;
        }
        this.authRetried = true;
        this.setState('reconnecting');
        // Jittered too — after a mass token invalidation every client gets a 4401 at once, and an
        // un-jittered retry would bring them all back in the same instant. One base step, full jitter.
        await this.backoffSleep(fullJitterDelay(0, this.options.backoff ?? { baseMs: 500, maxMs: 30_000 }, this.random));
        continue;
      }
      if (NON_RETRYABLE_CLOSE_CODES.includes(closeCode)) {
        this.fail(new RealtimeError(`realtime closed with non-retryable code ${closeCode}`, 'NON_RETRYABLE_CLOSE', closeCode));
        return;
      }
      this.setState('reconnecting');
      // Full jitter from the FIRST reconnect on (attempt 0 waits random · base): no storm after a mass disconnect.
      // Only our own planned rotation (-1) reconnects at once — connections age individually, so rotations are spread.
      // A capacity 503 at the WebSocket UPGRADE is an ordinary retryable failure — never an auth rejection, never
      // terminal; so is a hello refused with SUBSCRIPTION_LIMIT_EXCEEDED (its `retryAfterSeconds` is the same floor).
      // Its `Retry-After` is a floor (plus one jittered base step) when
      // the transport exposes it (`wsPackageWebSocketFactory`); Node's global WebSocket hides the status, so a pre-open
      // failure simply takes the jittered backoff. The resume token and cursors are untouched: the next connection
      // presents the same resume request.
      const backoff = this.options.backoff ?? { baseMs: 500, maxMs: 30_000 };
      const hinted = this.upgradeRetryAfterMs;
      this.upgradeRetryAfterMs = null;
      const wait =
        closeCode === -1
          ? 0
          : hinted !== null
            ? retryAfterDelay(Math.min(hinted, this.options.maxRetryAfterMs ?? 300_000), backoff, this.random)
            : fullJitterDelay(this.reconnectAttempt, backoff, this.random);
      this.reconnectAttempt += 1;
      await this.backoffSleep(wait);
    }
  }

  /** Abortable, so a stop() during backoff neither waits it out nor leaves a timer holding the process. */
  private async backoffSleep(ms: number): Promise<void> {
    this.backoffAbort = new AbortController();
    try {
      await sleep(ms, this.backoffAbort.signal);
    } catch {
      // stopped during backoff
    } finally {
      this.backoffAbort = null;
    }
  }

  private fail(error: unknown): void {
    this.fatal = error;
    this.setState('failed');
    this.teardown(CLOSE_CODES.CLIENT_CLOSED, 'client failed');
    if (!this.readyEverResolved) this.ready.reject(error);
    this.options.onError?.(error);
    this.logger.error('realtime client stopped', { error });
  }

  /**
   * One connection's life. Resolves with the close code (`-1` = our own planned rotation, reconnect at once).
   */
  private async runConnection(): Promise<number> {
    this.setState(this.reconnectAttempt === 0 && this.stats.connects === 0 ? 'connecting' : 'reconnecting');
    // A fresh (or proactively renewed) token for every connection; never reused across a 4401.
    const credential = (await this.options.tokenProvider.getToken()).value;
    this.#lastCredential = credential;
    if (this.stopping) return CLOSE_CODES.CLIENT_CLOSED;

    const generation = ++this.generation;
    this.held.clear();
    this.denied.clear();
    this.revocations.clear();
    const ws = this.factory(this.options.url);
    this.ws = ws;
    this.stats.connects += 1;
    const closed = deferred<number>();
    let rotating = false;

    ws.onmessage = (message) => {
      if (generation !== this.generation) return; // a late frame from an abandoned connection
      const raw = typeof message.data === 'string' ? message.data : decodeText(message.data);
      if (raw === null) {
        this.options.onError?.(new RealtimeError('binary frame received', 'BINARY_FRAME'));
        return;
      }
      this.onFrame(raw, generation);
    };
    // ONE settle per attempt, by the close event — or, when the transport never delivers one, by the fallbacks below.
    let settled = false;
    const settle = (code: number): void => {
      if (settled) return;
      settled = true;
      if (generation === this.generation) {
        this.clearTimers();
        // Only THIS attempt's requests: a late close of an abandoned socket must not fail the next connection's.
        for (const [, pending] of this.pending) pending.reject(new RealtimeError('connection closed', 'CLOSED', code));
        this.pending.clear();
      }
      closed.resolve(rotating ? -1 : code);
    };
    // A transport that never reports the end of a failed attempt must not hang the client: after `graceMs` the attempt
    // is settled as an abnormal close (1006) and the supervisor reconnects with backoff.
    const settleAbnormallyAfter = (graceMs: number): void => {
      const timer = setTimeout(() => {
        if (settled) return;
        safeClose(ws, CLOSE_CODES.CLIENT_CLOSED, 'abandoned');
        settle(CLOSE_CODES.ABNORMAL);
      }, graceMs);
      timer.unref?.();
    };
    this.abandonCurrent = settleAbnormallyAfter;
    ws.onclose = (event) => {
      // A close needs no text reason (WebTransport and abrupt drops carry none): only the code decides.
      if (typeof event.retryAfterMs === 'number' && Number.isFinite(event.retryAfterMs) && event.retryAfterMs >= 0) {
        this.upgradeRetryAfterMs = event.retryAfterMs;
        this.logger.warn('realtime upgrade refused; retrying after Retry-After', { httpStatus: event.httpStatus, retryAfterMs: event.retryAfterMs });
      }
      settle(event.code);
    };
    ws.onerror = () => {
      // After open, the close event that follows carries the code. BEFORE open, Node 22's global WebSocket (undici,
      // e.g. v22.23.5; Node 24 and 26 send the close) reports a refused upgrade (a capacity 503) with `error` and NEVER
      // `close`, leaving readyState CONNECTING: without this the attempt would hang and the client would never
      // reconnect. A real close arriving within the grace still wins.
      if (ws.readyState !== WS_OPEN) settleAbnormallyAfter(50);
    };

    const handshakeMs = this.options.handshakeTimeoutMs ?? 10_000;
    const handshake = setTimeout(() => {
      this.logger.warn('realtime handshake timed out');
      safeClose(ws, CLOSE_CODES.CLIENT_CLOSED, 'handshake timeout');
      // Closing a socket that never opened may not produce a close event either (see onerror).
      settleAbnormallyAfter(1_000);
    }, handshakeMs);
    handshake.unref?.();

    try {
      await this.waitOpen(ws, closed.promise);
      const resuming = this.resumeToken !== null;
      const hadCursors = this.handled.size > 0;
      const presentedCursors = this.resumeCursors();
      const presented = presentedCursors.map((cursor) => cursor.channel);
      const sourced = new Set(presentedCursors.filter((cursor) => cursor.cursor !== undefined).map((cursor) => cursor.channel));
      const welcome = await this.request(ws, 'hello', this.helloPayload(credential));
      if (welcome.type === 'error') {
        // The server answers a refused hello with an error frame and then closes; map it to the close code
        // it is about to send, so the supervisor decides the same way whichever arrives first.
        const code = (welcome.payload as unknown as ErrorPayload).code;
        clearTimeout(handshake);
        safeClose(ws, CLOSE_CODES.CLIENT_CLOSED, 'hello refused');
        await closed.promise;
        if (code === 'UNAUTHENTICATED' || code === 'SESSION_REVOKED') return CLOSE_CODES.UNAUTHENTICATED;
        if (code === 'UNSUPPORTED_PROTOCOL_VERSION') return CLOSE_CODES.PROTOCOL_VERSION_UNSUPPORTED;
        if (code === 'SUBSCRIPTION_LIMIT_EXCEEDED') {
          // The application already holds its maximum number of concurrent connections. The server closes `1001`
          // (retryable) after this frame; its `retryAfterSeconds` is a FLOOR for the reconnect, exactly like a capacity
          // 503's Retry-After at the upgrade. Resume token and cursors are kept: the next hello presents the same resume.
          const seconds = (welcome.payload as unknown as ErrorPayload).retryAfterSeconds;
          if (typeof seconds === 'number' && Number.isFinite(seconds) && seconds > 0) this.upgradeRetryAfterMs = seconds * 1000;
          this.options.onError?.(new RealtimeError(`hello refused: ${code}`, code));
          this.logger.warn('realtime hello refused: the application holds its maximum number of connections; reconnecting', {
            retryAfterSeconds: seconds,
          });
          return CLOSE_CODES.SERVER_SHUTDOWN;
        }
        throw new RealtimeError(`hello refused: ${code}`, code);
      }
      if (welcome.type !== 'welcome') throw new RealtimeError(`expected welcome, got ${welcome.type}`, 'HANDSHAKE');
      const payload = welcome.payload as unknown as WelcomePayload;
      this.resumeToken = typeof payload.connectionRef === 'string' ? payload.connectionRef : null;
      await this.applyResumeOutcome(payload, resuming, hadCursors, presented, sourced);
      await this.subscribeAll(ws);
      clearTimeout(handshake);

      // Healthy: reset the reconnect and auth-retry budgets.
      this.reconnectAttempt = 0;
      this.authRetried = false;
      this.setState('open');
      this.startHeartbeat(ws, generation);
      this.lifetimeTimer = setTimeout(() => {
        rotating = true;
        this.logger.info('rotating the realtime connection before the server lifetime cap');
        safeClose(ws, CLOSE_CODES.CLIENT_CLOSED, 'rotating');
      }, Math.max(1000, (this.options.maxConnectionLifetimeMs ?? DEFAULT_MAX_CONNECTION_LIFETIME_MS) - (this.options.reconnectBeforeLifetimeMs ?? 60_000)));
      this.lifetimeTimer.unref?.();
      if (!this.readyEverResolved) {
        this.readyEverResolved = true;
        this.ready.resolve();
      }
    } catch (error) {
      clearTimeout(handshake);
      if (error instanceof RealtimeError && error.code === 'CLOSED') return closed.promise;
      safeClose(ws, CLOSE_CODES.CLIENT_CLOSED, 'handshake failed');
      const code = await closed.promise;
      if (code === CLOSE_CODES.UNAUTHENTICATED) return code;
      throw error;
    }
    return closed.promise;
  }

  private helloPayload(credential: string): Record<string, unknown> {
    const payload: Record<string, unknown> = { [REALTIME_HELLO_FIELDS.credential]: credential };
    const principal = this.options.principal === undefined ? REALTIME_APPLICATION_PRINCIPAL : this.options.principal;
    if (principal !== null) payload[REALTIME_HELLO_FIELDS.principal] = principal;
    if (this.resumeToken !== null) {
      const cursors = this.resumeCursors();
      // `supersede`: this client ignores the late close of a connection it abandoned (generation check), so
      // the server may close the old one first and remember its position in time (server RT-c).
      payload[REALTIME_HELLO_FIELDS.resume] = { token: this.resumeToken, cursors, supersede: true };
    }
    return payload;
  }

  private resumeCursors(): { channel: string; seq: number; cursor?: string }[] {
    return Array.from(this.handled.entries())
      .filter(([channel]) => this.options.channels.includes(channel))
      .slice(0, DEFAULT_MAX_RESUME_CURSORS)
      .map(([channel, seq]) => {
        const cursor = this.handledCursors.get(channel);
        return cursor === undefined ? { channel, seq } : { channel, seq, cursor };
      });
  }

  private async applyResumeOutcome(
    payload: WelcomePayload,
    resuming: boolean,
    hadCursors: boolean,
    presented: readonly string[],
    sourced: ReadonlySet<string>
  ): Promise<void> {
    if (!resuming) return;
    const resume = payload.resume;
    if (resume !== undefined && resume.attempted && resume.ok) {
      // Accepted — but `resume.channels` lists what the server's record covered. A channel we presented a cursor for
      // that is missing from it replays nothing: drop its cursor and re-read it. A server that sends no list implies
      // nothing. A channel presented WITH a feed cursor (the application channel) is never "unvouched": its continuity
      // is the journal's, judged by the cursor, and a cursor the server cannot serve answers RESUME_REJECTED for it.
      if (Array.isArray(resume.channels)) {
        const vouched = new Set(resume.channels);
        for (const channel of presented) {
          if (vouched.has(channel) || sourced.has(channel)) continue;
          this.forgetPosition(channel);
          await this.resync({ channel, reason: 'resume_unvouched' });
        }
      }
      return;
    }
    // The whole resume was refused: nothing the token covered is vouched for. Every channel WITHOUT a feed cursor starts
    // over. A channel presented with a feed cursor keeps its position (the server replays after the cursor whatever the
    // resume token's fate) — except for a `malformed` resume, which the server refuses before it reads any cursor.
    const reason: ResyncInfo['reason'] =
      resume === undefined || !resume.attempted
        ? 'resume_not_attempted'
        : resume.reason === undefined
          ? 'resume_rejected'
          : (`resume_${resume.reason}` as ResyncInfo['reason']);
    const keep = resume?.attempted === true && resume.reason !== 'malformed' ? sourced : new Set<string>();
    if (keep.size === 0) {
      this.forgetAllPositions();
      if (hadCursors || this.stats.handled > 0) await this.resync({ channel: null, reason });
      return;
    }
    for (const channel of presented) {
      if (keep.has(channel)) continue;
      this.forgetPosition(channel);
      await this.resync({ channel, reason });
    }
  }

  private async subscribeAll(ws: WebSocketLike): Promise<void> {
    const channels = [...this.options.channels];
    const denied: string[] = [];
    for (let i = 0; i < channels.length; i += DEFAULT_MAX_CHANNELS_PER_FRAME) {
      const chunk = channels.slice(i, i + DEFAULT_MAX_CHANNELS_PER_FRAME);
      const response = await this.request(ws, 'subscribe', { channels: chunk });
      if (response.type === 'error') {
        const error = response.payload as unknown as ErrorPayload;
        throw new RealtimeError(`subscribe refused: ${error.code}`, error.code);
      }
      const result = response.payload as unknown as SubscriptionResponsePayload;
      if (Array.isArray(result.granted)) for (const channel of result.granted) this.held.add(channel);
      if (Array.isArray(result.denied)) denied.push(...result.denied);
    }
    if (denied.length > 0) await this.onChannelsDenied(denied);
    if (this.everyChannelDenied()) {
      throw new RealtimeError('every realtime channel was denied; continue on the durable feed', 'SUBSCRIPTION_DENIED');
    }
  }

  /**
   * A denied channel is reported to `onDenied` and to `onResyncNeeded` (`subscription_denied`: the durable feed must
   * cover it), and is not asked again on this connection. Denial is uniform for "not allowed" and "no such channel":
   * check grants and the application id. The caller stops the client when EVERY channel is denied.
   */
  /** The stop rule: EVERY wanted channel is denied on this connection. */
  private everyChannelDenied(): boolean {
    return new Set(this.options.channels).size > 0 && [...new Set(this.options.channels)].every((channel) => this.denied.has(channel));
  }

  private async onChannelsDenied(channels: readonly string[]): Promise<void> {
    this.logger.warn('realtime channels denied', { count: channels.length });
    for (const channel of channels) {
      this.denied.add(channel);
      this.held.delete(channel);
      this.forgetPosition(channel);
    }
    try {
      this.options.onDenied?.(channels);
    } catch (error) {
      this.options.onError?.(error);
    }
    for (const channel of channels) await this.resync({ channel, reason: 'subscription_denied' });
  }

  // ── frames ───────────────────────────────────────────────────────────────────────────────────

  private nextFrameId(): string {
    this.frameCounter += 1;
    return `s-${this.frameCounter}`;
  }

  private send(ws: WebSocketLike, frame: RealtimeFrame): boolean {
    if (ws.readyState !== WS_OPEN) return false;
    try {
      ws.send(JSON.stringify(frame));
      return true;
    } catch {
      return false;
    }
  }

  private request(ws: WebSocketLike, type: 'hello' | 'subscribe', payload: Record<string, unknown>): Promise<RealtimeFrame> {
    const frameId = this.nextFrameId();
    return new Promise<RealtimeFrame>((resolve, reject) => {
      this.pending.set(frameId, { resolve, reject });
      if (!this.send(ws, buildClientFrame({ type, frameId, payload }))) {
        this.pending.delete(frameId);
        reject(new RealtimeError('connection closed', 'CLOSED'));
      }
    });
  }

  private onFrame(raw: string, generation: number): void {
    const frame = parseServerFrame(raw);
    if (frame === null) {
      this.options.onError?.(new RealtimeError('unparseable frame ignored', 'INVALID_FRAME'));
      return;
    }
    switch (frame.type) {
      case 'welcome':
      case 'subscribed':
      case 'unsubscribed': {
        const pending = this.pending.get(frame.frameId);
        if (pending !== undefined) {
          this.pending.delete(frame.frameId);
          pending.resolve(frame);
        }
        return;
      }
      case 'pong':
        if (this.pongTimer !== null) {
          clearTimeout(this.pongTimer);
          this.pongTimer = null;
        }
        return;
      case 'error':
        this.onErrorFrame(frame, generation);
        return;
      case 'event':
        this.onEventFrame(frame, generation);
        return;
      default:
        return;
    }
  }

  private onErrorFrame(frame: RealtimeFrame, generation: number): void {
    const payload = frame.payload as unknown as ErrorPayload;
    const code = typeof payload.code === 'string' ? payload.code : 'UNKNOWN';
    if (code === 'SUBSCRIPTION_REVOKED') {
      this.onSubscriptionRevoked(frame, payload, generation);
      return;
    }
    if (code === 'RESUME_REJECTED') {
      // Channel in the envelope (newer servers) or only in the detail (older ones).
      const channel = frame.channel ?? this.options.channels.find((c) => payload.detail?.includes(`'${c}'`)) ?? null;
      if (channel !== null) this.forgetPosition(channel);
      else this.forgetAllPositions();
      void this.resync({ channel, reason: payload.detail?.includes(' gap') ? 'gap' : 'resume_rejected', detail: payload.detail });
      return;
    }
    const pending = this.pending.get(frame.frameId);
    if (pending !== undefined) {
      this.pending.delete(frame.frameId);
      pending.resolve(frame);
      return;
    }
    if (code === 'ACK_INVALID' || code === 'INVALID_FRAME') {
      this.logger.warn('realtime server refused a frame', { code, detail: payload.detail });
    }
    this.options.onError?.(new RealtimeError(`realtime error frame: ${code}`, code));
  }

  /**
   * The server DROPPED a channel this connection held: the grant behind it was re-checked and no longer stands (or
   * could not be verified — fail closed). The connection is untouched. In order:
   *   1. the channel is no longer held, and its cursor is dropped (the server's position for it is gone);
   *   2. `onResyncNeeded` (`subscription_revoked`) AT ONCE — access may be gone for good, and the durable feed (which
   *      re-checks grants at read time) is what says so;
   *   3. ONE re-subscribe, paced by this channel's drops on this connection (1 s, 2 s, 4 s … 30 s): granted → held again
   *      and `subscription_restored` (the gap is re-read); denied → `onChannelsDenied` (and the client stops when
   *      every channel is denied). Never a loop: no drop, no retry.
   * A channel this client does not hold (or no longer wants) is not ours to act on.
   */
  private onSubscriptionRevoked(frame: RealtimeFrame, payload: ErrorPayload, generation: number): void {
    const detailChannel = /channel '([^']+)'/u.exec(typeof payload.detail === 'string' ? payload.detail : '')?.[1];
    const channel = frame.channel ?? detailChannel ?? null;
    if (channel === null || !this.options.channels.includes(channel)) return;
    this.held.delete(channel);
    this.forgetPosition(channel);
    const drops = (this.revocations.get(channel) ?? 0) + 1;
    this.revocations.set(channel, drops);
    this.logger.warn('realtime channel revoked by the server; resync from the durable feed', { drops });
    void this.resync({ channel, reason: 'subscription_revoked', ...(payload.detail === undefined ? {} : { detail: payload.detail }) });

    const previous = this.revokedRetryTimers.get(channel);
    if (previous !== undefined) clearTimeout(previous);
    const delay = Math.min(30_000, 1_000 * 2 ** Math.min(drops - 1, 5));
    const timer = setTimeout(() => {
      this.revokedRetryTimers.delete(channel);
      void this.resubscribeRevoked(channel, generation);
    }, delay);
    timer.unref?.();
    this.revokedRetryTimers.set(channel, timer);
  }

  private async resubscribeRevoked(channel: string, generation: number): Promise<void> {
    const ws = this.ws;
    if (this.stopping || generation !== this.generation || ws === null || this.held.has(channel) || this.denied.has(channel)) return;
    let response: RealtimeFrame;
    try {
      response = await this.request(ws, 'subscribe', { channels: [channel] });
    } catch {
      return; // the connection closed meanwhile; the next connection subscribes afresh
    }
    if (generation !== this.generation || this.stopping) return;
    if (response.type !== 'subscribed') return;
    const result = response.payload as unknown as SubscriptionResponsePayload;
    if (Array.isArray(result.granted) && result.granted.includes(channel)) {
      this.held.add(channel);
      await this.resync({ channel, reason: 'subscription_restored' });
      return;
    }
    await this.onChannelsDenied([channel]);
    if (this.everyChannelDenied() && generation === this.generation && !this.stopping) {
      this.fail(new RealtimeError('every realtime channel was denied; continue on the durable feed', 'SUBSCRIPTION_DENIED'));
    }
  }

  private onEventFrame(frame: RealtimeFrame, generation: number): void {
    if (frame.channel === null) return;
    let envelope: PartnerEvent | null = null;
    // The application channel's `event.payload` IS the envelope v1; anything else (a content-free invalidation signal)
    // is still delivered, with `event: null`.
    try {
      envelope = parseEventEnvelope(frame.payload);
    } catch {
      envelope = null; // not an envelope (e.g. a content-free invalidation signal); still delivered
    }
    this.queue.push({
      generation,
      event: {
        channel: frame.channel,
        seq: frame.seq,
        frameId: frame.frameId,
        sentAt: frame.sentAt,
        correlationId: frame.correlationId,
        payload: frame.payload,
        event: envelope,
      },
    });
    this.drain();
  }

  // ── handler queue: one at a time, ack AFTER the handler ─────────────────────────────────────

  private drain(): void {
    if (this.draining !== null) return;
    this.draining = (async () => {
      while (this.queue.length > 0 && !this.stopping) {
        const item = this.queue.shift()!;
        const run = this.handleOne(item);
        this.currentHandler = run;
        try {
          await run;
        } catch (error) {
          // Only an integrator callback (onHandlerError) can throw here; report it, keep the queue moving.
          this.options.onError?.(error);
        } finally {
          this.currentHandler = null;
        }
      }
    })().finally(() => {
      this.draining = null;
      if (this.queue.length > 0 && !this.stopping) this.drain();
    });
  }

  private async handleOne(item: QueuedEvent): Promise<void> {
    const { event } = item;
    if (event.seq !== null) {
      const last = this.handled.get(event.channel);
      if (last !== undefined) {
        if (event.seq <= last) {
          if (event.seq === SEQ_FIRST && last > SEQ_FIRST) {
            // The channel's stream started over (server sequencer lost its counter).
            this.forgetPosition(event.channel);
            await this.resync({ channel: event.channel, reason: 'stream_restarted' });
          } else {
            this.stats.duplicates += 1;
            return;
          }
        } else if (event.seq > last + 1) {
          await this.resync({ channel: event.channel, reason: 'gap', detail: `expected ${last + 1}, got ${event.seq}` });
        }
      }
    }

    for (let attempt = 1; ; attempt += 1) {
      try {
        await this.options.handler(event, { signal: this.handlerAbort.signal, attempt });
        break;
      } catch (error) {
        const decision = (await this.options.onHandlerError?.(error, event, attempt)) ?? 'retry';
        if (decision === 'skip') {
          this.logger.warn('realtime handler failed; event skipped by policy', { channel: event.channel, seq: event.seq, error });
          break;
        }
        if (this.stopping) return; // not handled, not acked: the next resume or the feed re-delivers it
        this.logger.warn('realtime handler failed; retrying', { channel: event.channel, seq: event.seq, attempt, error });
        try {
          await sleep(fullJitterDelay(attempt - 1, this.options.handlerBackoff ?? { baseMs: 500, maxMs: 30_000 }, this.random), this.handlerAbort.signal);
        } catch {
          return;
        }
      }
    }

    this.stats.handled += 1;
    if (event.seq === null) return; // the lossy lane is never acked
    const last = this.handled.get(event.channel);
    if (last === undefined || event.seq > last) {
      this.handled.set(event.channel, event.seq);
      // The feed cursor travels with the seq it belongs to; a non-envelope event leaves the channel without one.
      const cursor = event.event?.cursor;
      if (typeof cursor === 'string' && FEED_CURSOR_PATTERN.test(cursor)) this.handledCursors.set(event.channel, cursor);
      else this.handledCursors.delete(event.channel);
    }
    // Ack only on the connection that delivered it: the next cumulative ack covers it otherwise.
    if (item.generation === this.generation && this.ws !== null) {
      const sent = this.send(
        this.ws,
        buildClientFrame({ type: 'ack', frameId: this.nextFrameId(), channel: event.channel, seq: event.seq })
      );
      if (sent) this.stats.acked += 1;
    }
  }

  private async resync(info: ResyncInfo): Promise<void> {
    this.stats.resyncs += 1;
    this.logger.info('realtime cannot vouch for missed events; resync from the durable feed', {
      channel: info.channel,
      reason: info.reason,
    });
    try {
      await this.options.onResyncNeeded?.(info);
    } catch (error) {
      this.options.onError?.(error);
    }
  }

  // ── heartbeat & teardown ────────────────────────────────────────────────────────────────────

  private startHeartbeat(ws: WebSocketLike, generation: number): void {
    const every = this.options.heartbeatIntervalMs ?? 25_000;
    this.heartbeatTimer = setInterval(() => {
      if (generation !== this.generation || this.pongTimer !== null) return;
      if (!this.send(ws, buildClientFrame({ type: 'ping', frameId: this.nextFrameId() }))) return;
      this.pongTimer = setTimeout(() => {
        this.pongTimer = null;
        this.logger.warn('realtime pong overdue; reconnecting');
        safeClose(ws, 4000, 'heartbeat timeout');
      }, this.options.pongTimeoutMs ?? 10_000);
      this.pongTimer.unref?.();
    }, every);
    this.heartbeatTimer.unref?.();
  }

  private clearTimers(): void {
    for (const timer of this.revokedRetryTimers.values()) clearTimeout(timer);
    this.revokedRetryTimers.clear();
    if (this.heartbeatTimer !== null) clearInterval(this.heartbeatTimer);
    if (this.pongTimer !== null) clearTimeout(this.pongTimer);
    if (this.lifetimeTimer !== null) clearTimeout(this.lifetimeTimer);
    this.heartbeatTimer = null;
    this.pongTimer = null;
    this.lifetimeTimer = null;
  }

  private teardown(code: number, reason: string): void {
    this.clearTimers();
    const ws = this.ws;
    if (ws === null) return;
    const neverOpened = ws.readyState !== WS_OPEN && ws.readyState !== 2 /* CLOSING */ && ws.readyState !== 3 /* CLOSED */;
    safeClose(ws, code, reason);
    // A socket closed before it opened may never report the close (Node 22): do not let stop() wait for it.
    if (neverOpened) this.abandonCurrent?.(100);
  }

  private waitOpen(ws: WebSocketLike, closed: Promise<number>): Promise<void> {
    if (ws.readyState === WS_OPEN) return Promise.resolve();
    return new Promise<void>((resolve, reject) => {
      ws.onopen = () => resolve();
      closed.then((code) => reject(new RealtimeError(`connection closed during open (${code})`, 'CLOSED', code)));
    });
  }

  private setState(state: RealtimeState): void {
    if (this.state === state) return;
    this.state = state;
    try {
      this.options.onStateChange?.(state);
    } catch {
      // observers never break the client
    }
  }
}

function safeClose(ws: WebSocketLike, code: number, reason: string): void {
  try {
    ws.close(code, reason);
  } catch {
    // already closing/closed
  }
}

function decodeText(data: unknown): string | null {
  // `ws` delivers text frames as strings via onmessage; anything else is a binary frame, which the
  // protocol forbids (the server closes 4400 on binary). Refuse rather than guess an encoding.
  return typeof data === 'string' ? data : null;
}
