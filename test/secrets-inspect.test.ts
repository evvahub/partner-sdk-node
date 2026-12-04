import { generateKeyPairSync } from 'node:crypto';
import { inspect } from 'node:util';
import { afterEach, describe, expect, it } from 'vitest';
import { EvvaPartnerClient, StaticTokenProvider } from '../src/index.js';
import { sendJson, startMockHttp, tokenBody, type MockHttpServer } from './helpers/mockHttp.js';

const CLIENT_ID = 'evc_test_client_0001';

let server: MockHttpServer | null = null;
afterEach(async () => {
  await server?.close();
  server = null;
});

describe('secrets never reach console.log / JSON.stringify', () => {
  it('client, token provider and static provider print without secrets, keys or tokens', async () => {
    const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
    const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }) as string;
    server = await startMockHttp((_req, res) => sendJson(res, 200, tokenBody('evpa_live_cachedtoken')));
    const secretClient = new EvvaPartnerClient({
      baseUrl: server.url,
      credentials: { method: 'client_secret_basic', clientId: CLIENT_ID, clientSecret: 'super-secret-value' },
    });
    await secretClient.tokenProvider.getToken();
    const jwtClient = new EvvaPartnerClient({
      baseUrl: server.url,
      credentials: { method: 'private_key_jwt', clientId: CLIENT_ID, privateKey: pem, keyId: 'k', algorithm: 'ES256' },
    });
    const staticProvider = new StaticTokenProvider('evpa_live_statictoken');
    const printed = [
      inspect(secretClient, { depth: 10, showHidden: true }),
      inspect(secretClient.tokenProvider, { depth: 10, showHidden: true }),
      inspect(secretClient.http, { depth: 10, showHidden: true }),
      inspect(jwtClient, { depth: 10, showHidden: true }),
      inspect(jwtClient.http, { depth: 10, showHidden: true }),
      inspect(staticProvider, { depth: 10 }),
      JSON.stringify(secretClient),
      JSON.stringify(secretClient.tokenProvider),
      JSON.stringify(jwtClient.tokenProvider),
      JSON.stringify(staticProvider),
    ].join('\n');
    expect(printed).not.toContain('super-secret-value');
    expect(printed).not.toContain('evpa_live_cachedtoken');
    expect(printed).not.toContain('evpa_live_statictoken');
    expect(printed).not.toContain('PRIVATE KEY');
    expect(printed).toContain('client_secret_basic');
  });
});
