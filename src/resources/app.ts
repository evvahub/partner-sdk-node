import { pathFor } from '../contract.js';
import type { CallOptions, ResponseBody } from '../operations.js';
import type { ApplicationCapabilities, ApplicationInfo } from '../types.js';
import { Resource, callOptions } from './base.js';

/** Discovery: who am I, and what may I do. */
export class AppResource extends Resource {
  async me(options: { signal?: AbortSignal } = {}): Promise<ApplicationInfo> {
    const response = await this.http.request<ApplicationInfo>({
      method: 'GET',
      path: pathFor('appMe', {}),
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    });
    return response.data;
  }

  async capabilities(options: { signal?: AbortSignal } = {}): Promise<ApplicationCapabilities> {
    const response = await this.http.request<ApplicationCapabilities>({
      method: 'GET',
      path: pathFor('appCapabilities', {}),
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    });
    return response.data;
  }
}

/** Creators assigned to this application (individually or through groups). */
export class AccountsResource extends Resource {
  /**
   * `listAccounts` — every creator the application serves, in ONE answer (`{items}`; the spec takes no query and does
   * not page it).
   */
  list(options?: CallOptions): Promise<ResponseBody<'listAccounts'>> {
    return this.invoke('listAccounts', { path: {} }, callOptions(options));
  }
}
