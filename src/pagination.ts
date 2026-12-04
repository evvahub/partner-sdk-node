import { EvvaError } from './errors.js';
import { PAGING, type PagingInfo } from './generated/paging.js';
import type { HttpClient } from './http/httpClient.js';
import type { CallOptions, OperationId, OperationInput, ResponseBody } from './operations.js';
import { invokeOperation } from './resources/base.js';

export type { PagingInfo } from './generated/paging.js';
export { PAGING } from './generated/paging.js';

/** One page of a cursor-paginated list. */
export interface Page<T> {
  readonly items: readonly T[];
  /** Opaque cursor for the next page, `null` at the end. Never parse it. */
  readonly nextCursor: string | null;
  readonly hasMore: boolean;
}

export type PageFetcher<T> = (cursor: string | null, signal?: AbortSignal) => Promise<Page<T>>;

/**
 * Auto-paginating async iterable. Iterating yields items across pages; `.pages()` yields whole pages.
 * Iteration stops when the server says there is no more, when it returns no cursor, or — defensively — when
 * a cursor repeats (a server bug would otherwise be an infinite loop that bills quota forever).
 */
export class Paginator<T> implements AsyncIterable<T> {
  constructor(
    private readonly fetchPage: PageFetcher<T>,
    private readonly startCursor: string | null = null,
    private readonly signal?: AbortSignal
  ) {}

  async *pages(): AsyncGenerator<Page<T>, void, undefined> {
    let cursor = this.startCursor;
    const seen = new Set<string>();
    for (;;) {
      const page = await this.fetchPage(cursor, this.signal);
      yield page;
      if (!page.hasMore || page.nextCursor === null || page.nextCursor.length === 0) return;
      if (seen.has(page.nextCursor)) {
        throw new EvvaError('pagination cursor repeated; refusing to loop', 'PAGINATION_LOOP');
      }
      seen.add(page.nextCursor);
      cursor = page.nextCursor;
    }
  }

  async *[Symbol.asyncIterator](): AsyncGenerator<T, void, undefined> {
    for await (const page of this.pages()) {
      for (const item of page.items) yield item;
    }
  }

  /** Collect up to `limit` items (default 10 000 — a guard, not a recommendation). */
  async toArray(limit = 10_000): Promise<T[]> {
    const out: T[] = [];
    for await (const item of this) {
      out.push(item);
      if (out.length >= limit) break;
    }
    return out;
  }
}

/** Normalise a list response `{items, nextCursor, hasMore?}` into a `Page`. */
export function toPage<T>(raw: unknown, itemsField = 'items'): Page<T> {
  const body = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const items = Array.isArray(body[itemsField]) ? (body[itemsField] as T[]) : [];
  const nextCursor = typeof body['nextCursor'] === 'string' && body['nextCursor'].length > 0 ? body['nextCursor'] : null;
  const hasMore = typeof body['hasMore'] === 'boolean' ? body['hasMore'] : nextCursor !== null;
  return { items, nextCursor, hasMore };
}

// ── Every paged list operation, by operationId (generated from the spec) ──────────────────────────────────────────────

/** The operationId of every list operation the spec pages — by cursor or by `skip` / `take` (`src/generated/paging.ts`). */
export type PagedOperationId = Extract<keyof typeof PAGING, OperationId>;

type ItemsField<Id extends PagedOperationId> = (typeof PAGING)[Id]['items'];
type ItemOf<R, F extends string> = R extends { readonly [K in F]: readonly (infer I)[] } ? I : never;

/** One item of a paged operation's list (`items`, `messages`, `orders`, `results` — the spec's array field). */
export type PageItem<Id extends PagedOperationId> = ItemOf<ResponseBody<Id>, ItemsField<Id>>;

/** How `operationId` pages (`null` for an operation the spec does not page). */
export function pagingOf(operationId: string): PagingInfo | null {
  return Object.prototype.hasOwnProperty.call(PAGING, operationId) ? (PAGING as Readonly<Record<string, PagingInfo>>)[operationId]! : null;
}

/**
 * THE iterator of every paged list operation (`EvvaPartnerClient.iterate`), driven by the spec's own pagination: a
 * CURSOR list sends the previous page's `next` value in its cursor parameter (`cursor` / `before` / `after`) until the
 * server answers none (or `hasMore: false`); an OFFSET list advances `skip` by the items it got until `total` is
 * reached or a page comes back empty. The caller's query is sent on every page (its cursor / `skip` is where the walk
 * starts; `take` / `limit` is the page size). Every page is the same typed call as `client.call` — retries, typed
 * errors, the per-call options.
 */
export function paginateOperation<Id extends PagedOperationId>(
  http: HttpClient,
  operationId: Id,
  input: OperationInput<Id>,
  options: CallOptions = {}
): Paginator<PageItem<Id>> {
  const paging = pagingOf(operationId);
  if (paging === null) throw new TypeError(`${String(operationId)} is not a paged list operation`);
  const baseQuery: Record<string, unknown> = { ...((input as { query?: Record<string, unknown> }).query ?? {}) };
  const pageOptions = (signal: AbortSignal | undefined): CallOptions => (signal === undefined ? options : { ...options, signal });
  const fetchWith = async (query: Record<string, unknown>, signal: AbortSignal | undefined): Promise<Record<string, unknown>> => {
    const { data } = await invokeOperation(http, operationId, { ...input, query } as OperationInput<Id>, pageOptions(signal));
    return typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : {};
  };
  const itemsOf = (body: Record<string, unknown>): PageItem<Id>[] => {
    const items = body[paging.items];
    return Array.isArray(items) ? (items as PageItem<Id>[]) : [];
  };

  if (paging.style === 'cursor') {
    const start = baseQuery[paging.param];
    return new Paginator<PageItem<Id>>(
      async (cursor, signal) => {
        const query = { ...baseQuery };
        if (cursor !== null) query[paging.param] = cursor;
        const body = await fetchWith(query, signal);
        const next = body[paging.next];
        const nextCursor = typeof next === 'string' && next.length > 0 ? next : null;
        const more = paging.hasMore === null ? undefined : body[paging.hasMore];
        return { items: itemsOf(body), nextCursor, hasMore: typeof more === 'boolean' ? more && nextCursor !== null : nextCursor !== null };
      },
      typeof start === 'string' && start.length > 0 ? start : null,
      options.signal
    );
  }

  // OFFSET: the "cursor" the Paginator carries is the next `skip`, as a decimal string.
  const startSkip = baseQuery[paging.skip];
  return new Paginator<PageItem<Id>>(
    async (cursor, signal) => {
      const query = { ...baseQuery };
      if (cursor !== null) query[paging.skip] = Number(cursor);
      const skip = typeof query[paging.skip] === 'number' ? (query[paging.skip] as number) : 0;
      const body = await fetchWith(query, signal);
      const items = itemsOf(body);
      const next = skip + items.length;
      const total = paging.total === null ? undefined : body[paging.total];
      const hasMore = items.length > 0 && (typeof total === 'number' ? next < total : true);
      return { items, nextCursor: hasMore ? String(next) : null, hasMore };
    },
    typeof startSkip === 'number' && startSkip > 0 ? String(startSkip) : null,
    options.signal
  );
}
