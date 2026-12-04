import { describe, expect, it } from 'vitest';
import { InvalidEventError, isEventType, isKnownEventType, parseEventEnvelope } from '../src/index.js';
import { makeEvent } from './helpers/mockHttp.js';

describe('event envelope v1', () => {
  it('parses, tolerates unknown fields and unknown types, narrows by type', () => {
    const event = parseEventEnvelope({ ...makeEvent(1), extra: 'kept' });
    expect(event.eventId).toBe('evt_0001');
    expect((event as unknown as Record<string, unknown>)['extra']).toBe('kept');
    if (isEventType(event, 'message.received')) expect(event.data.messageId).toBe('msg_1');
    else throw new Error('narrowing failed');
    const future = parseEventEnvelope(makeEvent(2, { type: 'something.new' }));
    expect(isKnownEventType(future.type)).toBe(false);
  });

  it('nullable references accept null; required fields are enforced', () => {
    expect(parseEventEnvelope(makeEvent(1, { creatorId: null, conversationId: null })).creatorId).toBeNull();
    const required = ['eventId', 'type', 'occurredAt', 'publishedAt', 'applicationId', 'agencyId', 'cursor'];
    for (const field of required) {
      expect(() => parseEventEnvelope(makeEvent(1, { [field]: '' })), field).toThrow(InvalidEventError);
    }
    expect(() => parseEventEnvelope(makeEvent(1, { schemaVersion: 0 }))).toThrow(InvalidEventError);
    expect(() => parseEventEnvelope(makeEvent(1, { data: [] }))).toThrow(InvalidEventError);
    expect(() => parseEventEnvelope(null)).toThrow(InvalidEventError);
  });
});

describe('event identity: no sequence number in the envelope', () => {
  it('an envelope without `sequence` parses, and the parsed event exposes none', () => {
    const raw = makeEvent(1);
    expect('sequence' in raw).toBe(false);
    const event = parseEventEnvelope(raw);
    expect(event.eventId).toBe('evt_0001');
    expect('sequence' in event).toBe(false);
  });
});
