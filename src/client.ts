import { applicationChannel } from './contract.js';
import { ConfigurationError } from './errors.js';
import {
  ClientCredentialsTokenProvider,
  type ClientCredentials,
  type TokenProvider,
} from './auth/tokenProvider.js';
import { HttpClient, type HttpClientOptions } from './http/httpClient.js';
import { safeLogger, type Logger } from './redact.js';
import { AccountsResource, AppResource } from './resources/app.js';
import { AutomationsResource, BulkResource, MassMessagesResource, SubscribersResource } from './resources/campaigns.js';
import { ConversationsResource, MessagesResource, PaidMessagesResource } from './resources/conversations.js';
import { ContentResource, ProfileResource, StorefrontResource, SubscriptionPlanResource } from './resources/content.js';
import { LeasesResource } from './resources/leases.js';
import { MediaResource } from './resources/media.js';
import { AiResource } from './resources/ai.js';
import { AnalyticsResource, LinksResource } from './resources/analytics.js';
import { invokeOperation } from './resources/base.js';
import { BuyerInterestResource } from './resources/buyerInterest.js';
import { FansResource, TemplatesResource } from './resources/chat.js';
import { MarketplaceResource } from './resources/marketplace.js';
import { OrdersResource } from './resources/orders.js';
import { SandboxResource } from './resources/sandbox.js';
import type { CallOptions, OperationId, OperationInput, ResponseBody } from './operations.js';
import { paginateOperation, type PagedOperationId, type PageItem, type Paginator } from './pagination.js';
import { EventsResource } from './events/eventsResource.js';
import { EventStream, type EventStreamOptions } from './events/eventStream.js';
import type { FeedConsumer, FeedConsumerOptions } from './events/feedConsumer.js';
import { RealtimeClient, realtimeUrlFromBaseUrl, type RealtimeClientOptions } from './realtime/realtimeClient.js';
import type { WebSocketFactory } from './realtime/transport.js';

export interface EvvaPartnerClientOptions
  extends Omit<HttpClientOptions, 'tokenProvider' | 'logger'> {
  /** `https://api.<domain>` — the API origin (no path, no query). */
  readonly baseUrl: string;
  /** Client credentials; or pass your own `tokenProvider`. */
  readonly credentials?: ClientCredentials;
  readonly tokenProvider?: TokenProvider;
  /** Scopes to request on the token; default: everything the application is allowed. */
  readonly scopes?: readonly string[];
  /** Override the derived `wss://<host>/realtime`. */
  readonly realtimeUrl?: string;
  readonly webSocketFactory?: WebSocketFactory;
  readonly logger?: Logger;
}

interface Stoppable {
  stop(options?: { timeoutMs?: number }): Promise<void>;
}

/**
 * The entry point. One instance per application credential; it is safe to share across the process.
 *
 * ```ts
 * const evva = new EvvaPartnerClient({
 *   baseUrl: process.env.EVVA_BASE_URL!,
 *   credentials: { method: 'client_secret_basic', clientId: process.env.EVVA_CLIENT_ID!, clientSecret: process.env.EVVA_CLIENT_SECRET! },
 * });
 * const me = await evva.app.me();
 * ```
 */
export class EvvaPartnerClient {
  readonly http: HttpClient;
  readonly tokenProvider: TokenProvider;
  readonly app: AppResource;
  readonly accounts: AccountsResource;
  readonly conversations: ConversationsResource;
  readonly messages: MessagesResource;
  readonly paidMessages: PaidMessagesResource;
  readonly media: MediaResource;
  readonly massMessages: MassMessagesResource;
  readonly automations: AutomationsResource;
  readonly subscribers: SubscribersResource;
  readonly content: ContentResource;
  readonly profile: ProfileResource;
  readonly leases: LeasesResource;
  readonly bulk: BulkResource;
  readonly events: EventsResource;
  /** Saved replies. */
  readonly templates: TemplatesResource;
  /** Fan counts and account-level blocks. */
  readonly fans: FansResource;
  /** Buyers who showed interest in the creator, and a first conversation with one (`read:buyer_interest`). */
  readonly buyerInterest: BuyerInterestResource;
  /** The storefront. */
  readonly storefront: StorefrontResource;
  /** The subscription plan. */
  readonly subscriptionPlan: SubscriptionPlanResource;
  /** Analytics (money figures need `read:revenue`). */
  readonly analytics: AnalyticsResource;
  /** Marketing links. */
  readonly links: LinksResource;
  /** The marketplace. */
  readonly marketplace: MarketplaceResource;
  /** Orders and the order chat. */
  readonly orders: OrdersResource;
  /** AI studio, workflows, copilot, fan replies, automations. */
  readonly ai: AiResource;
  /** Sandbox simulations (SANDBOX applications and sandbox creators only). */
  readonly sandbox: SandboxResource;
  private readonly realtimeUrlValue: string;
  private readonly stoppables = new Set<Stoppable>();
  private readonly logger: Logger;
  /** `#private`: holds credentials, so it is invisible to `console.log` / `JSON.stringify`. */
  readonly #options: EvvaPartnerClientOptions;

  constructor(options: EvvaPartnerClientOptions) {
    this.#options = options;
    this.logger = safeLogger(options.logger);
    if (options.tokenProvider !== undefined) {
      this.tokenProvider = options.tokenProvider;
    } else if (options.credentials !== undefined) {
      this.tokenProvider = new ClientCredentialsTokenProvider({
        baseUrl: options.baseUrl,
        credentials: options.credentials,
        ...(options.scopes === undefined ? {} : { scopes: options.scopes }),
        ...(options.fetch === undefined ? {} : { fetch: options.fetch }),
        ...(options.logger === undefined ? {} : { logger: options.logger }),
        ...(options.userAgent === undefined ? {} : { userAgent: options.userAgent }),
      });
    } else {
      throw new ConfigurationError('pass credentials or a tokenProvider');
    }
    // Only transport settings reach the HTTP client — never the credentials.
    const { credentials: _credentials, scopes: _scopes, realtimeUrl: _realtimeUrl, webSocketFactory: _ws, tokenProvider: _tp, ...transport } = options;
    this.http = new HttpClient({ ...transport, tokenProvider: this.tokenProvider });
    this.realtimeUrlValue = options.realtimeUrl ?? realtimeUrlFromBaseUrl(options.baseUrl);

    this.app = new AppResource(this.http);
    this.accounts = new AccountsResource(this.http);
    this.conversations = new ConversationsResource(this.http);
    this.messages = new MessagesResource(this.http);
    this.paidMessages = new PaidMessagesResource(this.http, this.messages);
    this.media = new MediaResource(this.http, options.fetch ?? globalThis.fetch, this.logger);
    this.massMessages = new MassMessagesResource(this.http);
    this.automations = new AutomationsResource(this.http);
    this.subscribers = new SubscribersResource(this.http);
    this.content = new ContentResource(this.http);
    this.profile = new ProfileResource(this.http);
    this.bulk = new BulkResource(this.http);
    this.events = new EventsResource(this.http, options.logger);
    this.templates = new TemplatesResource(this.http);
    this.fans = new FansResource(this.http);
    this.buyerInterest = new BuyerInterestResource(this.http);
    this.storefront = new StorefrontResource(this.http);
    this.subscriptionPlan = new SubscriptionPlanResource(this.http);
    this.analytics = new AnalyticsResource(this.http);
    this.links = new LinksResource(this.http);
    this.marketplace = new MarketplaceResource(this.http);
    this.orders = new OrdersResource(this.http);
    this.ai = new AiResource(this.http);
    this.leases = new LeasesResource(this.http, this.logger, this.messages, this.paidMessages, this.ai.fanReplies, this.conversations);
    this.sandbox = new SandboxResource(this.http);
  }

  /**
   * Call ANY operation of the SDK's table by its OpenAPI operationId, typed from openapi.yaml — the same path every
   * resource method takes (method, path, idempotency policy, retries, 202 APPROVAL_REQUIRED, typed errors):
   *
   *   const albums = await evva.call('listMediaAlbums', { path: { creatorId }, query: { limit: 50 } });
   */
  async call<Id extends OperationId>(operationId: Id, input: OperationInput<Id>, options: CallOptions = {}): Promise<ResponseBody<Id>> {
    return (await invokeOperation(this.http, operationId, input, options)).data;
  }

  /**
   * Walk EVERY page of any paged list operation by its OpenAPI operationId — the 26 cursor- and offset-paged lists of
   * the spec (`PAGING`, generated from openapi.yaml): the cursor (`cursor` / `before` / `after` → `nextCursor` /
   * `newer`) or the `skip` / `take` offset advances by itself. Iterating yields the items; `.pages()` yields the pages;
   * `.toArray(limit)` collects. The query is sent on every page (its cursor / `skip` is where the walk starts):
   *
   *   for await (const fan of evva.iterate('listFans', { path: { creatorId }, query: { take: 100 } })) { … }
   */
  iterate<Id extends PagedOperationId>(operationId: Id, input: OperationInput<Id>, options: CallOptions = {}): Paginator<PageItem<Id>> {
    return paginateOperation(this.http, operationId, input, options);
  }

  [Symbol.for('nodejs.util.inspect.custom')](): string {
    return `EvvaPartnerClient { baseUrl: ${this.#options.baseUrl}, realtimeUrl: ${this.realtimeUrlValue} }`;
  }

  toJSON(): Record<string, unknown> {
    return { baseUrl: this.#options.baseUrl, realtimeUrl: this.realtimeUrlValue };
  }

  get realtimeUrl(): string {
    return this.realtimeUrlValue;
  }

  /** A realtime client bound to this application's credentials. Tracked for `close()`. */
  realtime(options: Omit<RealtimeClientOptions, 'url' | 'tokenProvider'> & { url?: string }): RealtimeClient {
    const client = new RealtimeClient({
      ...(this.#options.webSocketFactory === undefined ? {} : { webSocketFactory: this.#options.webSocketFactory }),
      ...(this.#options.logger === undefined ? {} : { logger: this.#options.logger }),
      ...options,
      url: options.url ?? this.realtimeUrlValue,
      tokenProvider: this.tokenProvider,
    });
    this.stoppables.add(client);
    return client;
  }

  /** A durable feed consumer. Tracked for `close()`. */
  feedConsumer(options: FeedConsumerOptions): FeedConsumer {
    const consumer = this.events.consumer(options);
    this.stoppables.add(consumer);
    return consumer;
  }

  /**
   * Realtime + durable feed behind one handler (see `EventStream`). `channels` defaults to this
   * application's channel; pass `applicationId` (from `app.me()`) or explicit `channels`.
   */
  eventStream(options: Omit<EventStreamOptions, 'channels'> & { channels?: readonly string[]; applicationId?: string }): EventStream {
    const channels = options.channels ?? (options.applicationId !== undefined ? [applicationChannel(options.applicationId)] : undefined);
    if (channels === undefined) throw new ConfigurationError('eventStream needs applicationId or channels');
    const stream = new EventStream(
      { events: this.events, tokenProvider: this.tokenProvider, realtimeUrl: this.realtimeUrlValue },
      {
        ...options,
        channels,
        realtime: {
          ...(this.#options.webSocketFactory === undefined ? {} : { webSocketFactory: this.#options.webSocketFactory }),
          ...(options.realtime ?? {}),
        },
      }
    );
    this.stoppables.add(stream);
    return stream;
  }

  /** Graceful shutdown of every realtime client, consumer and stream created through this client. */
  async close(options: { timeoutMs?: number } = {}): Promise<void> {
    const all = Array.from(this.stoppables);
    this.stoppables.clear();
    await Promise.allSettled(all.map((stoppable) => stoppable.stop(options)));
  }

  /**
   * Install SIGINT/SIGTERM handlers that run `close()` once and then let the process exit. Returns an
   * uninstaller. Orchestrators (Kubernetes, systemd) send SIGTERM and wait a grace period: keep `timeoutMs`
   * below it.
   */
  shutdownOnSignals(options: { signals?: readonly NodeJS.Signals[]; timeoutMs?: number; exit?: boolean } = {}): () => void {
    const signals = options.signals ?? ['SIGINT', 'SIGTERM'];
    let closing = false;
    const onSignal = (signal: NodeJS.Signals): void => {
      if (closing) return;
      closing = true;
      this.logger.info('shutting down', { signal });
      void this.close({ timeoutMs: options.timeoutMs ?? 25_000 }).finally(() => {
        if (options.exit !== false) process.exit(0);
      });
    };
    for (const signal of signals) process.once(signal, onSignal);
    return () => {
      for (const signal of signals) process.removeListener(signal, onSignal);
    };
  }
}
