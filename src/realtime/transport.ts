import { ConfigurationError } from '../errors.js';
import { parseRetryAfter } from '../internal/util.js';

/**
 * The slice of the WHATWG WebSocket API the client uses. Node's global `WebSocket` (Node 22+, undici) and
 * the `ws` package both satisfy it, so either can be injected.
 *
 * What the handshake must NOT carry (enforced server-side, pinned by this SDK's tests):
 *   · a query string — the server answers 400 to any `?`, so a token never reaches a proxy log;
 *   · an `Origin` — a declared origin outside the platform's web origins is refused 403; a server client
 *     declares none;
 *   · a cookie — the credential travels in the `hello` frame only.
 * Node's global WebSocket sends none of the three. If you inject a `ws` instance, do not pass `origin` or
 * `headers: { Cookie }` options.
 */
export interface WebSocketLike {
  readonly readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  onopen: ((event: unknown) => void) | null;
  onmessage: ((event: { data: unknown }) => void) | null;
  /**
   * `reason` may be empty — a close needs no text reason (an abrupt drop, a WebTransport session error): only `code`
   * decides. `httpStatus` / `retryAfterMs`: set by a transport that saw the HTTP answer of a REFUSED upgrade (a capacity
   * 503 with `Retry-After`) — `wsPackageWebSocketFactory` does; Node's global WebSocket cannot (it hides the status).
   */
  onclose: ((event: { code: number; reason: string; httpStatus?: number; retryAfterMs?: number | null }) => void) | null;
  onerror: ((event: unknown) => void) | null;
}

export type WebSocketFactory = (url: string) => WebSocketLike;

export const WS_OPEN = 1;

/** Node's global WebSocket, or a clear error telling the integrator how to inject one (Node 20). */
export function defaultWebSocketFactory(): WebSocketFactory {
  const Ctor = (globalThis as { WebSocket?: new (url: string) => WebSocketLike }).WebSocket;
  if (typeof Ctor !== 'function') {
    return () => {
      throw new ConfigurationError(
        'no global WebSocket (Node < 22): pass webSocketFactory, e.g. (url) => new (require("ws"))(url)'
      );
    };
  }
  return (url) => new Ctor(url);
}

/** The slice of the `ws` package's client the adapter below uses (structural; `ws` stays a dev dependency of the SDK). */
export interface WsPackageSocket {
  readonly readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  terminate(): void;
  // One loose signature so `ws`'s overloaded `on` is assignable without a cast.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  on(event: string, listener: (...args: any[]) => void): unknown;
}

/**
 * A factory over the [`ws`](https://www.npmjs.com/package/ws) package that ALSO reports a refused upgrade's HTTP status
 * and `Retry-After` (a capacity `503` at the upgrade is retried after its `Retry-After`, plus jitter, and never treated
 * as an auth rejection). Pass the package's `WebSocket` class:
 *
 *   import WebSocket from 'ws';
 *   new EvvaPartnerClient({ …, webSocketFactory: wsPackageWebSocketFactory(WebSocket) });
 *
 * Node's built-in WebSocket works too, but cannot see the status: a refused upgrade is then an ordinary `1006` close and
 * the client takes its jittered backoff. No `Origin`, no cookie and no query string are sent either way.
 */
export function wsPackageWebSocketFactory(
  WebSocketImpl: new (url: string) => WsPackageSocket,
  options: { readonly now?: () => number } = {}
): WebSocketFactory {
  return (url) => {
    const socket = new WebSocketImpl(url);
    let refused: { httpStatus: number; retryAfterMs: number | null } | null = null;
    const like: WebSocketLike = {
      get readyState() {
        return socket.readyState;
      },
      send: (data) => socket.send(data),
      close: (code, reason) => socket.close(code, reason),
      onopen: null,
      onmessage: null,
      onclose: null,
      onerror: null,
    };
    socket.on('open', () => like.onopen?.({}));
    socket.on('message', (data: unknown, isBinary: boolean) => {
      // Text frames only (the protocol forbids binary): hand the client a string, or the raw data for it to refuse.
      like.onmessage?.({ data: isBinary ? data : String(data) });
    });
    socket.on('error', (error: unknown) => like.onerror?.(error));
    socket.on('close', (code: number, reason: unknown) => {
      like.onclose?.({
        code,
        reason: reason === undefined || reason === null ? '' : String(reason),
        ...(refused === null ? {} : { httpStatus: refused.httpStatus, retryAfterMs: refused.retryAfterMs }),
      });
    });
    socket.on('unexpected-response', (_request: unknown, response: { statusCode?: number; headers: Record<string, string | string[] | undefined>; resume?: () => void }) => {
      const header = response.headers['retry-after'];
      refused = {
        httpStatus: response.statusCode ?? 0,
        retryAfterMs: parseRetryAfter(Array.isArray(header) ? header[0] : header, (options.now ?? Date.now)()),
      };
      response.resume?.();
      // Aborts the handshake: `ws` then emits 'error' and 'close' (1006), which carries `refused` above.
      socket.terminate();
    });
    return like;
  };
}
