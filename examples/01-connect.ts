/**
 * Minimal connection: obtain a token (hidden by the SDK), ask who we are, list assigned creators.
 *
 *   EVVA_BASE_URL=… EVVA_CLIENT_ID=… EVVA_CLIENT_SECRET=… node examples/01-connect.ts
 */
import { clientFromEnv } from './env.js';

const evva = clientFromEnv();

const me = await evva.app.me();
console.log(`application ${me.application.id} (${me.environment}) of agency ${me.agency.id}`);
console.log('scopes:', me.scopes.join(' '));

const capabilities = await evva.app.capabilities();
console.log('operations available to this app:', capabilities.operations?.length ?? 'n/a');

// listAccounts answers every assigned creator at once (it takes no query and is not paged).
for (const creator of (await evva.accounts.list()).items) {
  console.log('assigned creator', creator.creatorId, creator.scopes.join(' '));
}
