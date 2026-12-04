import { createPublicKey, generateKeyPairSync, verify as cryptoVerify, type KeyObject } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import {
  AuthError,
  ClientCredentialsTokenProvider,
  ConfigurationError,
  HttpClient,
  NetworkError,
  signClientAssertion,
  type Logger,
} from '../src/index.js';
import { TOKEN_PATH, sendJson, startMockHttp, tokenBody, type MockHttpServer } from './helpers/mockHttp.js';

const CLIENT_ID = 'evc_test_client_0001';
const CLIENT_SECRET = 'test-secret-not-real-0123456789';

let server: MockHttpServer | null = null;
afterEach(async () => {
  await server?.close();
  server = null;
});

function decodeSegment(segment: string): Record<string, unknown> {
  return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8')) as Record<string, unknown>;
}

function verifyJws(jws: string, publicKey: KeyObject, alg: 'RS256' | 'ES256'): boolean {
  const [h, p, s] = jws.split('.');
  const data = Buffer.from(`${h}.${p}`);
  const signature = Buffer.from(s!, 'base64url');
  return alg === 'RS256'
    ? cryptoVerify('sha256', data, publicKey, signature)
    : cryptoVerify('sha256', data, { key: publicKey, dsaEncoding: 'ieee-p1363' }, signature);
}

function recordingLogger(): { logger: Logger; lines: string[] } {
  const lines: string[] = [];
  const push = (level: string) => (message: string, meta?: Record<string, unknown>) => {
    lines.push(`${level} ${message} ${JSON.stringify(meta ?? {})}`);
  };
  return { logger: { debug: push('debug'), info: push('info'), warn: push('warn'), error: push('error') }, lines };
}

describe('token revocation (RFC 7009, revokeToken) — parity with Python TokenManager.revoke and Go Revoke', () => {
  it('posts the cached token with the same client authentication, drops it, and is a no-op without a token', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, tokenBody('evpa_test_revoke_me')));
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'client_secret_post', clientId: CLIENT_ID, clientSecret: CLIENT_SECRET },
    });
    await provider.revoke(); // nothing fetched yet: nothing sent
    expect(server.requests).toHaveLength(0);
    await provider.getToken();
    await provider.revoke();
    const req = server.requests[1]!;
    expect(`${req.method} ${req.path}`).toBe('POST /partner/v1/oauth/revoke');
    expect(req.form.get('token')).toBe('evpa_test_revoke_me');
    expect(req.form.get('token_type_hint')).toBe('access_token');
    expect(req.form.get('client_id')).toBe(CLIENT_ID);
    expect(req.form.get('client_secret')).toBe(CLIENT_SECRET);
    expect(req.form.has('grant_type')).toBe(false);
    // The cache is gone: the next call mints a new token.
    await provider.getToken();
    expect(server.requests.map((r) => r.path)).toEqual([TOKEN_PATH, '/partner/v1/oauth/revoke', TOKEN_PATH]);
  });

  it('private_key_jwt: the revocation assertion is audienced to the TOKEN endpoint (SDK-SPEC section 1)', async () => {
    const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
    server = await startMockHttp((_req, res) => sendJson(res, 200, tokenBody('evpa_test_jwt')));
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'private_key_jwt', clientId: CLIENT_ID, privateKey, keyId: 'kid-1', algorithm: 'ES256' },
    });
    await provider.getToken();
    await provider.revoke();
    const assertion = server.requests[1]!.form.get('client_assertion')!;
    expect(decodeSegment(assertion.split('.')[1]!)['aud']).toBe(provider.endpoint);
  });

  it('a refused revocation surfaces as AuthError', async () => {
    let calls = 0;
    server = await startMockHttp((_req, res) => {
      calls += 1;
      if (calls === 1) sendJson(res, 200, tokenBody('evpa_test_x'));
      else sendJson(res, 401, { error: 'invalid_client' });
    });
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'client_secret_basic', clientId: CLIENT_ID, clientSecret: CLIENT_SECRET },
    });
    await provider.getToken();
    await expect(provider.revoke()).rejects.toBeInstanceOf(AuthError);
  });
});

describe('client_credentials: client secret', () => {
  it('client_secret_basic sends RFC 6749 Basic credentials and a form body, never the secret in the body', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, tokenBody('evpa_test_tok1')));
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'client_secret_basic', clientId: CLIENT_ID, clientSecret: 'p@ss w:rd' },
      scopes: ['read:messages', 'write:messages'],
    });
    const token = await provider.getToken();
    expect(token.value).toBe('evpa_test_tok1');
    expect(token.scopes).toEqual(['read:messages', 'write:messages']);
    const req = server.requests[0]!;
    expect(req.method).toBe('POST');
    expect(req.path).toBe(TOKEN_PATH);
    expect(req.headers['content-type']).toBe('application/x-www-form-urlencoded');
    expect(req.headers['user-agent']).toMatch(/^evva-partner-sdk-ts\/\d+\.\d+\.\d+/);
    expect(req.form.get('grant_type')).toBe('client_credentials');
    expect(req.form.get('scope')).toBe('read:messages write:messages');
    expect(req.form.has('client_secret')).toBe(false);
    const basic = Buffer.from(String(req.headers.authorization).replace(/^Basic /, ''), 'base64').toString('utf8');
    // Each part form-urlencoded before base64 (RFC 6749 section 2.3.1): space → '+', '@' and ':' escaped.
    expect(basic).toBe(`${CLIENT_ID}:p%40ss+w%3Ard`);
  });

  it('client_secret_post puts the credentials in the body and sends no Authorization header', async () => {
    server = await startMockHttp((_req, res) => sendJson(res, 200, tokenBody('evpa_test_tok2')));
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'client_secret_post', clientId: CLIENT_ID, clientSecret: CLIENT_SECRET },
    });
    await provider.getToken();
    const req = server.requests[0]!;
    expect(req.headers.authorization).toBeUndefined();
    expect(req.form.get('client_id')).toBe(CLIENT_ID);
    expect(req.form.get('client_secret')).toBe(CLIENT_SECRET);
    expect(req.form.has('scope')).toBe(false);
  });
});

describe('client_credentials: private_key_jwt', () => {
  for (const alg of ['RS256', 'ES256'] as const) {
    it(`${alg}: the assertion verifies with the public key and carries the required claims`, async () => {
      const { privateKey, publicKey } =
        alg === 'RS256'
          ? generateKeyPairSync('rsa', { modulusLength: 2048 })
          : generateKeyPairSync('ec', { namedCurve: 'P-256' });
      server = await startMockHttp((_req, res) => sendJson(res, 200, tokenBody(`evpa_test_${alg}`)));
      const provider = new ClientCredentialsTokenProvider({
        baseUrl: server.url,
        credentials: {
          method: 'private_key_jwt',
          clientId: CLIENT_ID,
          privateKey: privateKey.export({ type: 'pkcs8', format: 'pem' }) as string,
          keyId: 'kid-test-1',
          algorithm: alg,
        },
      });
      await provider.getToken();
      await provider.getToken({ forceRefresh: true });
      const [first, second] = server.requests;
      for (const req of [first!, second!]) {
        expect(req.headers.authorization).toBeUndefined();
        expect(req.form.get('client_assertion_type')).toBe('urn:ietf:params:oauth:client-assertion-type:jwt-bearer');
        expect(req.form.get('client_id')).toBe(CLIENT_ID);
        expect(req.form.has('client_secret')).toBe(false);
      }
      const jws = first!.form.get('client_assertion')!;
      expect(verifyJws(jws, publicKey, alg)).toBe(true);
      const header = decodeSegment(jws.split('.')[0]!);
      const claims = decodeSegment(jws.split('.')[1]!);
      expect(header).toEqual({ alg, typ: 'JWT', kid: 'kid-test-1' });
      expect(claims.iss).toBe(CLIENT_ID);
      expect(claims.sub).toBe(CLIENT_ID);
      expect(claims.aud).toBe(`${server!.url}${TOKEN_PATH}`);
      expect(typeof claims.jti).toBe('string');
      expect((claims.exp as number) - (claims.iat as number)).toBeLessThanOrEqual(300);
      expect((claims.exp as number) > (claims.iat as number)).toBe(true);
      // One-time jti: a second token request never replays the first assertion.
      const secondClaims = decodeSegment(second!.form.get('client_assertion')!.split('.')[1]!);
      expect(secondClaims.jti).not.toBe(claims.jti);
      // A tampered payload no longer verifies.
      const [h, , s] = jws.split('.');
      const forged = `${h}.${Buffer.from(JSON.stringify({ ...claims, sub: 'someone-else' })).toString('base64url')}.${s}`;
      expect(verifyJws(forged, publicKey, alg)).toBe(false);
    });
  }

  it('refuses an assertion lifetime above five minutes, a mismatched key, and a weak RSA key', () => {
    const { privateKey: ec } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
    const { privateKey: rsa1024 } = generateKeyPairSync('rsa', { modulusLength: 1024 });
    const base = { clientId: CLIENT_ID, audience: 'https://api.example.test/partner/v1/oauth/token', keyId: 'k' };
    expect(() => signClientAssertion({ ...base, privateKey: ec, algorithm: 'ES256', ttlSeconds: 301 })).toThrow(ConfigurationError);
    expect(() => signClientAssertion({ ...base, privateKey: ec, algorithm: 'RS256' })).toThrow(/RSA/);
    expect(() => signClientAssertion({ ...base, privateKey: rsa1024, algorithm: 'RS256' })).toThrow(/2048/);
    expect(() => signClientAssertion({ ...base, privateKey: 'not a key', algorithm: 'RS256' })).toThrow(ConfigurationError);
    const publicOnly = createPublicKey(ec);
    expect(() => signClientAssertion({ ...base, privateKey: publicOnly, algorithm: 'ES256' })).toThrow(/PRIVATE/);
  });

  it('back-dates iat by clockSkewSeconds without stretching the lifetime', () => {
    const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
    const now = () => 1_800_000_000_000;
    const { claims } = signClientAssertion({
      clientId: CLIENT_ID,
      audience: 'aud',
      privateKey,
      keyId: 'k',
      algorithm: 'ES256',
      ttlSeconds: 120,
      clockSkewSeconds: 30,
      now,
    });
    expect(claims.iat).toBe(1_800_000_000 - 30);
    expect(claims.exp - claims.iat).toBe(120);
  });
});

describe('token cache, renewal and single-flight', () => {
  it('caches the token and renews it proactively inside the renewal window', async () => {
    let n = 0;
    server = await startMockHttp((_req, res) => {
      n += 1;
      sendJson(res, 200, tokenBody(`evpa_test_r${n}`, 900));
    });
    let now = 1_000_000;
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'client_secret_basic', clientId: CLIENT_ID, clientSecret: CLIENT_SECRET },
      renewBeforeSeconds: 60,
      now: () => now,
    });
    expect((await provider.getToken()).value).toBe('evpa_test_r1');
    now += 800_000; // 100 s left: outside the 60 s window
    expect((await provider.getToken()).value).toBe('evpa_test_r1');
    now += 50_000; // 50 s left: inside the window → renewed
    expect((await provider.getToken()).value).toBe('evpa_test_r2');
    expect(server.requests).toHaveLength(2);
  });

  it('keeps using a still-valid token when renewal fails transiently', async () => {
    let n = 0;
    server = await startMockHttp((_req, res) => {
      n += 1;
      if (n === 1) sendJson(res, 200, tokenBody('evpa_test_ok', 900));
      else sendJson(res, 503, { code: 'UNAVAILABLE', error: 'down' });
    });
    let now = 0;
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'client_secret_basic', clientId: CLIENT_ID, clientSecret: CLIENT_SECRET },
      maxAttempts: 1,
      now: () => now,
    });
    await provider.getToken();
    now = 870_000; // inside the window, not expired
    expect((await provider.getToken()).value).toBe('evpa_test_ok');
    now = 901_000; // expired: the failure must surface
    await expect(provider.getToken()).rejects.toMatchObject({ status: 503 });
  });

  it('concurrent callers share ONE token request', async () => {
    server = await startMockHttp(async (_req, res) => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      sendJson(res, 200, tokenBody('evpa_test_shared'));
    });
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'client_secret_basic', clientId: CLIENT_ID, clientSecret: CLIENT_SECRET },
    });
    const tokens = await Promise.all(Array.from({ length: 10 }, () => provider.getToken()));
    expect(new Set(tokens.map((t) => t.value))).toEqual(new Set(['evpa_test_shared']));
    expect(server.requests).toHaveLength(1);
  });

  it('a caller that aborts does not abort the shared token request for the others', async () => {
    server = await startMockHttp(async (_req, res) => {
      await new Promise((resolve) => setTimeout(resolve, 80));
      sendJson(res, 200, tokenBody('evpa_test_shared2'));
    });
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'client_secret_basic', clientId: CLIENT_ID, clientSecret: CLIENT_SECRET },
    });
    const controller = new AbortController();
    const aborted = provider.getToken({ signal: controller.signal });
    const other = provider.getToken();
    controller.abort();
    await expect(aborted).rejects.toBeDefined();
    expect((await other).value).toBe('evpa_test_shared2');
    expect(server.requests).toHaveLength(1);
  });

  it('401 on resources: N concurrent requests re-authenticate with exactly one token request', async () => {
    let tokenRequests = 0;
    server = await startMockHttp(async (req, res) => {
      if (req.path === TOKEN_PATH) {
        tokenRequests += 1;
        await new Promise((resolve) => setTimeout(resolve, 30));
        sendJson(res, 200, tokenBody(tokenRequests === 1 ? 'evpa_test_old' : 'evpa_test_new'));
        return;
      }
      if (req.headers.authorization === 'Bearer evpa_test_new') sendJson(res, 200, { ok: true });
      else sendJson(res, 401, { code: 'invalid_token', error: 'token expired' }, { 'www-authenticate': 'Bearer error="invalid_token"' });
    });
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'client_secret_basic', clientId: CLIENT_ID, clientSecret: CLIENT_SECRET },
    });
    const http = new HttpClient({ baseUrl: server.url, tokenProvider: provider });
    await provider.getToken(); // seed the soon-to-be-dead token
    const results = await Promise.all(
      Array.from({ length: 5 }, () => http.request<{ ok: boolean }>({ method: 'GET', path: '/partner/v1/app/me' }))
    );
    expect(results.every((r) => r.data.ok)).toBe(true);
    expect(tokenRequests).toBe(2);
  });

  it('a second 401 after re-auth surfaces as AuthError (no loop)', async () => {
    let tokenRequests = 0;
    server = await startMockHttp((req, res) => {
      if (req.path === TOKEN_PATH) {
        tokenRequests += 1;
        sendJson(res, 200, tokenBody(`evpa_test_${tokenRequests}`));
        return;
      }
      sendJson(res, 401, { code: 'invalid_token', error: 'revoked', requestId: 'req-srv-1' });
    });
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'client_secret_basic', clientId: CLIENT_ID, clientSecret: CLIENT_SECRET },
    });
    const http = new HttpClient({ baseUrl: server.url, tokenProvider: provider });
    const error = await http.request({ method: 'POST', path: '/partner/v1/x', body: {} }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AuthError);
    expect((error as AuthError).requestId).toBe('req-srv-1');
    expect(tokenRequests).toBe(2);
    expect(server.requests.filter((r) => r.path === '/partner/v1/x')).toHaveLength(2);
  });
});

describe('token endpoint failures', () => {
  it('invalid_client is an AuthError carrying the RFC 6749 code and is not retried', async () => {
    server = await startMockHttp((_req, res) =>
      sendJson(res, 401, { error: 'invalid_client', error_description: 'client authentication failed' })
    );
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'client_secret_basic', clientId: CLIENT_ID, clientSecret: CLIENT_SECRET },
    });
    const error = (await provider.getToken().catch((e: unknown) => e)) as AuthError;
    expect(error).toBeInstanceOf(AuthError);
    expect(error.code).toBe('invalid_client');
    expect(error.status).toBe(401);
    expect(server.requests).toHaveLength(1);
  });

  it('503 and network failures are retried; a fresh assertion is signed for every attempt', async () => {
    const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
    let n = 0;
    server = await startMockHttp((_req, res) => {
      n += 1;
      if (n < 3) sendJson(res, 503, { code: 'UNAVAILABLE', error: 'try later' }, { 'retry-after': '0' });
      else sendJson(res, 200, tokenBody('evpa_test_after_retry'));
    });
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'private_key_jwt', clientId: CLIENT_ID, privateKey, keyId: 'k', algorithm: 'ES256' },
      maxAttempts: 3,
    });
    expect((await provider.getToken()).value).toBe('evpa_test_after_retry');
    const jtis = server.requests.map((r) => decodeSegment(r.form.get('client_assertion')!.split('.')[1]!).jti);
    expect(new Set(jtis).size).toBe(3);
  });

  it('an unreachable endpoint is a NetworkError', async () => {
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: 'http://127.0.0.1:1',
      credentials: { method: 'client_secret_basic', clientId: CLIENT_ID, clientSecret: CLIENT_SECRET },
      maxAttempts: 1,
    });
    await expect(provider.getToken()).rejects.toBeInstanceOf(NetworkError);
  });

  it('refuses to start without the credential material each method needs', () => {
    expect(
      () => new ClientCredentialsTokenProvider({ baseUrl: 'https://x.test', credentials: { method: 'client_secret_basic', clientId: '', clientSecret: 's' } })
    ).toThrow(ConfigurationError);
    expect(
      () => new ClientCredentialsTokenProvider({ baseUrl: 'https://x.test', credentials: { method: 'client_secret_post', clientId: 'c', clientSecret: '' } })
    ).toThrow(ConfigurationError);
    expect(
      () =>
        new ClientCredentialsTokenProvider({
          baseUrl: 'https://x.test',
          credentials: { method: 'private_key_jwt', clientId: 'c', privateKey: '', keyId: 'k', algorithm: 'RS256' },
        })
    ).toThrow(ConfigurationError);
  });
});

describe('secrets never reach the logger', () => {
  it('a full secret + private_key_jwt + 401 re-auth flow logs no secret, assertion or token', async () => {
    const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }) as string;
    const seen: string[] = [];
    let n = 0;
    server = await startMockHttp((req, res) => {
      if (req.path === TOKEN_PATH) {
        seen.push(req.form.get('client_assertion') ?? '');
        n += 1;
        if (n === 2) {
          sendJson(res, 503, { code: 'UNAVAILABLE', error: 'down' });
          return;
        }
        sendJson(res, 200, tokenBody(`evpa_live_supersecret${n}`));
        return;
      }
      if (req.headers.authorization === 'Bearer evpa_live_supersecret1') sendJson(res, 401, { code: 'invalid_token', error: 'nope' });
      else sendJson(res, 200, { ok: true });
    });
    const { logger, lines } = recordingLogger();
    const provider = new ClientCredentialsTokenProvider({
      baseUrl: server.url,
      credentials: { method: 'private_key_jwt', clientId: CLIENT_ID, privateKey: pem, keyId: 'k', algorithm: 'RS256' },
      logger,
    });
    const http = new HttpClient({ baseUrl: server.url, tokenProvider: provider, logger });
    await http.request({ method: 'GET', path: '/partner/v1/app/me' });
    const all = lines.join('\n');
    expect(lines.length).toBeGreaterThan(0);
    expect(all).not.toContain('supersecret');
    expect(all).not.toContain('PRIVATE KEY');
    for (const assertion of seen.filter((a) => a.length > 0)) expect(all).not.toContain(assertion);
  });
});
