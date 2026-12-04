/**
 * Secret redaction and the logger contract.
 *
 * The SDK never logs a client secret, a private key, a client assertion, an access token or a webhook
 * secret. Everything it hands to a logger goes through `redactValue` first, and the same helper is
 * exported so an integrator can apply the platform's rule to their own logs.
 */

export const REDACTED = '[REDACTED]';

/** Keys whose VALUES are never logged, matched case-insensitively as substrings. */
const SENSITIVE_KEY_PATTERN =
  /(secret|token|password|passwd|authorization|cookie|assertion|credential|private|signature|api[-_]?key|whsec)/i;

/** Values that are secrets whatever key they sit under. */
const SENSITIVE_VALUE_PATTERNS: readonly RegExp[] = [
  /^evpa_(live|test)_/u,
  /^whsec_/u,
  /^Bearer\s+/iu,
  /^Basic\s+/iu,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/u,
  // A compact JWS (an assertion): three base64url segments, the first of which decodes to a JOSE header.
  /^eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/u,
];

export function isSensitiveKey(key: string): boolean {
  return SENSITIVE_KEY_PATTERN.test(key);
}

export function isSensitiveString(value: string): boolean {
  return SENSITIVE_VALUE_PATTERNS.some((pattern) => pattern.test(value));
}

/**
 * Redact a value for logging. Objects and arrays are copied, never mutated; depth is bounded so a
 * cyclic or hostile structure cannot hang a log call.
 */
export function redactValue(value: unknown, depth = 0): unknown {
  if (depth > 8) return '[…]';
  if (typeof value === 'string') return isSensitiveString(value) ? REDACTED : value;
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Error) {
    return { name: value.name, message: redactString(value.message) };
  }
  if (Array.isArray(value)) return value.map((item) => redactValue(item, depth + 1));
  if (value instanceof URL) return redactUrl(value);
  const out: Record<string, unknown> = {};
  for (const [key, inner] of Object.entries(value as Record<string, unknown>)) {
    out[key] = isSensitiveKey(key) ? REDACTED : redactValue(inner, depth + 1);
  }
  return out;
}

/** Redact token-shaped substrings inside free text (an error message that echoed a header, say). */
export function redactString(text: string): string {
  // Scheme-prefixed credentials first, so "Bearer evpa_live_…" collapses to one marker, not two.
  return text
    .replace(/(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/giu, `$1 ${REDACTED}`)
    .replace(/evpa_(live|test)_[A-Za-z0-9._~+/=-]+/gu, `evpa_$1_${REDACTED}`)
    .replace(/whsec_[A-Za-z0-9+/=]+/gu, `whsec_${REDACTED}`)
    .replace(/eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/gu, REDACTED);
}

/** A URL without its query string — presigned upload and fetch-grant URLs carry signatures there. */
export function redactUrl(url: URL | string): string {
  try {
    const parsed = typeof url === 'string' ? new URL(url) : url;
    return `${parsed.origin}${parsed.pathname}${parsed.search.length > 0 ? `?${REDACTED}` : ''}`;
  } catch {
    return REDACTED;
  }
}

/** Header map with credential-bearing headers masked. */
export function redactHeaders(headers: Headers | Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  const entries = headers instanceof Headers ? Array.from(headers.entries()) : Object.entries(headers);
  for (const [key, value] of entries) {
    out[key] = isSensitiveKey(key) || isSensitiveString(value) ? REDACTED : value;
  }
  return out;
}

/** The logger the SDK calls. Every `meta` it passes has already been through `redactValue`. */
export interface Logger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
}

export const silentLogger: Logger = {
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
};

/** Wrap a user logger so every call is redacted, and a throwing logger never breaks the SDK. */
export function safeLogger(logger: Logger | undefined): Logger {
  if (logger === undefined) return silentLogger;
  const call =
    (level: keyof Logger) =>
    (message: string, meta?: Record<string, unknown>): void => {
      try {
        logger[level](redactString(message), meta === undefined ? undefined : (redactValue(meta) as Record<string, unknown>));
      } catch {
        // A logger is an observer; its failure must never become the SDK's.
      }
    };
  return { debug: call('debug'), info: call('info'), warn: call('warn'), error: call('error') };
}
