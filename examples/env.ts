/**
 * Shared example setup. Credentials come from the ENVIRONMENT only — never put a secret or a key in a file
 * that is committed. Two ways to authenticate:
 *
 *   EVVA_BASE_URL=https://api.<domain>
 *   EVVA_CLIENT_ID=…
 *   # either a client secret …
 *   EVVA_CLIENT_SECRET=…
 *   # … or a private key (private_key_jwt; recommended for production)
 *   EVVA_PRIVATE_KEY_PATH=/run/secrets/evva-app.pem   EVVA_KEY_ID=…   EVVA_KEY_ALG=ES256|RS256
 */
import { readFileSync } from 'node:fs';
import { EvvaPartnerClient, type ClientCredentials, type Logger } from '@evvahub/partner-sdk';

export function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.length === 0) {
    console.error(`missing environment variable ${name}`);
    process.exit(2);
  }
  return value;
}

export function credentialsFromEnv(): ClientCredentials {
  const clientId = required('EVVA_CLIENT_ID');
  const keyPath = process.env['EVVA_PRIVATE_KEY_PATH'];
  if (keyPath !== undefined && keyPath.length > 0) {
    const algorithm = (process.env['EVVA_KEY_ALG'] ?? 'ES256') as 'ES256' | 'RS256';
    return {
      method: 'private_key_jwt',
      clientId,
      privateKey: readFileSync(keyPath, 'utf8'),
      keyId: required('EVVA_KEY_ID'),
      algorithm,
    };
  }
  return { method: 'client_secret_basic', clientId, clientSecret: required('EVVA_CLIENT_SECRET') };
}

/** Plain console logger; the SDK redacts everything it passes in. */
export const consoleLogger: Logger = {
  debug: () => undefined,
  info: (message, meta) => console.info(message, meta ?? ''),
  warn: (message, meta) => console.warn(message, meta ?? ''),
  error: (message, meta) => console.error(message, meta ?? ''),
};

export function clientFromEnv(): EvvaPartnerClient {
  return new EvvaPartnerClient({
    baseUrl: required('EVVA_BASE_URL'),
    credentials: credentialsFromEnv(),
    logger: consoleLogger,
  });
}
