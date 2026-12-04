import {
  CANONICAL_INSTANT_PATTERN,
  FRAME_ID_PATTERN,
  REALTIME_PROTOCOL_VERSION,
  SEQ_NONE,
  SERVER_FRAME_TYPES,
  type ClientFrameType,
  type RealtimeErrorCode,
  type RealtimeFrameType,
  type ResumeRejection,
  type ServerFrameType,
} from '../contract.js';

/**
 * The realtime frame envelope of the Partner API's realtime protocol, with the server's validation rules, so a frame
 * this client mints is one the server accepts.
 */
export interface RealtimeFrame<TPayload extends object = Record<string, unknown>> {
  readonly protocolVersion: number;
  readonly type: RealtimeFrameType;
  readonly frameId: string;
  readonly sentAt: string;
  readonly channel: string | null;
  readonly seq: number | null;
  readonly correlationId: string | null;
  readonly payload: TPayload;
}

export function isDeliverySeq(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= SEQ_NONE;
}

export function buildClientFrame(input: {
  readonly type: ClientFrameType;
  readonly frameId: string;
  readonly payload?: Record<string, unknown>;
  readonly channel?: string | null;
  readonly seq?: number | null;
  readonly correlationId?: string | null;
  readonly now?: Date;
}): RealtimeFrame {
  if (!FRAME_ID_PATTERN.test(input.frameId)) throw new Error('frameId must be 1-64 chars of [A-Za-z0-9._-]');
  const channel = input.channel ?? null;
  const seq = input.seq ?? null;
  if (seq !== null && channel === null) throw new Error('seq requires a channel');
  const sentAt = (input.now ?? new Date()).toISOString();
  if (!CANONICAL_INSTANT_PATTERN.test(sentAt)) throw new Error('sentAt is not a canonical instant');
  return {
    protocolVersion: REALTIME_PROTOCOL_VERSION,
    type: input.type,
    frameId: input.frameId,
    sentAt,
    channel,
    seq,
    correlationId: input.correlationId ?? null,
    payload: input.payload ?? {},
  };
}

/**
 * Parse a frame the SERVER sent. `null` for anything unusable — never throws. Unknown extra fields are
 * ignored, as the server's own parser does: that is how the protocol grows without a version bump.
 */
export function parseServerFrame(raw: string): RealtimeFrame | null {
  let decoded: unknown;
  try {
    decoded = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof decoded !== 'object' || decoded === null || Array.isArray(decoded)) return null;
  const f = decoded as Record<string, unknown>;
  if (typeof f['protocolVersion'] !== 'number' || !Number.isSafeInteger(f['protocolVersion'])) return null;
  if (typeof f['type'] !== 'string' || !(SERVER_FRAME_TYPES as readonly string[]).includes(f['type'])) return null;
  if (typeof f['frameId'] !== 'string' || !FRAME_ID_PATTERN.test(f['frameId'])) return null;
  if (typeof f['sentAt'] !== 'string' || !CANONICAL_INSTANT_PATTERN.test(f['sentAt'])) return null;
  const channel = f['channel'] === undefined || f['channel'] === null ? null : f['channel'];
  if (channel !== null && typeof channel !== 'string') return null;
  const seq = f['seq'] === undefined || f['seq'] === null ? null : f['seq'];
  if (seq !== null && !isDeliverySeq(seq)) return null;
  if (seq !== null && channel === null) return null;
  const correlationId = f['correlationId'] === undefined || f['correlationId'] === null ? null : f['correlationId'];
  if (correlationId !== null && typeof correlationId !== 'string') return null;
  const payload = f['payload'];
  return {
    protocolVersion: f['protocolVersion'],
    type: f['type'] as ServerFrameType,
    frameId: f['frameId'],
    sentAt: f['sentAt'],
    channel: channel as string | null,
    seq: seq as number | null,
    correlationId: correlationId as string | null,
    payload:
      typeof payload === 'object' && payload !== null && !Array.isArray(payload) ? (payload as Record<string, unknown>) : {},
  };
}

/** `welcome.payload` (server `connectionSession.ts`). */
export interface WelcomePayload {
  readonly connectionRef: string;
  readonly protocolVersion: number;
  readonly transport: string;
  readonly resume?: {
    readonly attempted: boolean;
    readonly ok: boolean;
    readonly reason?: ResumeRejection;
    readonly channels?: readonly string[];
  };
}

export interface SubscriptionResponsePayload {
  readonly granted: readonly string[];
  readonly denied: readonly string[];
}

export interface ErrorPayload {
  readonly code: RealtimeErrorCode;
  readonly detail: string;
  readonly supportedVersions?: readonly number[];
  /**
   * Sent with `SUBSCRIPTION_LIMIT_EXCEEDED`: the application already holds its maximum number of concurrent realtime
   * connections. The server then closes `1001` (retryable); the client waits at least this long before it reconnects.
   */
  readonly retryAfterSeconds?: number;
}
