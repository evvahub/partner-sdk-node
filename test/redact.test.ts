import { describe, expect, it } from 'vitest';
import { REDACTED, redactHeaders, redactString, redactUrl, redactValue } from '../src/index.js';

describe('redaction', () => {
  it('masks secret-bearing keys and token-shaped values, deeply, without mutating', () => {
    const input = {
      clientSecret: 'abc',
      nested: { access_token: 'x', ok: 'visible', list: ['evpa_live_123', 'fine'] },
      Authorization: 'Bearer abc',
      privateKey: '-----BEGIN PRIVATE KEY-----\nMII\n-----END PRIVATE KEY-----',
      webhookSecret: 'whsec_abc',
      count: 3,
    };
    const out = redactValue(input) as Record<string, unknown>;
    expect(out).toEqual({
      clientSecret: REDACTED,
      nested: { access_token: REDACTED, ok: 'visible', list: [REDACTED, 'fine'] },
      Authorization: REDACTED,
      privateKey: REDACTED,
      webhookSecret: REDACTED,
      count: 3,
    });
    expect(input.clientSecret).toBe('abc');
  });

  it('scrubs token shapes from free text, signed URLs and headers', () => {
    expect(redactString('call with Bearer evpa_test_abc.def and whsec_Zm9v')).toBe(
      `call with Bearer ${REDACTED} and whsec_${REDACTED}`
    );
    expect(redactString('jwt eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJ4In0.c2ln end')).toBe(`jwt ${REDACTED} end`);
    expect(redactUrl('https://bucket.example.test/obj?X-Amz-Signature=abc')).toBe(`https://bucket.example.test/obj?${REDACTED}`);
    expect(redactHeaders({ Authorization: 'Bearer x', 'X-Request-Id': 'r1', 'webhook-signature': 'v1,abc' })).toEqual({
      Authorization: REDACTED,
      'X-Request-Id': 'r1',
      'webhook-signature': REDACTED,
    });
  });

  it('bounds depth so a cyclic structure cannot hang a log call', () => {
    const cyclic: Record<string, unknown> = { a: 1 };
    cyclic['self'] = cyclic;
    expect(() => redactValue(cyclic)).not.toThrow();
  });
});
