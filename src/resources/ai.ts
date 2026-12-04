import type { HttpClient } from '../http/httpClient.js';
import type { CallOptions, QueryParams, RequestBody, ResponseBody } from '../operations.js';
import { waitFor } from '../poll.js';
import { Resource, callOptions, withAuthorship } from './base.js';
import type { PollOptions } from './media.js';

/**
 * AI: studio images, workflows, copilot, fan-reply suggestions and AI automations. Every operation is covered and
 * unit-tested against a mock server.
 *
 * Reads need `read:ai`. Every act that spends the creator's paid AI quota or speaks with the creator's voice is
 * CONDITIONAL (`write:ai` / `write:ai:voice` / `write:automations:enable`): it may raise `ApprovalRequiredError` —
 * re-send with `{approvalId}` once a person approved. Those acts require an `Idempotency-Key`; the SDK generates one per
 * logical call. Long jobs answer `202` with the job; poll with the `waitFor…` wrappers — backoff + full jitter.
 */

/** Terminal job states: generations/workflow runs (`SUCCEEDED | FAILED | CANCELLED | REFUSED`), automation runs, suggestions (`READY | FAILED`). */
export const AI_TERMINAL_STATES: readonly string[] = ['SUCCEEDED', 'FAILED', 'CANCELLED', 'REFUSED', 'READY'];

function stateOf(value: unknown, key: string): string | undefined {
  const inner = (value as Record<string, unknown> | null)?.[key] as { state?: unknown } | undefined;
  const state = inner?.state ?? (value as { state?: unknown } | null)?.state;
  return typeof state === 'string' ? state : undefined;
}

function terminal(value: unknown, key: string): boolean {
  const state = stateOf(value, key);
  return state !== undefined && AI_TERMINAL_STATES.includes(state);
}

export class AiStudioResource extends Resource {
  /** `listAiStudioPresets`. */
  presets(creatorId: string, options?: CallOptions): Promise<ResponseBody<'listAiStudioPresets'>> {
    return this.invoke('listAiStudioPresets', { path: { creatorId } }, callOptions(options));
  }

  /** `createAiStudioImage` — CONDITIONAL; 202 with the generation while it runs. */
  createImage(creatorId: string, body: RequestBody<'createAiStudioImage'>, options?: CallOptions): Promise<ResponseBody<'createAiStudioImage'>> {
    return this.invoke('createAiStudioImage', { path: { creatorId }, body }, callOptions(options));
  }

  /** `rerollAiStudioImage` — CONDITIONAL. */
  reroll(creatorId: string, generationRef: string, options?: CallOptions): Promise<ResponseBody<'rerollAiStudioImage'>> {
    return this.invoke('rerollAiStudioImage', { path: { creatorId, generationRef } }, callOptions(options));
  }

  /** `varyAiStudioImage` — CONDITIONAL. */
  vary(
    creatorId: string,
    generationRef: string,
    body: RequestBody<'varyAiStudioImage'>,
    options?: CallOptions
  ): Promise<ResponseBody<'varyAiStudioImage'>> {
    return this.invoke('varyAiStudioImage', { path: { creatorId, generationRef }, body }, callOptions(options));
  }

  /** `cancelAiStudioImage` — CONDITIONAL; the route requires an `Idempotency-Key` (generated per call). */
  cancel(creatorId: string, generationRef: string, options?: CallOptions): Promise<ResponseBody<'cancelAiStudioImage'>> {
    return this.invoke('cancelAiStudioImage', { path: { creatorId, generationRef } }, callOptions(options));
  }

  /** `getAiStudioImage`. */
  get(creatorId: string, generationRef: string, options?: CallOptions): Promise<ResponseBody<'getAiStudioImage'>> {
    return this.invoke('getAiStudioImage', { path: { creatorId, generationRef } }, callOptions(options));
  }

  /** `getAiStudioImageFamily` — the generation with its rerolls and variations. */
  family(creatorId: string, generationRef: string, options?: CallOptions): Promise<ResponseBody<'getAiStudioImageFamily'>> {
    return this.invoke('getAiStudioImageFamily', { path: { creatorId, generationRef } }, callOptions(options));
  }

  /** Status waiter: poll `getAiStudioImage` until the generation is terminal. */
  waitForImage(
    creatorId: string,
    generationRef: string,
    options: PollOptions<ResponseBody<'getAiStudioImage'>> = {}
  ): Promise<ResponseBody<'getAiStudioImage'>> {
    return waitFor((signal) => this.get(creatorId, generationRef, signal === undefined ? {} : { signal }), {
      ...options,
      until: (value) => terminal(value, 'generation'),
    });
  }
}

export class AiWorkflowsResource extends Resource {
  /** `listAiWorkflows`. */
  list(creatorId: string, options?: CallOptions): Promise<ResponseBody<'listAiWorkflows'>> {
    return this.invoke('listAiWorkflows', { path: { creatorId } }, callOptions(options));
  }

  /** `createAiWorkflow` — CONDITIONAL. */
  create(creatorId: string, body: RequestBody<'createAiWorkflow'>, options?: CallOptions): Promise<ResponseBody<'createAiWorkflow'>> {
    return this.invoke('createAiWorkflow', { path: { creatorId }, body }, callOptions(options));
  }

  /** `remixAiWorkflow` — CONDITIONAL. */
  remix(creatorId: string, body: RequestBody<'remixAiWorkflow'>, options?: CallOptions): Promise<ResponseBody<'remixAiWorkflow'>> {
    return this.invoke('remixAiWorkflow', { path: { creatorId }, body }, callOptions(options));
  }

  /** `getAiWorkflow`. */
  get(creatorId: string, workflowRef: string, options?: CallOptions): Promise<ResponseBody<'getAiWorkflow'>> {
    return this.invoke('getAiWorkflow', { path: { creatorId, workflowRef } }, callOptions(options));
  }

  /** `getAiWorkflowRevision`. */
  revision(creatorId: string, workflowRef: string, revision: number, options?: CallOptions): Promise<ResponseBody<'getAiWorkflowRevision'>> {
    if (!Number.isSafeInteger(revision) || revision < 1) throw new RangeError('revision must be a positive integer');
    return this.invoke('getAiWorkflowRevision', { path: { creatorId, workflowRef, revision } }, callOptions(options));
  }

  /** `publishAiWorkflowRevision` — CONDITIONAL. */
  publishRevision(
    creatorId: string,
    workflowRef: string,
    body: RequestBody<'publishAiWorkflowRevision'>,
    options?: CallOptions
  ): Promise<ResponseBody<'publishAiWorkflowRevision'>> {
    return this.invoke('publishAiWorkflowRevision', { path: { creatorId, workflowRef }, body }, callOptions(options));
  }

  /** `listAiWorkflowRuns` (`workflow` filter). */
  runs(creatorId: string, query?: QueryParams<'listAiWorkflowRuns'>, options?: CallOptions): Promise<ResponseBody<'listAiWorkflowRuns'>> {
    return this.invoke('listAiWorkflowRuns', { path: { creatorId }, query }, callOptions(options));
  }

  /** `startAiWorkflowRun` — CONDITIONAL; 202 with the run while it runs. */
  startRun(creatorId: string, body: RequestBody<'startAiWorkflowRun'>, options?: CallOptions): Promise<ResponseBody<'startAiWorkflowRun'>> {
    return this.invoke('startAiWorkflowRun', { path: { creatorId }, body }, callOptions(options));
  }

  /** `getAiWorkflowRun`. */
  getRun(creatorId: string, runRef: string, options?: CallOptions): Promise<ResponseBody<'getAiWorkflowRun'>> {
    return this.invoke('getAiWorkflowRun', { path: { creatorId, runRef } }, callOptions(options));
  }

  /** `rerunAiWorkflowRun` — CONDITIONAL. */
  rerun(creatorId: string, runRef: string, options?: CallOptions): Promise<ResponseBody<'rerunAiWorkflowRun'>> {
    return this.invoke('rerunAiWorkflowRun', { path: { creatorId, runRef } }, callOptions(options));
  }

  /** Status waiter: poll `getAiWorkflowRun` until the run is terminal. */
  waitForRun(creatorId: string, runRef: string, options: PollOptions<ResponseBody<'getAiWorkflowRun'>> = {}): Promise<ResponseBody<'getAiWorkflowRun'>> {
    return waitFor((signal) => this.getRun(creatorId, runRef, signal === undefined ? {} : { signal }), {
      ...options,
      until: (value) => terminal(value, 'run'),
    });
  }
}

export class AiCopilotResource extends Resource {
  /** `submitAiCopilotTurn` — CONDITIONAL; 202 while the turn runs. */
  submitTurn(creatorId: string, body: RequestBody<'submitAiCopilotTurn'>, options?: CallOptions): Promise<ResponseBody<'submitAiCopilotTurn'>> {
    return this.invoke('submitAiCopilotTurn', { path: { creatorId }, body }, callOptions(options));
  }

  /** `getAiCopilotTurn` — read a turn back (its status, and the proposals it made once it finished). */
  turn(creatorId: string, turnRef: string, options?: CallOptions): Promise<ResponseBody<'getAiCopilotTurn'>> {
    return this.invoke('getAiCopilotTurn', { path: { creatorId, turnRef } }, callOptions(options));
  }

  /** `approveAiCopilotProposal` — CONDITIONAL: the proposal's act passes the same gate as the direct act. */
  approveProposal(creatorId: string, proposalRef: string, options?: CallOptions): Promise<ResponseBody<'approveAiCopilotProposal'>> {
    return this.invoke('approveAiCopilotProposal', { path: { creatorId, proposalRef } }, callOptions(options));
  }

  /** `rejectAiCopilotProposal` — CONDITIONAL. */
  rejectProposal(creatorId: string, proposalRef: string, options?: CallOptions): Promise<ResponseBody<'rejectAiCopilotProposal'>> {
    return this.invoke('rejectAiCopilotProposal', { path: { creatorId, proposalRef } }, callOptions(options));
  }

  /** `submitAiVoice` — CONDITIONAL (`write:ai:voice`; only where the creator's own likeness/voice permission allows). */
  submitVoice(creatorId: string, body: RequestBody<'submitAiVoice'>, options?: CallOptions): Promise<ResponseBody<'submitAiVoice'>> {
    return this.invoke('submitAiVoice', { path: { creatorId }, body }, callOptions(options));
  }
}

export class AiFanRepliesResource extends Resource {
  /** `createAiFanReplySuggestion` — CONDITIONAL; 202 while the suggestion is drafted. */
  suggest(creatorId: string, body: RequestBody<'createAiFanReplySuggestion'>, options?: CallOptions): Promise<ResponseBody<'createAiFanReplySuggestion'>> {
    return this.invoke('createAiFanReplySuggestion', { path: { creatorId }, body }, callOptions(options));
  }

  /** `getAiFanReplySuggestion` — `PENDING | READY | FAILED`. */
  getSuggestion(creatorId: string, suggestionRef: string, options?: CallOptions): Promise<ResponseBody<'getAiFanReplySuggestion'>> {
    return this.invoke('getAiFanReplySuggestion', { path: { creatorId, suggestionRef } }, callOptions(options));
  }

  /** Status waiter: poll `getAiFanReplySuggestion` until `READY` or `FAILED`. */
  waitForSuggestion(
    creatorId: string,
    suggestionRef: string,
    options: PollOptions<ResponseBody<'getAiFanReplySuggestion'>> = {}
  ): Promise<ResponseBody<'getAiFanReplySuggestion'>> {
    return waitFor((signal) => this.getSuggestion(creatorId, suggestionRef, signal === undefined ? {} : { signal }), {
      ...options,
      until: (value) => terminal(value, 'suggestion'),
    });
  }

  /** `sendAiFanReply` — CONDITIONAL; sends a (possibly edited) suggestion as the creator. */
  async send(creatorId: string, body: RequestBody<'sendAiFanReply'>, options?: CallOptions): Promise<ResponseBody<'sendAiFanReply'>> {
    return this.invoke('sendAiFanReply', { path: { creatorId }, body: withAuthorship(body) }, callOptions(options));
  }
}

export class AiAutomationsResource extends Resource {
  /** `getAiAutomationCapabilities`. */
  capabilities(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getAiAutomationCapabilities'>> {
    return this.invoke('getAiAutomationCapabilities', { path: { creatorId } }, callOptions(options));
  }

  /** `listAiAutomations`. */
  list(creatorId: string, options?: CallOptions): Promise<ResponseBody<'listAiAutomations'>> {
    return this.invoke('listAiAutomations', { path: { creatorId } }, callOptions(options));
  }

  /** `createAiAutomation` — CONDITIONAL. */
  create(creatorId: string, body: RequestBody<'createAiAutomation'>, options?: CallOptions): Promise<ResponseBody<'createAiAutomation'>> {
    return this.invoke('createAiAutomation', { path: { creatorId }, body }, callOptions(options));
  }

  /** `getAiAutomation`. */
  get(creatorId: string, automationRef: string, options?: CallOptions): Promise<ResponseBody<'getAiAutomation'>> {
    return this.invoke('getAiAutomation', { path: { creatorId, automationRef } }, callOptions(options));
  }

  /** `publishAiAutomationRevision` — CONDITIONAL. */
  publishRevision(
    creatorId: string,
    automationRef: string,
    body: RequestBody<'publishAiAutomationRevision'>,
    options?: CallOptions
  ): Promise<ResponseBody<'publishAiAutomationRevision'>> {
    return this.invoke('publishAiAutomationRevision', { path: { creatorId, automationRef }, body }, callOptions(options));
  }

  /** `setAiAutomationState` — CONDITIONAL (enabling needs `write:automations:enable`); keyed (generated `Idempotency-Key`). */
  setState(
    creatorId: string,
    automationRef: string,
    body: RequestBody<'setAiAutomationState'>,
    options?: CallOptions
  ): Promise<ResponseBody<'setAiAutomationState'>> {
    return this.invoke('setAiAutomationState', { path: { creatorId, automationRef }, body }, callOptions(options));
  }

  /** `listAiAutomationRuns` — runs of every automation. */
  runs(creatorId: string, options?: CallOptions): Promise<ResponseBody<'listAiAutomationRuns'>> {
    return this.invoke('listAiAutomationRuns', { path: { creatorId } }, callOptions(options));
  }

  /** `listAiAutomationRunsFor` — runs of one automation. */
  runsFor(creatorId: string, automationRef: string, options?: CallOptions): Promise<ResponseBody<'listAiAutomationRunsFor'>> {
    return this.invoke('listAiAutomationRunsFor', { path: { creatorId, automationRef } }, callOptions(options));
  }

  /** `getAiAutomationRun`. */
  getRun(creatorId: string, runRef: string, options?: CallOptions): Promise<ResponseBody<'getAiAutomationRun'>> {
    return this.invoke('getAiAutomationRun', { path: { creatorId, runRef } }, callOptions(options));
  }

  /** `cancelAiAutomationRun` — CONDITIONAL; keyed (generated `Idempotency-Key`). */
  cancelRun(creatorId: string, runRef: string, options?: CallOptions): Promise<ResponseBody<'cancelAiAutomationRun'>> {
    return this.invoke('cancelAiAutomationRun', { path: { creatorId, runRef } }, callOptions(options));
  }

  /** `runAiAutomationNow` — CONDITIONAL. */
  runNow(
    creatorId: string,
    automationRef: string,
    body: RequestBody<'runAiAutomationNow'>,
    options?: CallOptions
  ): Promise<ResponseBody<'runAiAutomationNow'>> {
    return this.invoke('runAiAutomationNow', { path: { creatorId, automationRef }, body }, callOptions(options));
  }

  /** `getAiAutomationProjection` — what the automation would do next. */
  projection(creatorId: string, automationRef: string, options?: CallOptions): Promise<ResponseBody<'getAiAutomationProjection'>> {
    return this.invoke('getAiAutomationProjection', { path: { creatorId, automationRef } }, callOptions(options));
  }

  /** `listAiAutomationEvents`. */
  events(creatorId: string, automationRef: string, options?: CallOptions): Promise<ResponseBody<'listAiAutomationEvents'>> {
    return this.invoke('listAiAutomationEvents', { path: { creatorId, automationRef } }, callOptions(options));
  }

  /** Status waiter: poll `getAiAutomationRun` until the run is terminal (`SUCCEEDED | FAILED | CANCELLED`). */
  waitForRun(creatorId: string, runRef: string, options: PollOptions<ResponseBody<'getAiAutomationRun'>> = {}): Promise<ResponseBody<'getAiAutomationRun'>> {
    return waitFor((signal) => this.getRun(creatorId, runRef, signal === undefined ? {} : { signal }), {
      ...options,
      until: (value) => terminal(value, 'run'),
    });
  }
}

export class AiResource extends Resource {
  readonly studio: AiStudioResource;
  readonly workflows: AiWorkflowsResource;
  readonly copilot: AiCopilotResource;
  readonly fanReplies: AiFanRepliesResource;
  readonly automations: AiAutomationsResource;

  constructor(http: HttpClient) {
    super(http);
    this.studio = new AiStudioResource(http);
    this.workflows = new AiWorkflowsResource(http);
    this.copilot = new AiCopilotResource(http);
    this.fanReplies = new AiFanRepliesResource(http);
    this.automations = new AiAutomationsResource(http);
  }

  /** `getAiIdentityMinimal` — the creator's AI identity, minimal read. */
  identity(creatorId: string, options?: CallOptions): Promise<ResponseBody<'getAiIdentityMinimal'>> {
    return this.invoke('getAiIdentityMinimal', { path: { creatorId } }, callOptions(options));
  }
}
