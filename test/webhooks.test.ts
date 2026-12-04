import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  InMemoryDedupStore,
  WEBHOOK_RESPONSE_STATUS,
  WebhookHandler,
  WebhookVerificationError,
  constructWebhookEvent,
  type DedupStore,
  type PartnerEvent,
  decodeWebhookSecret,
  signWebhook,
  verifyWebhook,
} from '../src/index.js';
import { makeEvent } from './helpers/mockHttp.js';

/**
 * THE shared vectors: every official EVVA Partner SDK (TypeScript, Python, Go, PHP) tests against the same Standard
 * Webhooks vector file (this SDK's copy: test/fixtures/webhook-vectors.json), so one verdict cannot differ between them.
 * This file keeps only what is specific to the TypeScript API (header containers, byte bodies).
 */
interface Vector {
  readonly name: string;
  readonly secrets: string[];
  readonly headers: Record<string, string>;
  readonly body: string;
  readonly now: number;
  readonly expect: string;
  readonly id?: string;
  readonly eventId?: string;
  readonly type?: string;
}
interface Fixture {
  readonly scheme: string;
  readonly toleranceSeconds: number;
  readonly reasons: string[];
  readonly signing: { name: string; secret: string; id: string; timestamp: number; body: string; signature: string }[];
  readonly verification: Vector[];
  readonly payload: Vector[];
  readonly responses: Record<string, number>;
}
const FIXTURE = JSON.parse(
  readFileSync(fileURLToPath(new URL('./fixtures/webhook-vectors.json', import.meta.url)), 'utf8')
) as Fixture;
const VECTOR = FIXTURE.signing[0]!;

const at = (seconds: number) => () => seconds * 1000;

function headers(id: string, timestamp: number | string, signature: string): Record<string, string> {
  return { 'webhook-id': id, 'webhook-timestamp': String(timestamp), 'webhook-signature': signature };
}

function freshSecret(): string {
  return `whsec_${randomBytes(32).toString('base64')}`;
}

function reason(fn: () => unknown): string {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(WebhookVerificationError);
    return (error as WebhookVerificationError).reason;
  }
  throw new Error('expected a WebhookVerificationError');
}

describe('shared vectors (test/fixtures/webhook-vectors.json)', () => {
  it('the fixture is the scheme this SDK implements and exercises every refusal reason', () => {
    expect(FIXTURE.scheme).toBe('standard-webhooks-v1');
    expect(FIXTURE.toleranceSeconds).toBe(300);
    const verdicts = new Set([...FIXTURE.verification, ...FIXTURE.payload].map((vector) => vector.expect));
    for (const reason of FIXTURE.reasons) expect(verdicts.has(reason), reason).toBe(true);
    expect(FIXTURE.signing.length).toBeGreaterThan(0);
  });

  it.each(FIXTURE.signing)('signs: $name', (vector) => {
    expect(signWebhook({ secret: vector.secret, id: vector.id, timestamp: vector.timestamp, body: vector.body })).toBe(vector.signature);
  });

  it.each(FIXTURE.verification)('verifies: $name', (vector) => {
    const run = () =>
      verifyWebhook({ secret: vector.secrets, headers: vector.headers, body: vector.body, now: at(vector.now), toleranceSeconds: FIXTURE.toleranceSeconds });
    if (vector.expect === 'ok') {
      expect(run().id).toBe(vector.id);
    } else {
      expect(reason(run)).toBe(vector.expect);
    }
  });

  it.each(FIXTURE.payload)('parses: $name', (vector) => {
    const run = () => constructWebhookEvent({ secret: vector.secrets, headers: vector.headers, body: vector.body, now: at(vector.now) });
    if (vector.expect === 'ok') {
      const event = run();
      expect({ eventId: event.eventId, type: event.type }).toEqual({ eventId: vector.eventId, type: vector.type });
    } else {
      expect(reason(run)).toBe(vector.expect);
    }
  });
});

describe('TypeScript header containers and bodies', () => {
  const refHeaders = () => headers(VECTOR.id, VECTOR.timestamp, VECTOR.signature);

  it('accepts raw bytes and a Headers object', () => {
    const h = new Headers(refHeaders());
    expect(() =>
      verifyWebhook({ secret: VECTOR.secret, headers: h, body: new Uint8Array(Buffer.from(VECTOR.body)), now: at(VECTOR.timestamp) })
    ).not.toThrow();
  });

  it('array header values (node:http) are joined', () => {
    const h = {
      'webhook-id': VECTOR.id,
      'webhook-timestamp': String(VECTOR.timestamp),
      'webhook-signature': ['v1,AAAA', VECTOR.signature],
    };
    expect(() => verifyWebhook({ secret: VECTOR.secret, headers: h, body: VECTOR.body, now: at(VECTOR.timestamp) })).not.toThrow();
  });

  it('decodeWebhookSecret refuses what the shared grammar refuses', () => {
    expect(reason(() => decodeWebhookSecret('whsec_'))).toBe('invalid_secret');
    expect(reason(() => decodeWebhookSecret('whsec_AAAA'))).toBe('invalid_secret');
    expect(decodeWebhookSecret(` ${VECTOR.secret}\n`)).toEqual(decodeWebhookSecret(VECTOR.secret));
  });
});

describe('secret rotation', () => {
  it('a sender signing with old AND new secrets is accepted by a receiver holding either', () => {
    const oldSecret = freshSecret();
    const newSecret = freshSecret();
    const ts = 1_800_000_000;
    const body = JSON.stringify(makeEvent(7));
    const sig = `${signWebhook({ secret: oldSecret, id: 'evt_0007', timestamp: ts, body })} ${signWebhook({ secret: newSecret, id: 'evt_0007', timestamp: ts, body })}`;
    for (const secret of [oldSecret, newSecret, [oldSecret, newSecret]]) {
      expect(() => verifyWebhook({ secret, headers: headers('evt_0007', ts, sig), body, now: at(ts) })).not.toThrow();
    }
  });

  it('a receiver holding [old, new] accepts a sender that already switched to the new secret only', () => {
    const oldSecret = freshSecret();
    const newSecret = freshSecret();
    const ts = 1_800_000_000;
    const body = '{}';
    const sig = signWebhook({ secret: newSecret, id: 'evt_x', timestamp: ts, body });
    expect(() => verifyWebhook({ secret: [oldSecret, newSecret], headers: headers('evt_x', ts, sig), body, now: at(ts) })).not.toThrow();
    expect(reason(() => verifyWebhook({ secret: oldSecret, headers: headers('evt_x', ts, sig), body, now: at(ts) }))).toBe('no_matching_signature');
  });
});

describe('constructWebhookEvent', () => {
  it('verifies then parses the event envelope v1', () => {
    const secret = freshSecret();
    const ts = 1_800_000_000;
    const body = JSON.stringify(makeEvent(3, { type: 'ppv.purchased', data: { messageId: 'msg_3', conversationId: 'cv' } }));
    const event = constructWebhookEvent({
      secret,
      headers: headers('evt_0003', ts, signWebhook({ secret, id: 'evt_0003', timestamp: ts, body })),
      body,
      now: at(ts),
    });
    expect(event.type).toBe('ppv.purchased');
    expect(event.eventId).toBe('evt_0003');
    expect(event.data).toEqual({ messageId: 'msg_3', conversationId: 'cv' });
  });

  it('a correctly signed but malformed payload is refused as invalid_payload', () => {
    const secret = freshSecret();
    const ts = 1_800_000_000;
    for (const body of ['not json', '{"eventId":"x"}']) {
      expect(
        reason(() =>
          constructWebhookEvent({ secret, headers: headers('m', ts, signWebhook({ secret, id: 'm', timestamp: ts, body })), body, now: at(ts) })
        )
      ).toBe('invalid_payload');
    }
  });
});

describe('WebhookHandler: eventId dedup with the feed consumer\'s DedupStore', () => {
  const ts = 1_800_000_000;

  function delivery(secret: string, event: Record<string, unknown>, id = String(event.eventId)) {
    const body = JSON.stringify(event);
    return { headers: headers(id, ts, signWebhook({ secret, id, timestamp: ts, body })), body };
  }

  function receiver(options: { secret: string; dedupStore?: DedupStore; onEvent?: (event: PartnerEvent) => void | Promise<void> }) {
    const handled: string[] = [];
    const handler = new WebhookHandler({
      secret: options.secret,
      now: at(ts),
      ...(options.dedupStore === undefined ? {} : { dedupStore: options.dedupStore }),
      onEvent: async (event) => {
        handled.push(event.eventId);
        await options.onEvent?.(event);
      },
    });
    return { handler, handled };
  }

  it('answers exactly the statuses of the shared fixture (`responses`)', () => {
    expect(WEBHOOK_RESPONSE_STATUS).toEqual(FIXTURE.responses);
  });

  it.each([...FIXTURE.verification.filter((vector) => vector.expect !== 'ok'), ...FIXTURE.payload])(
    'answers the fixture status: $name',
    async (vector) => {
      const handled: string[] = [];
      const handler = new WebhookHandler({ secret: vector.secrets, now: at(vector.now), onEvent: (event) => void handled.push(event.eventId) });
      const result = await handler.handle({ headers: vector.headers, body: vector.body });
      const outcome = vector.expect === 'ok' ? 'handled' : vector.expect;
      expect({ outcome: result.outcome, status: result.status }).toEqual({ outcome, status: FIXTURE.responses[outcome] });
      expect(handled).toEqual(vector.expect === 'ok' ? [vector.eventId] : []);
      expect(result.eventId).toBe(vector.expect === 'ok' ? vector.eventId : null);
    }
  );

  it('a repeated delivery (retry, replay) is a duplicate: 204, the handler ran once', async () => {
    const secret = freshSecret();
    const { handler, handled } = receiver({ secret });
    const d = delivery(secret, makeEvent(1));
    expect(await handler.handle(d)).toMatchObject({ outcome: 'handled', status: 204, eventId: 'evt_0001' });
    expect(await handler.handle(d)).toMatchObject({ outcome: 'duplicate', status: 204, eventId: 'evt_0001' });
    expect(handled).toEqual(['evt_0001']);
  });

  it('a failing handler answers 500 and records nothing; the retry is handled, the next one a duplicate', async () => {
    const secret = freshSecret();
    let fail = true;
    const { handler, handled } = receiver({
      secret,
      onEvent: () => {
        if (fail) throw new Error('downstream busy');
      },
    });
    const d = delivery(secret, makeEvent(2));
    const first = await handler.handle(d);
    expect(first).toMatchObject({ outcome: 'handler_failed', status: 500 });
    expect((first.error as Error).message).toBe('downstream busy');
    fail = false;
    expect((await handler.handle(d)).outcome).toBe('handled');
    expect((await handler.handle(d)).outcome).toBe('duplicate');
    expect(handled).toEqual(['evt_0002', 'evt_0002']);
  });

  it('ONE DedupStore for the feed and the webhooks: an event the feed consumer completed is a webhook duplicate', async () => {
    const secret = freshSecret();
    const shared = new InMemoryDedupStore();
    await shared.remember('evt_0003', 60_000); // what FeedConsumer records after its handler succeeded
    const { handler, handled } = receiver({ secret, dedupStore: shared });
    expect((await handler.handle(delivery(secret, makeEvent(3)))).outcome).toBe('duplicate');
    expect((await handler.handle(delivery(secret, makeEvent(4)))).outcome).toBe('handled');
    expect(await shared.seen('evt_0004')).toBe(true);
    expect(handled).toEqual(['evt_0004']);
  });

  it('two deliveries of the same event at once run one after the other: handled once, then a duplicate', async () => {
    const secret = freshSecret();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const { handler, handled } = receiver({ secret, onEvent: () => gate });
    const d = delivery(secret, makeEvent(5));
    const both = Promise.all([handler.handle(d), handler.handle(d)]);
    await new Promise((resolve) => setTimeout(resolve, 10));
    release();
    expect((await both).map((r) => r.outcome).sort()).toEqual(['duplicate', 'handled']);
    expect(handled).toEqual(['evt_0005']);
  });

  it('different events of one creator are never mistaken for duplicates; each envelope names its creatorId', async () => {
    const secret = freshSecret();
    const seen: [string, string | null][] = [];
    const { handler } = receiver({ secret, onEvent: (event) => void seen.push([event.eventId, event.creatorId]) });
    await handler.handle(delivery(secret, makeEvent(6, { creatorId: 'creator_a' })));
    await handler.handle(delivery(secret, makeEvent(7, { creatorId: 'creator_b' })));
    await handler.handle(delivery(secret, makeEvent(8, { creatorId: 'creator_a' })));
    expect(seen).toEqual([
      ['evt_0006', 'creator_a'],
      ['evt_0007', 'creator_b'],
      ['evt_0008', 'creator_a'],
    ]);
  });

  it('an unreadable store means "maybe new" (handled); an unwritable one reports dedupError, still handled', async () => {
    const secret = freshSecret();
    const broken: DedupStore = {
      seen: async () => {
        throw new Error('store down');
      },
      remember: async () => {
        throw new Error('store down');
      },
    };
    const { handler, handled } = receiver({ secret, dedupStore: broken });
    const result = await handler.handle(delivery(secret, makeEvent(9)));
    expect(result).toMatchObject({ outcome: 'handled', status: 204 });
    expect((result.dedupError as Error).message).toBe('store down');
    expect(handled).toEqual(['evt_0009']);
  });

  it('a body whose eventId is not the webhook-id is refused (400) and never handled', async () => {
    const secret = freshSecret();
    const { handler, handled } = receiver({ secret });
    const result = await handler.handle(delivery(secret, makeEvent(10), 'evt_other'));
    expect(result).toMatchObject({ outcome: 'invalid_payload', status: 400, eventId: null });
    expect(handled).toEqual([]);
  });
});
