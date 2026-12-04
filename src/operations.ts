/**
 * Typed access to every operation the SDK sends, by OpenAPI operationId.
 *
 * The SHAPES come from `src/generated/openapi.ts`, generated from the Partner API OpenAPI document. The WHICH and HOW
 * (method, path, idempotency, conditional) come from the `OPERATIONS` table in `contract.ts`. Nothing here exists at
 * runtime.
 *
 *   const page: ResponseBody<'listMediaAlbums'> = await evva.call('listMediaAlbums', { path: { creatorId } });
 *   const album: Schemas['MediaAlbum'] = await evva.media.albums.get(creatorId, albumId);
 */
import type { components, operations } from './generated/openapi.js';

/** Every component schema the SDK's operations use, by its OpenAPI name: `Schemas['DirectMessage']`. */
export type Schemas = components['schemas'];

/** The operationId of every operation in the SDK's table. */
export type OperationId = keyof operations;

type Op<Id extends OperationId> = operations[Id];

type Defined<T> = Exclude<T, undefined>;

/** `{creatorId: string, …}` — the path parameters, by their OpenAPI names; `{}` when the path has none. */
export type PathParams<Id extends OperationId> = [Defined<Op<Id>['parameters']['path']>] extends [never]
  ? Record<string, never>
  : Defined<Op<Id>['parameters']['path']>;

/** The query parameters (all optional unless the spec requires one); `never` when the operation takes none. */
export type QueryParams<Id extends OperationId> = Defined<Op<Id>['parameters']['query']>;

/** The spec requires at least one query parameter of the operation (e.g. `fetchMediaAssetBytes` `grant`). */
type QueryRequired<Id extends OperationId> = undefined extends Op<Id>['parameters']['query'] ? false : true;

type BodyContent<Id extends OperationId> = Defined<Op<Id>['requestBody']> extends { content: infer C } ? C : never;

/** The JSON request body; `never` when the operation takes none. */
export type RequestBody<Id extends OperationId> = BodyContent<Id> extends { 'application/json': infer B } ? B : never;

type SuccessStatus = 200 | 201 | 202 | 204 | 207;
type Responses<Id extends OperationId> = Op<Id>['responses'];
type JsonOf<R> = R extends { content: { 'application/json': infer B } } ? B : undefined;

/**
 * The JSON body of a success (2xx) answer — the union when the operation answers several (e.g. 201 created / 200
 * replayed); `undefined` for 204. A `202 APPROVAL_REQUIRED` never comes back as a body: the SDK raises
 * `ApprovalRequiredError` for it.
 */
export type ResponseBody<Id extends OperationId> = {
  [S in keyof Responses<Id> & SuccessStatus]: JsonOf<Responses<Id>[S]>;
}[keyof Responses<Id> & SuccessStatus];

/** The operation's request body is required (an optional body may be omitted). */
type BodyRequired<Id extends OperationId> = undefined extends Op<Id>['requestBody'] ? false : true;

/**
 * What `invoke` / `EvvaPartnerClient.call` take for one operation. `query` is REQUIRED when the spec requires one of
 * its parameters (and then that parameter is required inside it), optional otherwise.
 */
export type OperationInput<Id extends OperationId> = {
  readonly path: PathParams<Id>;
} & ([QueryParams<Id>] extends [never]
  ? { readonly query?: undefined }
  : QueryRequired<Id> extends true
    ? { readonly query: QueryParams<Id> }
    : { readonly query?: QueryParams<Id> }) &
  ([RequestBody<Id>] extends [never]
    ? { readonly body?: undefined }
    : BodyRequired<Id> extends true
      ? { readonly body: RequestBody<Id> }
      : { readonly body?: RequestBody<Id> });

/** Per-call options every operation accepts. */
export interface CallOptions {
  readonly signal?: AbortSignal;
  /**
   * Mutations whose route takes an `Idempotency-Key` (`Operation.idempotency` `required` | `optional`): `undefined` → a
   * generated UUID v4 per logical call (reused by its retries); a string → that key (1..128 of `[A-Za-z0-9_-]` on most
   * routes); `false` → none, attempted once (refused for `required`). A route that declares no key refuses a string
   * here: the SDK never pretends a call is repeatable when the server would not collapse it.
   */
  readonly idempotencyKey?: string | false;
  /** Re-send a `conditional` call a person approved: the `approvalId` of the `ApprovalRequiredError`. */
  readonly approvalId?: string;
  /** Per-attempt timeout; overrides the client default. */
  readonly timeoutMs?: number;
  /** Total attempts for this call; overrides the client default. */
  readonly maxAttempts?: number;
  /**
   * Extra request headers by wire name — e.g. `{'X-Creator-Id': creatorId}`, the optional echo of the path's creator
   * that the spec declares on account-scoped operations. A name of `RESERVED_HEADERS` (Authorization, Idempotency-Key,
   * Partner-Approval-Id, X-Request-Id, User-Agent, Accept, Content-Type, Content-Length, Transfer-Encoding, Host,
   * Connection — any letter case) is a usage error (`TypeError`) raised before anything is sent; use `idempotencyKey` /
   * `approvalId` for those two.
   */
  readonly headers?: Readonly<Record<string, string>>;
}
