#!/usr/bin/env node
/**
 * SDK smoke test against a running API — meant for a CLEAN project with only `@evvahub/partner-sdk` installed:
 *
 *   mkdir smoke && cd smoke && npm init -y && npm install /path/to/evvahub-partner-sdk-0.1.0.tgz
 *   cp /path/to/scripts/smoke.mjs . && EVVA_BASE_URL=… EVVA_CLIENT_ID=… EVVA_CLIENT_SECRET=… node smoke.mjs
 *
 * Read-only by default: token → app.me → capabilities → accounts → events → realtime connect/subscribe.
 * Sending a message is opt-in (EVVA_SMOKE_SEND=1 + EVVA_SMOKE_CREATOR_ID + EVVA_SMOKE_CONVERSATION_ID) and is
 * refused unless the application reports environment SANDBOX.
 *
 * `--offline` checks only that the package loads and a client can be constructed (no network).
 * Exit code 0 when every executed step passed, 1 otherwise. Credentials come from the environment only and
 * are never printed.
 */
import { readFileSync } from 'node:fs';
import {
  EvvaPartnerClient,
  EvvaApiError,
  SDK_USER_AGENT,
  applicationChannel,
  contract,
} from '@evvahub/partner-sdk';

const offline = process.argv.includes('--offline');
const results = [];

function credentialsFromEnv() {
  const clientId = process.env.EVVA_CLIENT_ID ?? '';
  if (process.env.EVVA_PRIVATE_KEY_PATH) {
    return {
      method: 'private_key_jwt',
      clientId,
      privateKey: readFileSync(process.env.EVVA_PRIVATE_KEY_PATH, 'utf8'),
      keyId: process.env.EVVA_KEY_ID ?? '',
      algorithm: process.env.EVVA_KEY_ALG ?? 'ES256',
    };
  }
  return { method: 'client_secret_basic', clientId, clientSecret: process.env.EVVA_CLIENT_SECRET ?? '' };
}

async function step(name, fn) {
  const started = Date.now();
  try {
    const detail = await fn();
    results.push({ name, ok: true });
    console.log(`PASS ${name} (${Date.now() - started} ms)${detail ? ` — ${detail}` : ''}`);
  } catch (error) {
    results.push({ name, ok: false });
    const extra = error instanceof EvvaApiError ? ` [${error.status} ${error.code} requestId=${error.requestId ?? '-'}]` : '';
    console.log(`FAIL ${name}${extra}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

if (offline) {
  await step('package loads and a client can be constructed', async () => {
    const client = new EvvaPartnerClient({
      baseUrl: 'https://api.example.invalid',
      credentials: { method: 'client_secret_basic', clientId: 'offline-check', clientSecret: 'offline-check' },
    });
    if (client.realtimeUrl !== 'wss://api.example.invalid/realtime') throw new Error(`unexpected realtime url ${client.realtimeUrl}`);
    if (!contract.OPERATIONS.messageSend) throw new Error('contract module missing');
    return SDK_USER_AGENT;
  });
} else {
  for (const name of ['EVVA_BASE_URL', 'EVVA_CLIENT_ID']) {
    if (!process.env[name]) {
      console.error(`missing ${name}; see the header of this script`);
      process.exit(2);
    }
  }
  const evva = new EvvaPartnerClient({ baseUrl: process.env.EVVA_BASE_URL, credentials: credentialsFromEnv() });
  let me = null;

  await step('token (client_credentials)', async () => {
    const token = await evva.tokenProvider.getToken();
    return `expires in ${Math.round((token.expiresAt - Date.now()) / 1000)} s, scopes: ${token.scopes.join(' ') || '(default)'}`;
  });
  await step('GET /app/me', async () => {
    me = await evva.app.me();
    return `${me.application?.id} ${me.environment}`;
  });
  await step('GET /app/capabilities', async () => {
    const caps = await evva.app.capabilities();
    return `${caps.operations?.length ?? 0} operations`;
  });
  await step('GET /accounts', async () => {
    const page = await evva.accounts.list();
    return `${page.items.length} assigned creator(s)`;
  });
  await step('GET /events', async () => {
    const page = await evva.events.list({ limit: 1 });
    return `${page.items.length} event(s), hasMore=${page.hasMore}`;
  });
  await step('realtime connect + subscribe', async () => {
    if (me === null) throw new Error('needs /app/me');
    const denied = [];
    const realtime = evva.realtime({
      channels: [applicationChannel(me.application.id)],
      handler: () => undefined,
      handshakeTimeoutMs: 10_000,
      onDenied: (channels) => denied.push(...channels),
    });
    await Promise.race([
      realtime.start(),
      new Promise((_resolve, reject) => setTimeout(() => reject(new Error('realtime did not open within 15 s')), 15_000)),
    ]);
    await realtime.stop({ timeoutMs: 1000 });
    if (denied.length > 0) throw new Error(`channel denied: ${denied.join(',')}`);
    return 'open and subscribed';
  });
  if (process.env.EVVA_SMOKE_SEND === '1') {
    await step('send text (sandbox only)', async () => {
      if (me === null || me.environment !== 'SANDBOX') throw new Error('refusing to send outside SANDBOX');
      const creatorId = process.env.EVVA_SMOKE_CREATOR_ID;
      const conversationId = process.env.EVVA_SMOKE_CONVERSATION_ID;
      if (!creatorId || !conversationId) throw new Error('set EVVA_SMOKE_CREATOR_ID and EVVA_SMOKE_CONVERSATION_ID');
      const result = await evva.messages.sendText(creatorId, conversationId, 'EVVA SDK smoke test (sandbox)');
      return `${result.created ? 'created' : 'replayed'} ${result.message.id}`;
    });
  }
  await evva.close({ timeoutMs: 1000 });
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} steps passed`);
process.exit(failed === 0 ? 0 : 1);
