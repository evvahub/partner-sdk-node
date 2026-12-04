import { createHmac, timingSafeEqual } from 'node:crypto';
import { WEBHOOK } from '../contract.js';
import { WebhookVerificationError } from '../errors.js';
import { parseEventEnvelope, type PartnerEvent } from '../events/envelope.js';

/**
 * Standard Webhooks verification (https://www.standardwebhooks.com).
 *
 *   signed content  = `${webhook-id}.${webhook-timestamp}.${raw body}`
 *   signature       = base64(HMAC-SHA256(key, signed content))
 *   header          = space-separated `v1,<signature>` entries (several during secret rotation)
 *   key             = base64-decoded secret after the `whsec_` prefix
 *
 * Verify against the RAW body bytes, before any JSON parsing or re-serialisation. Timestamps outside the
 * tolerance (default 5 minutes, both directions) are refused, which bounds replay of a captured request;
 * deduplicate on `webhook-id` for the rest.
 *
 * `webhook-id` IS the event's `eventId` — stable across retries and manual replays, and the same id the durable feed
 * and realtime carry. `constructWebhookEvent`
 * refuses a body whose `eventId` differs (`invalid_payload`), so the dedup key is one value whichever you read.
 * During a secret rotation EVVA signs with the active AND the retired secret (newest first): a receiver holding
 * either verifies. `WebhookHandler` (./handler.ts) adds the deduplication.
 */

export type HeaderBag =
  | Headers
  | Readonly<Record<string, string | readonly string[] | undefined>>
  | { get(name: string): string | null };

export interface VerifyWebhookOptions {
  /** One secret, or several while rotating (old and new). `whsec_…` form. */
  readonly secret: string | readonly string[];
  readonly headers: HeaderBag;
  /** The raw request body, exactly as received. */
  readonly body: string | Uint8Array;
  /** Default 300 s. */
  readonly toleranceSeconds?: number;
  /** Clock in ms (tests). */
  readonly now?: () => number;
}

export interface VerifiedWebhook {
  readonly id: string;
  readonly timestamp: number;
  /** The raw body as UTF-8 text. */
  readonly body: string;
}

function readHeader(headers: HeaderBag, name: string): string | null {
  if (typeof (headers as { get?: unknown }).get === 'function') {
    return (headers as { get(name: string): string | null }).get(name);
  }
  const record = headers as Readonly<Record<string, string | readonly string[] | undefined>>;
  const key = Object.keys(record).find((candidate) => candidate.toLowerCase() === name);
  if (key === undefined) return null;
  const value = record[key];
  if (value === undefined) return null;
  return typeof value === 'string' ? value : value.join(' ');
}

/**
 * `whsec_<base64>` → key bytes. The grammar is SHARED by every official EVVA Partner SDK and pinned by the shared
 * webhook test vectors (`test/fixtures/webhook-vectors.json`):
 * surrounding whitespace is ignored (secrets read from env files carry newlines), the `whsec_` prefix is optional, the
 * rest is PADDED standard base64 (as Python's and Go's strict decoders require), and the key is at least 16 bytes.
 */
export function decodeWebhookSecret(secret: string): Buffer {
  const trimmed = secret.trim();
  const encoded = trimmed.startsWith(WEBHOOK.secretPrefix) ? trimmed.slice(WEBHOOK.secretPrefix.length) : trimmed;
  if (encoded.length === 0 || encoded.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/u.test(encoded)) {
    throw new WebhookVerificationError('invalid_secret', 'webhook secret is not whsec_<base64>');
  }
  const key = Buffer.from(encoded, 'base64');
  if (key.length < 16) throw new WebhookVerificationError('invalid_secret', 'webhook secret is too short');
  return key;
}

/** Compute the `v1,<base64>` signature for a message (also useful to sign test fixtures). */
export function signWebhook(input: { secret: string; id: string; timestamp: number; body: string | Uint8Array }): string {
  const key = decodeWebhookSecret(input.secret);
  const body = typeof input.body === 'string' ? Buffer.from(input.body, 'utf8') : Buffer.from(input.body);
  const mac = createHmac('sha256', key)
    .update(`${input.id}.${input.timestamp}.`, 'utf8')
    .update(body)
    .digest('base64');
  return `${WEBHOOK.signatureVersion},${mac}`;
}

/** Verify a delivery. Throws `WebhookVerificationError` (with a `reason`) on any failure. */
export function verifyWebhook(options: VerifyWebhookOptions): VerifiedWebhook {
  const id = readHeader(options.headers, WEBHOOK.headers.id);
  const timestampRaw = readHeader(options.headers, WEBHOOK.headers.timestamp);
  const signatureHeader = readHeader(options.headers, WEBHOOK.headers.signature);
  if (!id || !timestampRaw || !signatureHeader) {
    throw new WebhookVerificationError('missing_headers', 'webhook-id, webhook-timestamp and webhook-signature are required');
  }
  // Shared grammar (webhook-vectors.json): surrounding whitespace ignored, then 1–12 ASCII digits — no sign, no
  // separators, no fraction, no milliseconds. The SIGNED content uses the canonical integer, not the header text.
  if (!/^[0-9]{1,12}$/u.test(timestampRaw.trim())) {
    throw new WebhookVerificationError('invalid_timestamp', 'webhook-timestamp must be integer seconds');
  }
  const timestamp = Number(timestampRaw.trim());
  const tolerance = options.toleranceSeconds ?? WEBHOOK.toleranceSeconds;
  const nowSeconds = Math.floor((options.now ?? Date.now)() / 1000);
  if (timestamp < nowSeconds - tolerance) {
    throw new WebhookVerificationError('timestamp_too_old', 'webhook timestamp is older than the tolerance');
  }
  if (timestamp > nowSeconds + tolerance) {
    throw new WebhookVerificationError('timestamp_too_new', 'webhook timestamp is too far in the future');
  }

  const secrets = typeof options.secret === 'string' ? [options.secret] : [...options.secret];
  if (secrets.length === 0) throw new WebhookVerificationError('invalid_secret', 'no webhook secret configured');
  const body = typeof options.body === 'string' ? Buffer.from(options.body, 'utf8') : Buffer.from(options.body);

  const candidates = signatureHeader
    .split(' ')
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0)
    .map((entry) => {
      const comma = entry.indexOf(',');
      return comma < 0 ? null : { version: entry.slice(0, comma), signature: entry.slice(comma + 1) };
    })
    .filter((entry): entry is { version: string; signature: string } => entry !== null && entry.version === WEBHOOK.signatureVersion);

  let matched = false;
  for (const secret of secrets) {
    const expected = Buffer.from(
      signWebhook({ secret, id, timestamp, body }).slice(WEBHOOK.signatureVersion.length + 1),
      'base64'
    );
    for (const candidate of candidates) {
      let given: Buffer;
      try {
        given = Buffer.from(candidate.signature, 'base64');
      } catch {
        continue;
      }
      // Constant-time compare; the length check first is required by timingSafeEqual and leaks nothing
      // beyond "not a SHA-256 MAC".
      if (given.length === expected.length && timingSafeEqual(given, expected)) matched = true;
    }
  }
  if (!matched) throw new WebhookVerificationError('no_matching_signature', 'no webhook signature matched');
  return { id, timestamp, body: body.toString('utf8') };
}

/** Verify, then parse the body as an event envelope v1 whose `eventId` is the `webhook-id`. */
export function constructWebhookEvent(options: VerifyWebhookOptions): PartnerEvent {
  return parseVerifiedWebhook(verifyWebhook(options));
}

/** Parse a verified delivery's body as an envelope v1; its `eventId` must equal `webhook-id` (the dedup key). */
export function parseVerifiedWebhook(verified: VerifiedWebhook): PartnerEvent {
  let parsed: unknown;
  try {
    parsed = JSON.parse(verified.body);
  } catch {
    throw new WebhookVerificationError('invalid_payload', 'webhook body is not JSON');
  }
  let event: PartnerEvent;
  try {
    event = parseEventEnvelope(parsed);
  } catch (error) {
    throw new WebhookVerificationError('invalid_payload', error instanceof Error ? error.message : 'invalid envelope');
  }
  if (event.eventId !== verified.id) {
    throw new WebhookVerificationError('invalid_payload', 'the envelope eventId differs from webhook-id');
  }
  return event;
}
