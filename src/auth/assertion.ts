import { createPrivateKey, sign as cryptoSign, type KeyObject, type JsonWebKey } from 'node:crypto';
import { OAUTH } from '../contract.js';
import { ConfigurationError } from '../errors.js';
import { base64url, uuidv4 } from '../internal/util.js';

/**
 * `private_key_jwt` client assertions (RFC 7523 section 2.2, OIDC Core section 9), signed with node:crypto only.
 *
 * Claims: `iss = sub = client_id`, `aud = <token endpoint URL>`, `iat`, `exp` (≤ 5 min after
 * `iat`), a random one-time `jti`; header `alg`, `typ: JWT`, `kid`. The server keeps every `jti` until its
 * `exp`, so an assertion is single-use: the SDK signs a FRESH one for every token request, retries included.
 */

export type AssertionAlgorithm = 'RS256' | 'ES256';

export interface ClientAssertionInput {
  readonly clientId: string;
  /** The token endpoint URL, exactly (`aud`). */
  readonly audience: string;
  /** PEM (PKCS#8, PKCS#1, or an EC private key), a JWK object, or a KeyObject. Never logged. */
  readonly privateKey: string | KeyObject | JsonWebKey;
  readonly keyId: string;
  readonly algorithm: AssertionAlgorithm;
  /** Lifetime in seconds; 1…300. Default 60. */
  readonly ttlSeconds?: number;
  /**
   * Seconds to back-date `iat` by, to tolerate a server clock slightly behind ours. Default 0; `exp` is
   * still at most `ttlSeconds` after `iat`.
   */
  readonly clockSkewSeconds?: number;
  readonly now?: () => number;
  readonly jti?: string;
}

export interface ClientAssertionClaims {
  readonly iss: string;
  readonly sub: string;
  readonly aud: string;
  readonly iat: number;
  readonly exp: number;
  readonly jti: string;
}

export function toPrivateKeyObject(key: string | KeyObject | JsonWebKey): KeyObject {
  try {
    if (typeof key === 'string') return createPrivateKey({ key, format: 'pem' });
    if (isKeyObject(key)) {
      if (key.type !== 'private') throw new ConfigurationError('privateKey must be a PRIVATE key');
      return key;
    }
    return createPrivateKey({ key, format: 'jwk' });
  } catch (error) {
    if (error instanceof ConfigurationError) throw error;
    // The parser's message can quote key material; never surface it.
    throw new ConfigurationError('privateKey could not be parsed as a PEM, JWK or KeyObject private key');
  }
}

function isKeyObject(value: unknown): value is KeyObject {
  return typeof value === 'object' && value !== null && typeof (value as KeyObject).export === 'function' && 'type' in value;
}

/** Refuse a key that does not match the algorithm, before the server has to. */
export function assertKeyMatchesAlgorithm(key: KeyObject, algorithm: AssertionAlgorithm): void {
  if (algorithm === 'RS256') {
    if (key.asymmetricKeyType !== 'rsa') {
      throw new ConfigurationError('RS256 requires an RSA private key');
    }
    const bits = key.asymmetricKeyDetails?.modulusLength;
    if (bits !== undefined && bits < 2048) {
      throw new ConfigurationError('RS256 requires an RSA key of at least 2048 bits');
    }
    return;
  }
  if (key.asymmetricKeyType !== 'ec' || key.asymmetricKeyDetails?.namedCurve !== 'prime256v1') {
    throw new ConfigurationError('ES256 requires an EC P-256 private key');
  }
}

export function signClientAssertion(input: ClientAssertionInput): { assertion: string; claims: ClientAssertionClaims } {
  const ttl = input.ttlSeconds ?? 60;
  if (!Number.isInteger(ttl) || ttl < 1 || ttl > OAUTH.maxAssertionLifetimeSeconds) {
    throw new ConfigurationError(`assertion ttlSeconds must be an integer in 1…${OAUTH.maxAssertionLifetimeSeconds}`);
  }
  const skew = input.clockSkewSeconds ?? 0;
  if (!Number.isInteger(skew) || skew < 0 || skew > 60) {
    throw new ConfigurationError('clockSkewSeconds must be an integer in 0…60');
  }
  if (input.keyId.length === 0) throw new ConfigurationError('keyId (kid) is required for private_key_jwt');
  if (input.clientId.length === 0) throw new ConfigurationError('clientId is required');

  const key = toPrivateKeyObject(input.privateKey);
  assertKeyMatchesAlgorithm(key, input.algorithm);

  const nowSeconds = Math.floor((input.now ?? Date.now)() / 1000);
  const iat = nowSeconds - skew;
  const claims: ClientAssertionClaims = {
    iss: input.clientId,
    sub: input.clientId,
    aud: input.audience,
    iat,
    exp: iat + ttl,
    jti: input.jti ?? uuidv4(),
  };
  const header = { alg: input.algorithm, typ: 'JWT', kid: input.keyId };
  const signingInput = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(claims))}`;
  const data = Buffer.from(signingInput, 'utf8');
  const signature =
    input.algorithm === 'RS256'
      ? cryptoSign('sha256', data, key)
      : // JOSE wants the raw r||s form (RFC 7518 section 3.4), not node's default DER.
        cryptoSign('sha256', data, { key, dsaEncoding: 'ieee-p1363' });
  return { assertion: `${signingInput}.${base64url(signature)}`, claims };
}
