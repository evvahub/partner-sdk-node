import {
  AUTHORSHIP,
  BODY_FIELDS,
  DEFAULT_AUTHORSHIP,
  OPERATOR_AUTHORSHIPS,
  OPERATOR_REF_MAX,
  OPERATOR_REF_PATTERN,
  expandPath,
  operationById,
  type Authorship,
} from '../contract.js';
import type { ApiResponse, HttpClient, QueryValue, RequestOptions } from '../http/httpClient.js';
import type { CallOptions, OperationId, OperationInput, ResponseBody } from '../operations.js';
import type { AttachmentInput, SendOptions } from '../types.js';

export abstract class Resource {
  constructor(protected readonly http: HttpClient) {}

  /** Call one operation of the table by its OpenAPI operationId; the typed body of the 2xx answer. */
  protected async invoke<Id extends OperationId>(id: Id, input: OperationInput<Id>, options: CallOptions = {}): Promise<ResponseBody<Id>> {
    return (await invokeOperation<Id>(this.http, id, input, options)).data;
  }
}

/**
 * THE generic call path: the `OPERATIONS` entry for `id` decides method, path and the idempotency policy; the caller's
 * options are checked against it (`CallOptions.idempotencyKey`). Shared by every resource and `EvvaPartnerClient.call`.
 */
export async function invokeOperation<Id extends OperationId>(
  http: HttpClient,
  id: Id,
  input: OperationInput<Id>,
  options: CallOptions = {},
  extra: Pick<RequestOptions, 'responseType'> = {}
): Promise<ApiResponse<ResponseBody<Id>>> {
  const operation = operationById(id);
  if (operation === undefined) throw new TypeError(`unknown operation ${String(id)}`);
  const isMutation = operation.method !== 'GET' && operation.method !== 'HEAD';
  let idempotencyKey: string | false | undefined = options.idempotencyKey;
  if (isMutation && operation.idempotency === 'none') {
    if (typeof idempotencyKey === 'string') {
      throw new TypeError(`${operation.operationId} takes no Idempotency-Key: it is attempted once and never retried`);
    }
    idempotencyKey = false;
  }
  if (isMutation && operation.idempotency === 'required' && idempotencyKey === false) {
    throw new TypeError(`${operation.operationId} requires an Idempotency-Key`);
  }
  const path = expandPath(operation, stringParams(input.path as Readonly<Record<string, unknown>>));
  return http.request<ResponseBody<Id>>({
    method: operation.method,
    path,
    ...(input.query === undefined ? {} : { query: input.query as Readonly<Record<string, QueryValue>> }),
    ...(input.body === undefined ? {} : { body: input.body }),
    ...(isMutation && idempotencyKey !== undefined ? { idempotencyKey } : {}),
    ...(options.approvalId === undefined ? {} : { approvalId: options.approvalId }),
    ...(options.signal === undefined ? {} : { signal: options.signal }),
    ...(options.timeoutMs === undefined ? {} : { timeoutMs: options.timeoutMs }),
    ...(options.maxAttempts === undefined ? {} : { maxAttempts: options.maxAttempts }),
    ...(options.headers === undefined ? {} : { headers: options.headers }),
    ...extra,
  });
}

/** Path parameters may be typed numbers in the spec (e.g. a workflow `revision`); the path carries their decimal form. */
function stringParams(params: Readonly<Record<string, unknown>> | undefined): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(params ?? {})) {
    if (typeof value === 'string') out[key] = value;
    else if (typeof value === 'number' && Number.isFinite(value)) out[key] = String(value);
  }
  return out;
}

/** Narrow `CallOptions` to what a call actually set (exactOptionalPropertyTypes-friendly spreading). */
export function callOptions(options: CallOptions | undefined): CallOptions {
  if (options === undefined) return {};
  return {
    ...(options.signal === undefined ? {} : { signal: options.signal }),
    ...(options.idempotencyKey === undefined ? {} : { idempotencyKey: options.idempotencyKey }),
    ...(options.approvalId === undefined ? {} : { approvalId: options.approvalId }),
    ...(options.timeoutMs === undefined ? {} : { timeoutMs: options.timeoutMs }),
    ...(options.maxAttempts === undefined ? {} : { maxAttempts: options.maxAttempts }),
    ...(options.headers === undefined ? {} : { headers: options.headers }),
  };
}

/**
 * the authorship an application declares, checked before the round trip with the server's own rules
 * (`partnerMessageAuthorship.ts` `readApplicationAuthorshipDeclaration`): one of `AUTHORSHIP`; `HUMAN_AUTHORED` /
 * `AI_DRAFTED_HUMAN_SENT` need `operatorRef` (1..64 printable ASCII, no surrounding whitespace) and the creator's
 * `write:messages:operator`; `AI_AUTOMATED` must not carry one. The server stays the authority (403
 * `AUTHORSHIP_NOT_PERMITTED` when the consent does not cover the declaration).
 */
export function authorshipDeclaration(authorship: Authorship | undefined, operatorRef: string | undefined): Record<string, unknown> {
  const declared = assertAuthorship(authorship);
  const operator = OPERATOR_AUTHORSHIPS.includes(declared);
  if (!operator) {
    if (operatorRef !== undefined) {
      throw new RangeError(`operatorRef accompanies an operator-authored message only (${OPERATOR_AUTHORSHIPS.join(', ')})`);
    }
    return { [BODY_FIELDS.authorship]: declared };
  }
  if (operatorRef === undefined || operatorRef.length === 0) {
    throw new RangeError(`${declared} names its operator: pass operatorRef (the external CRM's operator id)`);
  }
  if (operatorRef.length > OPERATOR_REF_MAX || !OPERATOR_REF_PATTERN.test(operatorRef)) {
    throw new RangeError(`operatorRef is an opaque id of 1..${OPERATOR_REF_MAX} printable characters`);
  }
  return { [BODY_FIELDS.authorship]: declared, [BODY_FIELDS.operatorRef]: operatorRef };
}

/**
 * A request body that carries an authorship declaration (messages, paid messages, mass messages, order messages, AI
 * fan replies): `AI_AUTOMATED` when the caller declared none, validated like `authorshipDeclaration`. An application
 * must declare on every one of these; the SDK never sends one without.
 */
export function withAuthorship<T extends object>(body: T): T {
  const fields = body as { authorship?: Authorship; operatorRef?: string };
  return { ...body, ...authorshipDeclaration(fields.authorship, fields.operatorRef) };
}

export function assertAuthorship(value: Authorship | undefined): Authorship {
  const authorship = value ?? DEFAULT_AUTHORSHIP;
  if (!(AUTHORSHIP as readonly string[]).includes(authorship)) {
    // Only AI_AUTOMATED, HUMAN_AUTHORED and AI_DRAFTED_HUMAN_SENT are declarable; catching it saves a round trip.
    throw new RangeError(`authorship must be one of ${AUTHORSHIP.join(', ')}`);
  }
  return authorship;
}

export function normaliseAttachments(attachments: readonly AttachmentInput[] | undefined): unknown[] | undefined {
  if (attachments === undefined) return undefined;
  return attachments.map((attachment) => {
    if (typeof attachment === 'string') {
      if (attachment.length === 0) throw new TypeError('attachment id must be non-empty');
      return attachment;
    }
    if (typeof attachment.mediaAssetId !== 'string' || attachment.mediaAssetId.length === 0) {
      throw new TypeError('attachment.mediaAssetId must be non-empty');
    }
    return {
      mediaAssetId: attachment.mediaAssetId,
      ...(attachment.caption === undefined ? {} : { caption: attachment.caption }),
      ...(attachment.freeSample === undefined ? {} : { freeSample: attachment.freeSample }),
    };
  });
}

/** The fields every send carries (authorship + operator, conditional send, fencing). */
export function sendEnvelope(options: SendOptions): Record<string, unknown> {
  return {
    ...authorshipDeclaration(options.authorship, options.operatorRef),
    ...(options.expectedLastMessageId === undefined ? {} : { [BODY_FIELDS.expectedLastMessageId]: options.expectedLastMessageId }),
    ...(options.fencingToken === undefined ? {} : { [BODY_FIELDS.fencingToken]: options.fencingToken }),
  };
}

export function clampLimit(limit: number | undefined, max: number): number | undefined {
  if (limit === undefined) return undefined;
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit must be a positive integer');
  return Math.min(limit, max);
}
