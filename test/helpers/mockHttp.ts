import { createServer, type IncomingHttpHeaders, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';

/**
 * A local HTTP server for tests. Every request is recorded; the handler decides the response. Nothing in
 * the suite talks to anything but 127.0.0.1.
 */
export interface RecordedRequest {
  readonly method: string;
  readonly path: string;
  readonly query: URLSearchParams;
  readonly headers: IncomingHttpHeaders;
  readonly body: Buffer;
  readonly text: string;
  readonly json: unknown;
  readonly form: URLSearchParams;
}

export type MockHandler = (req: RecordedRequest, res: ServerResponse) => void | Promise<void>;

export interface MockHttpServer {
  readonly url: string;
  readonly requests: RecordedRequest[];
  setHandler(handler: MockHandler): void;
  close(): Promise<void>;
}

export async function startMockHttp(handler: MockHandler): Promise<MockHttpServer> {
  let current = handler;
  const requests: RecordedRequest[] = [];
  const server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const body = Buffer.concat(chunks);
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      const text = body.toString('utf8');
      let json: unknown;
      try {
        json = text.length > 0 ? JSON.parse(text) : undefined;
      } catch {
        json = undefined;
      }
      const recorded: RecordedRequest = {
        method: req.method ?? 'GET',
        path: url.pathname,
        query: url.searchParams,
        headers: req.headers,
        body,
        text,
        json,
        form: new URLSearchParams(text),
      };
      requests.push(recorded);
      Promise.resolve(current(recorded, res)).catch((error: unknown) => {
        if (!res.headersSent) {
          res.statusCode = 599;
          res.end(String(error));
        }
      });
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    requests,
    setHandler(next) {
      current = next;
    },
    close: () =>
      new Promise<void>((resolve) => {
        server.closeAllConnections?.();
        server.close(() => resolve());
      }),
  };
}

export function sendJson(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}): void {
  const payload = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(payload);
}

/** A token endpoint answer. */
export function tokenBody(token: string, expiresIn = 900, scope = 'read:messages write:messages'): Record<string, unknown> {
  return { access_token: token, token_type: 'Bearer', expires_in: expiresIn, scope };
}

export const TOKEN_PATH = '/partner/v1/oauth/token';

/** Synthetic ids only — never real people or real data. */
export const IDS = {
  creator: 'cr_test_0001',
  conversation: 'cv_test_0001',
  application: 'app_test_0001',
  agency: 'ag_test_0001',
} as const;

export function makeEvent(n: number, overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    eventId: `evt_${String(n).padStart(4, '0')}`,
    type: 'message.received',
    schemaVersion: 1,
    occurredAt: '2026-12-01T10:00:00.000Z',
    publishedAt: '2026-12-01T10:00:00.100Z',
    applicationId: IDS.application,
    agencyId: IDS.agency,
    creatorId: IDS.creator,
    conversationId: IDS.conversation,
    correlationId: null,
    cursor: `c${n}`,
    data: { messageId: `msg_${n}`, conversationId: IDS.conversation, senderRole: 'USER' },
    ...overrides,
  };
}

export async function waitFor(predicate: () => boolean, timeoutMs = 5000, stepMs = 10): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (!predicate()) {
    if (Date.now() > deadline) throw new Error('waitFor: condition not met in time');
    await new Promise((resolve) => setTimeout(resolve, stepMs));
  }
}
