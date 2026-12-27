/* eslint-disable */
/**
 * GENERATED — do not edit. Request and response types of the operations in src/contract.ts, generated from the Partner
 * API OpenAPI document. Use the aliases in src/operations.ts (`Schemas`, `RequestBody<Id>`, `ResponseBody<Id>`,
 * …) rather than these raw interfaces.
 */
export interface paths {
    "/partner/v1/accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listAccounts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/account-health": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getAccountHealth"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/automations": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listAiAutomations"];
        put?: never;
        post: operations["createAiAutomation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/automations/{automationRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getAiAutomation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/automations/{automationRef}/events": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listAiAutomationEvents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/automations/{automationRef}/projection": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getAiAutomationProjection"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/automations/{automationRef}/revisions": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["publishAiAutomationRevision"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/automations/{automationRef}/runs": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listAiAutomationRunsFor"];
        put?: never;
        post: operations["runAiAutomationNow"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/automations/{automationRef}/state": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["setAiAutomationState"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/automations/capabilities": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getAiAutomationCapabilities"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/automations/runs": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listAiAutomationRuns"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/automations/runs/{runRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                runRef: components["parameters"]["AiRunRefPath"];
            };
            cookie?: never;
        };
        get: operations["getAiAutomationRun"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/automations/runs/{runRef}/cancel": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                runRef: components["parameters"]["AiRunRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["cancelAiAutomationRun"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/copilot/proposals/{proposalRef}/approve": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["AiProposalRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["approveAiCopilotProposal"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/copilot/proposals/{proposalRef}/reject": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["AiProposalRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["rejectAiCopilotProposal"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/copilot/turns": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["submitAiCopilotTurn"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/copilot/turns/{turnRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                turnRef: components["parameters"]["AiTurnRefPath"];
            };
            cookie?: never;
        };
        get: operations["getAiCopilotTurn"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/copilot/voice": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["submitAiVoice"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/fan-replies/sends": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["sendAiFanReply"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/fan-replies/suggestions": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createAiFanReplySuggestion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/fan-replies/suggestions/{suggestionRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                suggestionRef: components["parameters"]["AiSuggestionRefPath"];
            };
            cookie?: never;
        };
        get: operations["getAiFanReplySuggestion"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/identity": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getAiIdentityMinimal"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/studio/images": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createAiStudioImage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/studio/images/{generationRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                generationRef: components["parameters"]["AiGenerationRefPath"];
            };
            cookie?: never;
        };
        get: operations["getAiStudioImage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/studio/images/{generationRef}/cancel": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                generationRef: components["parameters"]["AiGenerationRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["cancelAiStudioImage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/studio/images/{generationRef}/family": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                generationRef: components["parameters"]["AiGenerationRefPath"];
            };
            cookie?: never;
        };
        get: operations["getAiStudioImageFamily"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/studio/images/{generationRef}/rerolls": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                generationRef: components["parameters"]["AiGenerationRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["rerollAiStudioImage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/studio/images/{generationRef}/variations": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                generationRef: components["parameters"]["AiGenerationRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["varyAiStudioImage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/studio/presets": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listAiStudioPresets"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/workflows": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listAiWorkflows"];
        put?: never;
        post: operations["createAiWorkflow"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/workflows/{workflowRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                workflowRef: components["parameters"]["AiWorkflowRefPath"];
            };
            cookie?: never;
        };
        get: operations["getAiWorkflow"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/workflows/{workflowRef}/revisions": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                workflowRef: components["parameters"]["AiWorkflowRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["publishAiWorkflowRevision"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/workflows/{workflowRef}/revisions/{revision}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                revision: components["parameters"]["AiWorkflowRevisionPath"];
                workflowRef: components["parameters"]["AiWorkflowRefPath"];
            };
            cookie?: never;
        };
        get: operations["getAiWorkflowRevision"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/workflows/remixes": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["remixAiWorkflow"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/workflows/runs": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listAiWorkflowRuns"];
        put?: never;
        post: operations["startAiWorkflowRun"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/workflows/runs/{runRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                runRef: components["parameters"]["AiRunRefPath"];
            };
            cookie?: never;
        };
        get: operations["getAiWorkflowRun"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ai/workflows/runs/{runRef}/reruns": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                runRef: components["parameters"]["AiRunRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["rerunAiWorkflowRun"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/buyer-interest": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listBuyerInterest"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/buyers/{buyerRef}/conversation": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                buyerRef: components["parameters"]["BuyerRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["openBuyerConversation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/buyers/{buyerRef}/interest": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                buyerRef: components["parameters"]["BuyerRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getBuyerInterest"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/comments/{commentId}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                commentId: components["parameters"]["CommentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteOwnContentComment"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/content": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listContent"];
        put?: never;
        post: operations["createContent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/content/{contentId}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getContent"];
        put?: never;
        post?: never;
        delete: operations["deleteContent"];
        options?: never;
        head?: never;
        patch: operations["updateContent"];
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/content/{contentId}/attachments": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listContentAttachments"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/content/{contentId}/attachments/{mediaAssetId}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["attachContentMedia"];
        post?: never;
        delete: operations["detachContentMedia"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/content/{contentId}/attachments/order": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["reorderContentAttachments"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/content/{contentId}/comments": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listContentComments"];
        put?: never;
        post: operations["replyToContentComment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/content/{contentId}/comments/{commentId}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                commentId: components["parameters"]["CommentIdPath"];
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["removeContentComment"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/content/{contentId}/schedule": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["scheduleContent"];
        post?: never;
        delete: operations["unscheduleContent"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listConversations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/archive": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["archiveConversation"];
        post?: never;
        delete: operations["unarchiveConversation"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/block": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getConversationBlock"];
        put: operations["blockConversationCounterpart"];
        post?: never;
        delete: operations["unblockConversationCounterpart"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/context": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getBuyerContext"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/handoff": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["handoffConversation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/lease": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getConversationLease"];
        put?: never;
        post: operations["manageConversationLease"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/links": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listConversationLinks"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/media": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listConversationMedia"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/messages": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMessages"];
        put?: never;
        post: operations["sendMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/messages/{messageId}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                messageId: components["parameters"]["MessageIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["retractMessage"];
        options?: never;
        head?: never;
        patch: operations["editMessage"];
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/messages/{messageId}/reactions": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                messageId: components["parameters"]["MessageIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["toggleMessageReaction"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/messages/{messageId}/report": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                messageId: components["parameters"]["MessageIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reportMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/messages/{messageId}/status": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                messageId: components["parameters"]["MessageIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMessageStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/messages/after": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMessagesAfter"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/messages/search": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["searchConversationMessages"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/messages/window": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMessageWindow"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/mute": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["muteConversationFan"];
        post?: never;
        delete: operations["unmuteConversationFan"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/nickname": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["setConversationNickname"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/paid-messages": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["sendPaidMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/paid-messages/quote": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["quotePaidMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/pin": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["pinMessage"];
        post?: never;
        delete: operations["unpinMessage"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/presence": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getConversationPresence"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/read": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["markConversationRead"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/snooze": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["snoozeConversation"];
        post?: never;
        delete: operations["unsnoozeConversation"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/{conversationId}/triage/{mark}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                mark: string;
            };
            cookie?: never;
        };
        get?: never;
        put: operations["setConversationTriageMark"];
        post?: never;
        delete: operations["clearConversationTriageMark"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/pinned": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listPinnedConversations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/presence": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listConversationPresence"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/spend": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listConversationSpend"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/triage": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getConversationTriage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/conversations/unread": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getUnreadCount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/earnings-goal": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getEarningsGoal"];
        put: operations["setEarningsGoal"];
        post?: never;
        delete: operations["resetEarningsGoal"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/economics-terms": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getEconomicsTerms"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fan-lists": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listFanLists"];
        put?: never;
        post: operations["createFanList"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fan-lists/{listKey}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listKey: components["parameters"]["ListKeyPath"];
            };
            cookie?: never;
        };
        get: operations["getFanList"];
        put?: never;
        post?: never;
        delete: operations["deleteFanList"];
        options?: never;
        head?: never;
        patch: operations["renameFanList"];
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fan-lists/{listKey}/members": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listKey: components["parameters"]["ListKeyPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["addFanListMembers"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fan-lists/{listKey}/members/remove": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listKey: components["parameters"]["ListKeyPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["removeFanListMembers"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fans": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listFans"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fans/{fanRef}/block": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        get: operations["getFanBlock"];
        put: operations["blockFan"];
        post?: never;
        delete: operations["unblockFan"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fans/{fanRef}/conversation": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["openFanConversation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fans/{fanRef}/mute": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["muteFan"];
        post?: never;
        delete: operations["unmuteFan"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fans/{fanRef}/nickname": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["setFanNickname"];
        post?: never;
        delete: operations["clearFanNickname"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fans/{fanRef}/notes": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        get: operations["listFanNotes"];
        put?: never;
        post: operations["createFanNote"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fans/{fanRef}/notes/{noteRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
                noteRef: components["parameters"]["NoteRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["editFanNote"];
        post?: never;
        delete: operations["deleteFanNote"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fans/{fanRef}/notes/{noteRef}/favourite": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
                noteRef: components["parameters"]["NoteRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["favouriteFanNote"];
        post?: never;
        delete: operations["unfavouriteFanNote"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fans/counts": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getFanCounts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fans/presence": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getFanPresence"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/fans/top": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listTopFans"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/ice-breaker": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getIceBreaker"];
        put: operations["upsertIceBreaker"];
        post?: never;
        delete: operations["deleteIceBreaker"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/insights": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getInsights"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/insights/feed": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listInsightsFeed"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/links": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMarketingLinks"];
        put?: never;
        post: operations["createMarketingLink"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/links/{ref}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                ref: components["parameters"]["LinkRefPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketingLink"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["updateMarketingLink"];
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/deals": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMarketplaceDeals"];
        put?: never;
        post: operations["recordMarketplaceDeal"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/deals/{dealRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                dealRef: components["parameters"]["MarketplaceDealRefPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketplaceDeal"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/deals/{dealRef}/order": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                dealRef: components["parameters"]["MarketplaceDealRefPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketplaceDealOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/listings": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMarketplaceListings"];
        put?: never;
        post: operations["createMarketplaceListing"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/listings/{listingRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketplaceListing"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/listings/{listingRef}/archive": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["archiveMarketplaceListing"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/listings/{listingRef}/cover": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["setMarketplaceListingCover"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/listings/{listingRef}/offer": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketplaceListingOffer"];
        put: operations["replaceMarketplaceListingOffer"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/listings/{listingRef}/pause": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["pauseMarketplaceListing"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/listings/{listingRef}/presentation": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["updateMarketplaceListingPresentation"];
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/listings/{listingRef}/publish": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["publishMarketplaceListing"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/listings/{listingRef}/samples": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketplaceListingSamples"];
        put: operations["replaceMarketplaceListingSamples"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/listings/{listingRef}/terms": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["updateMarketplaceListingTerms"];
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/negotiation-summaries": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMarketplaceNegotiationSummaries"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/orders/{orderRef}/delivery": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderRef: components["parameters"]["MarketplaceOrderRefPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketplaceSellerDelivery"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/proposals": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMarketplaceNegotiations"];
        put?: never;
        post: operations["openMarketplaceNegotiation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/proposals/{proposalRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketplaceNegotiation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/proposals/{proposalRef}/accept": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["acceptMarketplaceNegotiation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/proposals/{proposalRef}/counter": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["counterMarketplaceNegotiation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/proposals/{proposalRef}/decline": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["declineMarketplaceNegotiation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/proposals/{proposalRef}/offers": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        get: operations["listMarketplaceNegotiationOffers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/proposals/{proposalRef}/withdraw": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["withdrawMarketplaceNegotiation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/requests/inbox": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMarketplaceInboxRequests"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/requests/inbox/{requestRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                requestRef: components["parameters"]["MarketplaceRequestRefPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketplaceInboxRequest"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/requests/inbox/{requestRef}/decline": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                requestRef: components["parameters"]["MarketplaceRequestRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["declineMarketplaceInboxRequest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/requests/matches": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMarketplaceMatches"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/requests/matches/{matchRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                matchRef: components["parameters"]["MarketplaceMatchRefPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketplaceMatch"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/requests/matches/{matchRef}/accept": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                matchRef: components["parameters"]["MarketplaceMatchRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["acceptMarketplaceMatch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/requests/matches/{matchRef}/decline": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                matchRef: components["parameters"]["MarketplaceMatchRefPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["declineMarketplaceMatch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/workspace": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketplaceWorkspace"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/marketplace/workspace/counts": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMarketplaceWorkspaceCounts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/mass-message-insights": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMassMessageInsights"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/mass-messages": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMassMessages"];
        put?: never;
        post: operations["createMassMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/mass-messages/{mid}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mid: components["parameters"]["MassMessageIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMassMessage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["updateMassMessage"];
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/mass-messages/{mid}/cancel": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mid: components["parameters"]["MassMessageIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["cancelMassMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/mass-messages/{mid}/opens": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mid: components["parameters"]["MassMessageIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMassMessageOpens"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/mass-messages/{mid}/queue": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mid: components["parameters"]["MassMessageIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["queueMassMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/albums": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMediaAlbums"];
        put?: never;
        post: operations["createMediaAlbum"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/albums/{albumId}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMediaAlbum"];
        put?: never;
        post?: never;
        delete: operations["deleteMediaAlbum"];
        options?: never;
        head?: never;
        patch: operations["updateMediaAlbum"];
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/albums/{albumId}/archive": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["archiveMediaAlbum"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/albums/{albumId}/assets": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMediaAlbumAssets"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/albums/{albumId}/assets/{mediaAssetId}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["addMediaAlbumAsset"];
        post?: never;
        delete: operations["removeMediaAlbumAsset"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/albums/{albumId}/restore": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["restoreMediaAlbum"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMediaAssets"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets/{mediaAssetId}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMediaAsset"];
        put?: never;
        post?: never;
        delete: operations["deleteMediaAsset"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets/{mediaAssetId}/archive": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["archiveMediaAsset"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets/{mediaAssetId}/asking-price": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["setMediaAssetAskingPrice"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets/{mediaAssetId}/bytes": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        get: operations["fetchMediaAssetBytes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets/{mediaAssetId}/fetch-grant": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createMediaFetchGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets/{mediaAssetId}/maturity": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMediaAssetMaturity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets/{mediaAssetId}/restore": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["restoreMediaAsset"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets/{mediaAssetId}/tags": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMediaAssetTags"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets/{mediaAssetId}/tags/{tagId}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
                tagId: components["parameters"]["TagIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put: operations["assignMediaAssetTag"];
        post?: never;
        delete: operations["unassignMediaAssetTag"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets/{mediaAssetId}/usage": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMediaAssetUsage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/assets/status": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMediaAssetStatuses"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/provider-assets/imports": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["importProviderAsset"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/provider-assets/search": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["searchProviderAssets"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/storage": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getMediaStorage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/tags": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMediaTags"];
        put?: never;
        post: operations["createMediaTag"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/tags/{tagId}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                tagId: components["parameters"]["TagIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteMediaTag"];
        options?: never;
        head?: never;
        patch: operations["renameMediaTag"];
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/uploads": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createUploadSession"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/uploads/{uploadSessionId}/abort": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                uploadSessionId: components["parameters"]["UploadSessionIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["abortUploadSession"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/uploads/{uploadSessionId}/finalize": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                uploadSessionId: components["parameters"]["UploadSessionIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["finalizeUploadSession"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/media/uploads/{uploadSessionId}/parts": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                uploadSessionId: components["parameters"]["UploadSessionIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["signUploadParts"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/message-automations": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMessageAutomations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/message-automations/{trigger}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                trigger: components["parameters"]["AutomationTriggerPath"];
            };
            cookie?: never;
        };
        get: operations["getMessageAutomation"];
        put: operations["upsertMessageAutomation"];
        post?: never;
        delete: operations["deleteMessageAutomation"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/message-automations/{trigger}/history": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                trigger: components["parameters"]["AutomationTriggerPath"];
            };
            cookie?: never;
        };
        get: operations["listMessageAutomationHistory"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/message-templates": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listMessageTemplates"];
        put?: never;
        post: operations["createMessageTemplate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/message-templates/{templateRef}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                templateRef: string;
            };
            cookie?: never;
        };
        get?: never;
        put: operations["updateMessageTemplate"];
        post?: never;
        delete: operations["deleteMessageTemplate"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/order-conversations": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listCreatorOrderConversations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/order-conversations/{conversationId}/read": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["markCreatorOrderConversationRead"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/order-conversations/counterparts": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listCreatorOrderCounterparts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/orders": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listCreatorOrders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/orders/{orderId}": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        get: operations["getCreatorOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/orders/{orderId}/acknowledgement": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["acknowledgeCreatorOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/orders/{orderId}/claims": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        get: operations["getCreatorOrderClaims"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/orders/{orderId}/claims/{claimRef}/response": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                claimRef: components["parameters"]["ClaimRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["respondToCreatorOrderClaim"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/orders/{orderId}/delivery": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["deliverCreatorOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/orders/{orderId}/messages": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        get: operations["getCreatorOrderThread"];
        put?: never;
        post: operations["sendCreatorOrderMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/paid-messages/quote": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["quoteCreatorPaidPrice"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/profile": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getAccountProfile"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["updateAccountProfile"];
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/refund-requests": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listCreatorRefundRequests"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/sales-summary": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getSalesSummary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/storefront": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getStorefront"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["updateStorefront"];
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/storefront/rotate-link": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["rotateStorefrontLink"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/subscriber-count": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getSubscriberCount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/subscribers": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["listSubscribers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/subscription-plan": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get: operations["getSubscriptionPlan"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/accounts/{creatorId}/subscription-plan/versions": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createSubscriptionPlanVersion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/app/capabilities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getApplicationCapabilities"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/app/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getApplicationMe"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/bulk/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["bulkSendMessages"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listEvents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/events/checkpoints": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getEventCheckpoint"];
        put?: never;
        post: operations["commitEventCheckpoint"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/oauth/revoke": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["revokeToken"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/oauth/token": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["issueToken"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/sandbox/creators/{creatorId}/simulate/interest": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["simulateSandboxInterest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/sandbox/creators/{creatorId}/simulate/message": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["simulateSandboxMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/sandbox/creators/{creatorId}/simulate/order": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["simulateSandboxOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/sandbox/creators/{creatorId}/simulate/ppv-unlock": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["simulateSandboxPpvUnlock"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/sandbox/creators/{creatorId}/simulate/subscription": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["simulateSandboxSubscription"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/partner/v1/sandbox/creators/{creatorId}/simulate/tip": {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["simulateSandboxTip"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Account: {
            creatorId: string;
            displayName: string;
            handle: string;
            scopes: string[];
        };
        AccountProfile: {
            avatarMediaAssetId: string | null;
            avatarUrl: string | null;
            bio: string | null;
            conversationCount: number;
            creatorEarningsCents: number | null;
            creatorId: string;
            displayName: string;
            grossRevenueCents: number | null;
            handle: string;
            isActive: boolean;
            otherCurrencyOrders: number | null;
            paidOrderCount: number | null;
            photoCount: number;
            storefrontPublished: boolean;
            subscriberCount: number;
            videoCount: number;
        };
        AcknowledgedResult: {
            /** @enum {boolean} */
            acknowledged: true;
        };
        /** @enum {string} */
        ActionRequestReason: "NO_POLICY" | "POLICY_REQUIRES_APPROVAL" | "LIMIT_EXCEEDED";
        /** @enum {string} */
        ActionRequestStatus: "PENDING" | "APPROVED" | "DECLINED" | "EXPIRED" | "CONSUMED" | "REVOKED";
        AiAutomation: {
            automationRef: string;
            enabled?: boolean;
            name?: string;
            paused?: boolean;
        } & {
            [key: string]: unknown;
        };
        AiAutomationCapabilities: {
            [key: string]: unknown;
        };
        AiAutomationCreateRequest: {
            definition: {
                [key: string]: unknown;
            };
            name: string;
        };
        AiAutomationRevisionRequest: {
            approve?: boolean;
            definition: {
                [key: string]: unknown;
            };
        };
        AiAutomationRunRequest: {
            dryRun?: boolean;
        };
        AiAutomationStateRequest: {
            enabled?: boolean;
            paused?: boolean;
        };
        AiCopilotProposalApproveRequest: {
            /** @enum {string} */
            authorship?: "AI_AUTOMATED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT";
            operatorRef?: string;
        };
        AiCopilotProposalDecision: {
            alreadyDecided: boolean;
            proposal: {
                ref?: string;
                state?: string;
            };
        };
        AiCopilotTurnEnvelope: {
            turn: {
                [key: string]: unknown;
            };
        };
        AiCopilotTurnRequest: {
            conversationRef?: string;
            maturity?: components["schemas"]["AiMaturity"];
            prompt: string;
        };
        AiFanReplySendRequest: {
            attachmentRefs?: string[];
            /** @enum {string} */
            authorship?: "AI_AUTOMATED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT";
            automationRunId?: string;
            body: string;
            conversationRef: string;
            expectedLastMessageId?: string;
            fencingToken?: string | number;
            humanComposed?: boolean;
            operatorRef?: string;
            takeover?: boolean;
        };
        AiFanReplySent: {
            alreadySent: boolean;
            message: {
                ref: string;
            };
        };
        AiFanReplySuggestion: {
            suggestion: {
                failure?: {
                    code?: string;
                    message?: string;
                };
                /** @enum {string} */
                state: "PENDING" | "READY" | "FAILED";
                text?: string;
            };
        };
        AiFanReplySuggestionAccepted: {
            suggestion: {
                generationRef: string;
            };
        };
        AiFanReplySuggestionRequest: {
            conversationRef: string;
            intent?: string;
            maturity?: components["schemas"]["AiMaturity"];
        };
        AiGenerationEnvelope: {
            generation: components["schemas"]["AiStudioImage"];
        };
        AiGenerationList: {
            generations: components["schemas"]["AiStudioImage"][];
        };
        AiIdentityMinimalEnvelope: {
            identity: {
                likenessConsented: boolean;
                /** Format: date-time */
                observedAt: string;
                permissions: {
                    adultContentGeneration?: boolean;
                    adultIdentityUse?: boolean;
                    allowIdentityUse?: boolean;
                    allowTraining?: boolean;
                    autonomousActions?: boolean;
                    generateImages?: boolean;
                    generateText?: boolean;
                    generateVideo?: boolean;
                    generateVoice?: boolean;
                };
                registeredIdentityRoles: string[];
                voiceConsented: boolean;
            };
        };
        AiItems: {
            items: components["schemas"]["AiOpaqueObject"][];
        };
        /** @enum {string} */
        AiMaturity: "NON_ADULT" | "ADULT" | "UNKNOWN";
        AiOpaqueObject: {
            [key: string]: unknown;
        };
        AiStudioCancelResult: {
            generation?: components["schemas"]["AiStudioImage"];
            /** @enum {string} */
            outcome: "CANCELLED" | "CANCELLATION_REQUESTED";
        };
        AiStudioImage: {
            origin?: string;
            parentRef?: string | null;
            ref: string;
            rootRef?: string | null;
            state: string;
        } & {
            [key: string]: unknown;
        };
        AiStudioImageOptions: {
            /** @enum {string} */
            aspectRatio?: "1:1" | "4:5" | "3:2" | "2:3" | "16:9" | "9:16";
            avoid?: string;
            commercialUse?: boolean;
            /** @enum {string} */
            look?: "NATURAL" | "EDITORIAL" | "CINEMATIC" | "ILLUSTRATION" | "PRODUCT";
            outputCount?: number;
            /** @enum {string} */
            outputFormat?: "png" | "jpeg" | "webp";
            /** @enum {string} */
            quality?: "AUTO" | "DRAFT" | "STANDARD" | "PREMIUM";
            /** @enum {string} */
            subject?: "GENERIC" | "CREATOR";
        };
        AiStudioImageRequest: {
            jurisdiction?: string;
            maturity?: components["schemas"]["AiMaturity"];
            options?: components["schemas"]["AiStudioImageOptions"];
            prompt: string;
        };
        AiStudioPresets: {
            presets: {
                [key: string]: unknown;
            };
        };
        AiStudioVariationRequest: {
            maturity?: components["schemas"]["AiMaturity"];
            options?: components["schemas"]["AiStudioImageOptions"];
            prompt?: string;
        };
        AiVoiceAccepted: {
            voice: {
                generationRef: string;
            };
        };
        AiVoiceRequest: {
            /** @enum {string} */
            intent?: "SPEAK" | "CLONE";
            maturity?: components["schemas"]["AiMaturity"];
            script: string;
            /** @enum {string} */
            subject?: "GENERIC" | "CREATOR";
        };
        AiWorkflowDefinitionRequest: {
            definition: {
                [key: string]: unknown;
            };
        };
        AiWorkflowEnvelope: {
            workflow: components["schemas"]["AiOpaqueObject"];
        };
        AiWorkflowList: {
            workflows: components["schemas"]["AiOpaqueObject"][];
        };
        AiWorkflowRemixRequest: {
            definition?: {
                [key: string]: unknown;
            };
            runRef: string;
        };
        AiWorkflowRunEnvelope: {
            run: components["schemas"]["AiOpaqueObject"];
        };
        AiWorkflowRunList: {
            runs: components["schemas"]["AiOpaqueObject"][];
        };
        AiWorkflowRunRequest: {
            bindings?: {
                assetRef?: string;
                identityRef?: string;
                /** @enum {string} */
                kind: "ASSET" | "IDENTITY" | "VALUE";
                role: string;
                value?: string;
            }[];
            maturity?: components["schemas"]["AiMaturity"];
            profile?: string;
            revision?: number;
            templateRef: string;
        };
        /** @enum {string} */
        ApplicationEnvironment: "LIVE" | "SANDBOX";
        ApplicationMe: {
            agency: {
                id: string;
            };
            application: {
                allowedScopes: components["schemas"]["ApplicationScope"][];
                clientId: string;
                /** Format: date-time */
                createdAt: string;
                environment: components["schemas"]["ApplicationEnvironment"];
                /** Format: uuid */
                id: string;
                /** Format: date-time */
                lastUsedAt: string | null;
                name: string;
                status: components["schemas"]["ApplicationStatus"];
            };
            environment: components["schemas"]["ApplicationEnvironment"];
            rateLimits: components["schemas"]["ApplicationRateLimits"];
            scopes: components["schemas"]["ApplicationScope"][];
        };
        ApplicationRateLimits: {
            /** @constant */
            bucket: "application";
            maxScopesPerToken?: number;
            requestsPerWindow: number;
            windowSeconds: number;
        };
        /** @enum {string} */
        ApplicationScope: "read:profile" | "write:profile" | "read:messages" | "write:messages" | "read:subscribers" | "write:subscribers" | "read:content" | "write:content" | "read:analytics" | "read:mass_messages" | "write:mass_messages" | "read:ice_breaker" | "write:ice_breaker" | "write:paid_messages" | "read:ai" | "write:ai" | "write:ai:voice" | "read:automations" | "write:automations" | "write:automations:enable" | "read:revenue" | "write:messages:automated" | "read:media" | "read:buyer_context" | "read:receipts" | "read:marketplace" | "write:marketplace" | "money:marketplace" | "read:orders" | "write:orders" | "write:orders:fulfilment" | "write:messages:operator" | "write:media" | "delete:media" | "money:media" | "write:messages:view_once" | "write:blocks" | "write:reports" | "read:notes" | "write:notes" | "read:subscribers:spend" | "read:presence" | "read:links" | "write:links" | "write:goals" | "delete:content" | "money:subscription" | "money:storefront" | "delete:storefront_link" | "delete:comments" | "read:buyer_interest";
        /** @enum {string} */
        ApplicationStatus: "PENDING_REVIEW" | "ACTIVE" | "DISABLED" | "REVOKED";
        ApplicationTokenResponse: {
            access_token: string;
            expires_in: number;
            scope: string;
            /** @constant */
            token_type: "Bearer";
        };
        ApplicationTokenRevocationRequest: {
            client_assertion?: string;
            /** @constant */
            client_assertion_type?: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer";
            client_id?: string;
            client_secret?: string;
            token: string;
            token_type_hint?: string;
        };
        ApprovalRequired: {
            approvalId: string;
            /** @enum {string} */
            code: "APPROVAL_REQUIRED";
            error: string;
            /** Format: date-time */
            expiresAt: string;
            reason: components["schemas"]["ActionRequestReason"];
            requestId?: string | null;
            status: components["schemas"]["ActionRequestStatus"];
        };
        AssetDeleted: {
            /** @constant */
            deleted: true;
            mediaAssetId: string;
        };
        AssetLifecycleResult: {
            /** @enum {string} */
            lifecycleState: "ACTIVE" | "ARCHIVED";
            mediaAssetId: string;
        };
        /** @enum {string} */
        Authorship: "UNRECORDED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT" | "AI_GENERATED_APPROVED" | "AI_AUTOMATED" | "PLATFORM_AUTOMATED";
        BlockChange: {
            blocked: boolean;
            changed: boolean;
        };
        BlockState: {
            blocked: boolean;
            blockedByYou: boolean;
        };
        BulkMessagesRequest: {
            items: {
                attachments?: string[];
                authorship?: components["schemas"]["Authorship"];
                body: string;
                conversationId: string;
                creatorId: string;
                /** Format: date-time */
                expiresAt?: string;
                fencingToken?: components["schemas"]["FencingToken"];
                operatorRef?: string;
                viewOnce?: boolean;
            }[];
        };
        BulkMessagesResult: {
            items: {
                error?: components["schemas"]["Error"];
                index: number;
                message?: components["schemas"]["DirectMessage"];
                status: number;
            }[];
        };
        /** @enum {string} */
        BuyerContactRefusal: "NO_RECENT_INTEREST" | "ACTIVITY_SHARING_OFF" | "BLOCKED" | "MUTED" | "PROMOTIONAL_OPT_OUT";
        BuyerContext: {
            buyerRef: string | null;
            isSubscriber: boolean;
            label: string;
            tier: components["schemas"]["SpendTier"];
        };
        BuyerConversationOpened: {
            coldContact: boolean;
            conversationId: string;
            opened: boolean;
        };
        BuyerInterestContact: {
            eligible: boolean;
            reason: components["schemas"]["BuyerContactRefusal"] | null;
        };
        BuyerInterestDay: {
            count: number;
            /** Format: date */
            day: string;
            /** Format: date-time */
            lastAt: string;
            signal: components["schemas"]["BuyerInterestSignal"];
        };
        BuyerInterestDetail: {
            days: components["schemas"]["BuyerInterestDay"][];
            interest: components["schemas"]["BuyerInterestSummary"];
        };
        BuyerInterestPage: {
            items: components["schemas"]["BuyerInterestSummary"][];
            nextCursor: string | null;
        };
        /** @enum {string} */
        BuyerInterestSignal: "profile_viewed" | "followed" | "unfollowed" | "content_liked" | "comment_liked" | "content_saved" | "creator_saved" | "commented";
        BuyerInterestSignalCount: {
            count: number;
            /** Format: date-time */
            lastAt: string;
        };
        BuyerInterestSummary: {
            buyerRef: string | null;
            contact: components["schemas"]["BuyerInterestContact"];
            conversationId: string | null;
            fanRef: string | null;
            /** Format: date-time */
            firstSeenAt: string;
            isFollower: boolean;
            isSubscriber: boolean;
            /** Format: date-time */
            lastSeenAt: string;
            /** @constant */
            sandbox?: true;
            signals: {
                [key: string]: components["schemas"]["BuyerInterestSignalCount"];
            };
        };
        Capabilities: {
            /** @constant */
            apiVersion: "v1";
            authentication: {
                accessTokenTtlSeconds: number;
                assertionAlgorithms: components["schemas"]["PublicKeyAlgorithm"][];
                clientAuthMethods: ("client_secret_basic" | "client_secret_post" | "private_key_jwt")[];
                grantTypes: "client_credentials"[];
                /** @constant */
                refreshTokens: false;
                /** Format: uri */
                tokenEndpoint: string;
            };
            creators: {
                creatorId: string;
                operations: components["schemas"]["CapabilityOperation"][];
                scopes: components["schemas"]["ApplicationScope"][];
            }[];
            deprecations: {
                /** Format: date-time */
                deprecatedAt: string;
                /** @enum {string} */
                method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
                operation: string | null;
                path: string;
                replacement: string | null;
                /** Format: date-time */
                sunsetAt: string | null;
            }[];
            limits: components["schemas"]["ApplicationRateLimits"];
            operations: components["schemas"]["CapabilityOperation"][];
            /** @constant */
            principal: "application";
        };
        CapabilityOperation: {
            conditional: boolean;
            conditionalFields?: string[];
            creatorScoped: boolean;
            /** @enum {string} */
            method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
            operation: string;
            path: string;
            scopes: components["schemas"]["ApplicationScope"][];
        };
        ChatConversationPage: components["schemas"]["OffsetPage"] & {
            items: components["schemas"]["ChatConversationRow"][];
            nextCursor: string | null;
        };
        ChatConversationRow: {
            counterpart: {
                avatarUrl: string | null;
                label: string;
                profileSlug: string | null;
                ref: string;
            };
            creatorEarningsCents: number;
            id: string;
            isSubscriber: boolean;
            lastMessage: null | {
                bodyPreview: string;
                /** Format: date-time */
                createdAt: string;
                senderRole: components["schemas"]["SenderRole"];
            };
            /** Format: date-time */
            lastMessageAt: string | null;
            messageCount: number;
            tier: components["schemas"]["SpendTier"];
            unreadCount: number;
        };
        ClaimResponseRequest: {
            response: string;
            /** @enum {string} */
            verdict: "AGREED" | "REFUSED";
        };
        ClientCredentialsTokenRequest: {
            client_assertion?: string;
            /** @constant */
            client_assertion_type?: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer";
            client_id?: string;
            client_secret?: string;
            /** @constant */
            grant_type: "client_credentials";
            scope?: string;
        };
        ContentAttachment: {
            /** Format: date-time */
            attachedAt: string;
            isGated: boolean;
            kind: components["schemas"]["MediaKind"];
            mediaAssetId: string;
            moderationState: string;
            position: number;
            status: components["schemas"]["MediaStatus"];
        };
        ContentAttachmentEnvelope: {
            attachment: components["schemas"]["ContentAttachment"];
        };
        ContentComment: {
            author: null | {
                avatarMediaAssetId: string | null;
                avatarUrl: string | null;
                displayName: string | null;
            };
            authorBuyerRef?: string | null;
            body: string;
            /** Format: date-time */
            createdAt: string;
            id: string;
            mine: boolean;
        };
        ContentCommentWritten: {
            changed: boolean;
            comment: null | components["schemas"]["ContentComment"];
        };
        ContentCreated: {
            attachedMediaAssetIds: string[];
            item: components["schemas"]["ContentItem"];
        };
        ContentItem: components["schemas"]["ContentRow"] & {
            body: string | null;
            /** Format: date-time */
            publishedAt: string | null;
            teaser: string | null;
        };
        ContentItemEnvelope: {
            item: components["schemas"]["ContentItem"];
        };
        ContentPage: components["schemas"]["OffsetPage"] & {
            items: (components["schemas"]["ContentRow"] & {
                isGated: boolean;
                /** @enum {string} */
                protectionLevel: "PUBLIC" | "FREE_GATED" | "PRICED_GATED";
            })[];
        };
        ContentReview: null | {
            /** Format: date-time */
            decidedAt: string | null;
            rejection: null | {
                note: string | null;
                reason: string;
            };
            /** @enum {string} */
            state: "IN_REVIEW" | "APPROVED" | "REJECTED";
            /** Format: date-time */
            submittedAt: string | null;
        };
        ContentRow: {
            audience: null | ("EVERYONE" | "FOLLOWERS" | "SUBSCRIBERS" | "PAY_PER_VIEW");
            /** Format: date-time */
            createdAt: string;
            currency: string;
            id: string;
            /** @enum {string} */
            maturity: "ADULT" | "NON_ADULT" | "UNKNOWN";
            priceCents: number;
            publishBlockedReason: string | null;
            review: components["schemas"]["ContentReview"];
            /** Format: date-time */
            scheduledAt: string | null;
            status: components["schemas"]["ContentStatus"];
            tags: string[];
            title: string | null;
        };
        /** @enum {string} */
        ContentStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
        ConversationCoordination: {
            automation: {
                paused: boolean;
                pauseSeconds: number;
                /** @enum {string|null} */
                reason: "HANDED_TO_HUMAN" | "HUMAN_REPLIED" | null;
                /** Format: date-time */
                resumesAt: string | null;
            };
            conversationId: string;
            handoff: null | {
                applicationId: string | null;
                reason: string | null;
                /** Format: date-time */
                requestedAt: string;
                /** @enum {string} */
                requestedBy: "APPLICATION" | "STAFF";
                /** @enum {string} */
                to: "HUMAN" | "APPLICATION";
            };
            lease: null | {
                applicationId: string | null;
                /** Format: date-time */
                expiresAt: string | null;
                heldByYou: boolean;
                /** @enum {string} */
                holder: "APPLICATION" | "STAFF";
            };
        };
        ConversationFanFacets: {
            buyerRef?: string | null;
            flagged: boolean;
            muted: boolean;
            nickname: string | null;
            pinned: boolean;
            /** Format: date-time */
            snoozedUntil?: string | null;
            vip: boolean;
        };
        ConversationInboxPage: components["schemas"]["OffsetPage"] & {
            items: components["schemas"]["ConversationInboxRow"][];
            nextCursor: string | null;
        };
        ConversationInboxRow: {
            archived: boolean;
            counterpart: {
                buyerRef?: string | null;
                label: string;
                ref: string;
            };
            creator: null;
            id: string;
            lastMessage: null | {
                attachments: {
                    count: number;
                    kind: null | ("image" | "video" | "animation" | "audio" | "document" | "mixed");
                };
                bodyPreview: string;
                /** Format: date-time */
                createdAt: string;
                senderRole: components["schemas"]["SenderRole"];
            };
            /** Format: date-time */
            lastMessageAt: string | null;
            /** @constant */
            perspective: "CREATOR";
            subscribed: boolean | null;
            unreadCount: number;
        };
        ConversationLease: {
            conversationId: string;
            /** Format: date-time */
            expiresAt: string;
            fencingToken: string;
            /** @constant */
            heldByYou: true;
            /** @enum {string} */
            holder: "APPLICATION" | "STAFF";
            /** @constant */
            released: false;
        };
        ConversationLeaseReleased: {
            conversationId: string;
            /** @constant */
            released: true;
        };
        ConversationLinksPage: {
            hasMore: boolean;
            items: {
                /** Format: date-time */
                createdAt: string;
                messageRef: string;
                senderRole: components["schemas"]["SenderRole"];
                url: string;
            }[];
            nextCursor: string | null;
        };
        ConversationMediaPage: {
            hasMore: boolean;
            items: {
                /** @enum {string} */
                access: "PAID" | "INCLUDED";
                /** Format: date-time */
                createdAt: string;
                kind: string;
                mediaAssetId: string;
                messageRef: string;
            }[];
            nextCursor: string | null;
        };
        CounterMarketplaceNegotiationRequest: {
            expectedStandingOffer: string;
            expectedVersion: string;
            message?: string | null;
            terms: components["schemas"]["MarketplaceListingTerms"];
        };
        CreateContentRequest: {
            attachments?: string[];
            /** @enum {string} */
            audience?: "EVERYONE" | "FOLLOWERS" | "SUBSCRIBERS" | "PAY_PER_VIEW";
            body?: string | null;
            currency?: components["schemas"]["Currency"];
            isGated?: boolean;
            /** @enum {string|null} */
            maturity?: "ADULT" | "NON_ADULT" | null;
            priceCents?: number;
            status?: components["schemas"]["ContentStatus"];
            tags?: string[];
            teaser?: string | null;
            title: string;
        };
        CreateMarketplaceListingRequest: {
            listingId: string;
            presentation: components["schemas"]["MarketplaceListingPresentation"];
            serviceKind: components["schemas"]["MarketplaceServiceKind"];
            terms: components["schemas"]["MarketplaceListingTerms"];
        };
        CreateMassMessageRequest: {
            attachments?: string[];
            /** @enum {string} */
            authorship?: "AI_AUTOMATED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT";
            /** @default true */
            blurPreview?: boolean;
            body: string;
            mediaAssetIds?: string[];
            operatorRef?: string;
            /** Format: date-time */
            scheduledAt?: string | null;
            segmentCriteria?: null | components["schemas"]["SegmentCriteria"] | string;
            unlockPrice?: null | {
                currency: components["schemas"]["Currency"];
                minor: string;
            };
        };
        CreateMediaAlbumRequest: {
            description?: string | null;
            name: string;
        };
        CreateMediaFetchGrantRequest: {
            role: string;
        };
        CreateUploadRequest: {
            kind: components["schemas"]["UploadKind"];
            /**
             * @default public
             * @enum {string}
             */
            library?: "public" | "private";
            mimeType: string;
            sha256: string;
            sizeBytes: number;
            supportsResumable?: boolean;
        };
        /** @enum {string} */
        Currency: "USD";
        CustomFanList: {
            /** Format: date-time */
            createdAt: string;
            id: string;
            /** @enum {string} */
            kind: "custom";
            memberCount: number;
            name: string;
            rule: string;
            /** Format: date-time */
            updatedAt: string;
        };
        CustomFanListEnvelope: {
            list: components["schemas"]["CustomFanList"];
        };
        DeliveryRequest: {
            answersClaimRef?: string;
            mediaAssetIds?: string[];
        };
        DeliveryResult: {
            /** Format: date-time */
            deliveredAt: string;
            /** Format: date-time */
            redeliveredAt?: string | null;
        };
        DirectMessage: {
            authorship: components["schemas"]["Authorship"];
            body: string | null;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            editedAt: string | null;
            id: string;
            /** @enum {string} */
            kind: "UNRECORDED" | "STANDARD" | "PAID" | "PAID_BROADCAST" | "PAID_ICE_BREAKER" | "TIP" | "ICE_BREAKER" | "BROADCAST" | "AUTOMATED";
            lifetime: null | {
                /** Format: date-time */
                expiresAt: string | null;
                opened: boolean;
                viewOnce: boolean;
            };
            media: components["schemas"]["MessageMedia"][];
            paid: null | components["schemas"]["PaidMessageTerms"];
            reactions: {
                count: number;
                kind: string;
                mine: boolean;
            }[];
            receipt: null | ("sent" | "delivered" | "read");
            replyTo: null | {
                hasMedia: boolean;
                id: string;
                preview: string;
                retracted: boolean;
                senderRole: components["schemas"]["SenderRole"];
            };
            revision: number;
            senderBuyerRef?: string | null;
            senderRole: components["schemas"]["SenderRole"];
            tip: null | {
                amountMinor: string;
                currency: string;
                /** @enum {string} */
                payment?: "OPEN" | "IN_FLIGHT" | "CLOSED";
                settled: boolean;
            };
        };
        Error: {
            code: string;
            details?: unknown;
            error: string;
            requestId: string | null;
        };
        EventCheckpointCommitRequest: {
            consumer: string;
            cursor: string;
            fencingToken: components["schemas"]["FencingToken"];
        };
        EventCheckpointCommitted: {
            consumer: string;
            /** Format: date-time */
            leaseExpiresAt: string;
        };
        EventCheckpointLease: {
            consumer: string;
            cursor: string;
            fencingToken: components["schemas"]["FencingToken"];
            /** Format: uuid */
            groupId?: string;
            /** Format: date-time */
            leaseExpiresAt: string;
            partitions: number[];
        };
        EventPage: {
            hasMore: boolean;
            items: components["schemas"]["IntegrationEvent"][];
            nextCursor: string;
        };
        Fan: {
            avatarMediaAssetId: null;
            avatarUrl: string | null;
            buyerRef?: string | null;
            displayName: string | null;
            lifetimeSpendMinor: string | null;
            muted: boolean;
            /** Format: date-time */
            mutedAt: string | null;
            nickname: string | null;
            profileSlug: null;
            /** Format: date-time */
            referencedAt: string;
            vip: boolean | null;
        };
        FanCounts: {
            all: number;
            muted: number;
        };
        FanEnvelope: {
            fan: components["schemas"]["Fan"];
        };
        FanLabel: {
            buyerRef?: string | null;
            muted: boolean;
            nickname: string | null;
        };
        FanListDetail: {
            items: {
                avatarUrl: string | null;
                buyerRef?: string | null;
                fanDisplayLabel: string;
                /** Format: date-time */
                lastHeardFrom: string | null;
                muted: boolean;
                profileSlug: string | null;
                /** Format: date-time */
                since: string;
                /** @enum {string} */
                status: "subscriber" | "ppv-only" | "follower";
                vip: boolean;
            }[];
            listKey: components["schemas"]["FanListKey"];
            memberCount: number;
            nextCursor: string | null;
        };
        FanListIndex: {
            custom: components["schemas"]["CustomFanList"][];
            lists: {
                key: components["schemas"]["FanListKey"];
                memberCount: number;
            }[];
            totalFans: number;
        };
        FanListKey: string;
        FanListMembersAdded: {
            added: number;
            alreadyOnList: number;
            list: components["schemas"]["CustomFanList"];
        };
        FanListMembersRemoved: {
            list: components["schemas"]["CustomFanList"];
            removed: number;
        };
        FanListNameRequest: {
            name: string;
        };
        FanNicknameRequest: {
            nickname?: string | null;
        };
        FanNote: {
            body: string;
            /** Format: date-time */
            createdAt: string;
            favourite: boolean;
            noteRef: string;
            /** Format: date-time */
            updatedAt: string;
        };
        FanNoteEnvelope: {
            note: components["schemas"]["FanNote"];
        };
        FanNoteList: {
            notes: components["schemas"]["FanNote"][];
        };
        FanNoteRequest: {
            body: string;
        };
        FanPage: {
            items: components["schemas"]["Fan"][];
            nextCursor: string | null;
        };
        FanPresenceResult: {
            presence: {
                [key: string]: {
                    /** Format: date-time */
                    lastSeenAt: string | null;
                    /** Format: date-time */
                    observedAt: string;
                    /** @enum {string} */
                    status: "ONLINE" | "AWAY" | "OFFLINE";
                };
            };
        };
        FanRefsRequest: {
            buyerRefs?: string[];
            fanRefs?: string[];
        };
        FencingToken: string;
        FinalizedUpload: {
            asset: {
                /** Format: date-time */
                createdAt: string;
                displayName?: string | null;
                id: string;
                kind: components["schemas"]["MediaKind"];
                mimeType: string;
                sizeBytes: number;
                status: components["schemas"]["MediaStatus"];
            };
            replayed: boolean;
        };
        FinalizeUploadRequest: {
            displayName?: string;
            /**
             * @default public
             * @enum {string}
             */
            library?: "public" | "private";
        };
        HandoffRequest: {
            fencingToken?: string | number;
            reason?: string;
            /** @enum {string} */
            to?: "HUMAN" | "APPLICATION";
        };
        HandoffResult: {
            applicationId: string | null;
            conversationId: string;
            /** @enum {string} */
            status: "HANDED_TO_HUMAN" | "HANDED_TO_APPLICATION";
            /** @enum {string} */
            to: "HUMAN" | "APPLICATION";
        };
        IceBreakerConfig: {
            body: string;
            /** Format: date-time */
            createdAt: string;
            delaySecondsAfterSubscription: number;
            enabled: boolean;
            id: string;
            mediaAssetIds: string[];
            /** Format: date-time */
            pausedAt?: string | null;
            pauseReason?: string | null;
            unlockPrice?: null | {
                blurPreview: boolean;
                currency: string;
                /** Format: date-time */
                expiresAt: string | null;
                minor: string;
            };
            /** Format: date-time */
            updatedAt: string;
        };
        IceBreakerEnvelope: {
            config: null | components["schemas"]["IceBreakerConfig"];
        };
        IntegrationEvent: {
            agencyId: string;
            applicationId: string;
            conversationId?: string | null;
            correlationId?: string | null;
            creatorId: string | null;
            cursor: string;
            data: Record<string, never>;
            eventId: string;
            /** Format: date-time */
            occurredAt: string;
            /** Format: date-time */
            publishedAt: string;
            /** @constant */
            schemaVersion: 1;
            type: components["schemas"]["IntegrationEventType"];
        };
        /** @enum {string} */
        IntegrationEventType: "conversation.created" | "message.received" | "message.sent" | "message.read" | "message.delivered" | "ppv.purchased" | "ppv.refunded" | "subscriber.started" | "subscriber.renewed" | "subscriber.ended" | "tip.received" | "order.paid" | "order.delivered" | "order.accepted" | "order.claim_opened" | "order.claim_answered" | "order.claim_resolved" | "order.refund_requested" | "order.refund_request_declined" | "order.refunded" | "marketplace.request.changed" | "marketplace.match.changed" | "marketplace.proposal.changed" | "marketplace.deal.accepted" | "content.published" | "content.retracted" | "content.removed" | "content.review_decided" | "comment.created" | "comment.deleted" | "media.quarantined" | "media.released" | "media.bytes_lost" | "mass_message.delivered" | "mass_message.failed" | "automation.paused" | "lease.lost" | "lease.acquired" | "handoff.requested" | "handoff.completed" | "automation.resumed" | "grant.changed" | "access.revoked" | "approval.requested" | "approval.decided" | "webhook.endpoint_unreachable" | "buyer.interest";
        LeaseRequest: {
            /** @enum {string} */
            action: "acquire" | "renew" | "release";
            fencingToken?: string | number;
            takeover?: boolean;
            ttlSeconds?: number;
        };
        MarketingLink: {
            campaignRef: string | null;
            /** Format: date-time */
            createdAt: string;
            creativeName: string | null;
            /** @enum {string|null} */
            declaredChannel: "social" | "email" | "messaging" | "search" | "display" | "video" | "affiliate" | "offline" | "other" | null;
            destination: string;
            name: string;
            outcomes: {
                follows: number | null;
                revenue: {
                    currency: string;
                    minor: string;
                } | null;
                subscriptions: number;
                /** Format: date-time */
                windowFrom: string;
                /** Format: date-time */
                windowTo: string;
            } | null;
            principal: string;
            ref: string;
            shareableUrl: string | null;
            /** @enum {string} */
            state: "draft" | "active" | "paused" | "archived";
            tdsLinkRef: string | null;
            traffic: {
                refusedCount: number;
                servedCount: number;
                /** Format: date-time */
                windowFrom: string;
                /** Format: date-time */
                windowTo: string;
            } | null;
            /** Format: date-time */
            updatedAt: string;
            utm: {
                campaign: string | null;
                content: string | null;
                medium: string | null;
                source: string | null;
                term: string | null;
            };
        };
        MarketingLinkEnvelope: {
            link: components["schemas"]["MarketingLink"];
        };
        MarketingLinkPage: {
            items: components["schemas"]["MarketingLink"][];
            nextBefore: string | null;
        };
        MarketplaceCustomRequest: {
            agreement: {
                dealRef: string | null;
                proposalRef: string;
            } | null;
            buyerRef: string;
            /** Format: date-time */
            closedAt: string | null;
            /** @enum {string|null} */
            closedBy: "BUYER" | "CREATOR" | null;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            openedAt: string;
            presentation: {
                brief: string;
                title: string;
            };
            requestRef: string;
            requirements: {
                budgetMax: null | components["schemas"]["MarketplaceMoney"];
                deliverable: {
                    /** @enum {string} */
                    kind: "DIGITAL_CONTENT" | "LIVE_SESSION" | "SHOUTOUT" | "LICENSE" | "OTHER";
                    quantity: number;
                };
                delivery: {
                    days: number;
                };
            };
            /** @enum {string} */
            state: "OPEN" | "CLOSED";
            target: {
                creator: string;
                /** @enum {string} */
                scope: "DIRECT";
            };
            /** Format: date-time */
            updatedAt: string;
            version: string;
        };
        MarketplaceCustomRequestPage: {
            items: components["schemas"]["MarketplaceCustomRequest"][];
            nextCursor: string | null;
        };
        MarketplaceDeal: {
            /** Format: date-time */
            agreedAt: string;
            /** @enum {string} */
            agreedBy: "BUYER" | "CREATOR";
            agreementVersion: string;
            buyerRef: string;
            /** Format: date-time */
            createdAt: string;
            creatorRef: string;
            dealRef: string;
            offerRef: string;
            /** @enum {string} */
            perspective: "CREATOR";
            proposalRef: string;
            /** @enum {string} */
            state: "AGREED";
            subject: components["schemas"]["MarketplaceNegotiationSubject"];
            terms: components["schemas"]["MarketplaceListingTerms"];
            /** Format: date-time */
            updatedAt: string;
        };
        MarketplaceDealPage: {
            items: components["schemas"]["MarketplaceDeal"][];
            nextCursor: string | null;
        };
        MarketplaceDocument: {
            [key: string]: unknown;
        };
        MarketplaceEmptyRequest: Record<string, never>;
        MarketplaceInboxRequest: {
            agreement: {
                dealRef: string | null;
                proposalRef: string;
            } | null;
            /** Format: date-time */
            closedAt: string | null;
            /** @enum {string|null} */
            closedBy: "BUYER" | "CREATOR" | null;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            openedAt: string;
            presentation: {
                brief: string;
                title: string;
            };
            requestRef: string;
            requirements: {
                budgetMax: null | components["schemas"]["MarketplaceMoney"];
                deliverable: {
                    /** @enum {string} */
                    kind: "DIGITAL_CONTENT" | "LIVE_SESSION" | "SHOUTOUT" | "LICENSE" | "OTHER";
                    quantity: number;
                };
                delivery: {
                    days: number;
                };
            };
            /** @enum {string} */
            state: "OPEN" | "CLOSED";
            target: {
                creator: string;
                /** @enum {string} */
                scope: "DIRECT";
            };
            /** Format: date-time */
            updatedAt: string;
            version: string;
        };
        MarketplaceListing: {
            archivedAt?: string | null;
            coverMediaAssetRef: string | null;
            createdAt: string;
            creatorRef: string;
            hiddenFromBuyers?: boolean;
            listingRef: string;
            mediaReview?: components["schemas"]["MarketplaceListingMediaReview"];
            pendingReview?: {
                mediaAssetRef: string;
                reviewId: string;
                /** @enum {string} */
                slot: "cover";
            };
            presentation: components["schemas"]["MarketplaceListingPresentation"];
            publishedAt?: string | null;
            serviceKind: components["schemas"]["MarketplaceServiceKind"];
            /** @enum {string} */
            state: "DRAFT" | "PUBLISHED" | "PAUSED" | "ARCHIVED";
            terms: components["schemas"]["MarketplaceListingTerms"];
            unavailable?: boolean;
            updatedAt: string;
            version: string;
        };
        MarketplaceListingMediaReview: {
            cover: components["schemas"]["MarketplaceListingReviewedImage"] | null;
            hiddenFromBuyers: boolean;
            samples: components["schemas"]["MarketplaceListingReviewedImage"][];
        };
        MarketplaceListingPage: {
            items: components["schemas"]["MarketplaceListing"][];
            nextCursor: string | null;
        };
        MarketplaceListingPresentation: {
            buyerInstructions: string | null;
            description: string;
            title: string;
        };
        MarketplaceListingReviewedImage: {
            mediaAssetRef: string;
            rejectionReason: string | null;
            reviewId: string;
            /** @enum {string} */
            state: "PENDING" | "REJECTED";
        };
        MarketplaceListingTerms: {
            cancellationPolicy: string | null;
            deliverable: {
                /** @enum {string} */
                kind: "DIGITAL_CONTENT" | "LIVE_SESSION" | "SHOUTOUT" | "LICENSE" | "OTHER";
                quantity: number;
            };
            delivery: {
                days: number;
            };
            price: components["schemas"]["MarketplaceMoney"];
            revisions: {
                includedRevisions: number;
                unlimited: boolean;
            };
        };
        MarketplaceMoney: {
            currency: string;
            minor: string;
        };
        MarketplaceNegotiation: {
            /** Format: date-time */
            acceptedAt: string | null;
            /** @enum {string|null} */
            acceptedBy: "BUYER" | "CREATOR" | null;
            acceptedOfferRef: string | null;
            buyerRef: string;
            /** Format: date-time */
            concludedAt: string | null;
            /** Format: date-time */
            createdAt: string;
            creatorRef: string;
            dealRef: string | null;
            /** @enum {string} */
            perspective: "CREATOR";
            proposalRef: string;
            standingOfferRef: string;
            /** @enum {string} */
            state: "OPEN" | "ACCEPTED" | "DECLINED" | "WITHDRAWN";
            subject: components["schemas"]["MarketplaceNegotiationSubject"];
            /** Format: date-time */
            updatedAt: string;
            version: string;
        };
        MarketplaceNegotiationPage: {
            items: components["schemas"]["MarketplaceNegotiation"][];
            nextCursor: string | null;
        };
        MarketplaceNegotiationSubject: {
            /** @enum {string} */
            kind: "LISTING" | "CUSTOM_REQUEST";
            ref: string;
            version: string;
        };
        MarketplaceNegotiationTransitionRequest: {
            expectedStandingOffer: string;
            expectedVersion: string;
        };
        /** @enum {string} */
        MarketplaceServiceKind: "CUSTOM_VIDEO" | "PHOTO_SET" | "VOICE_MESSAGE" | "PERSONAL_MESSAGE" | "VIDEO_CALL" | "CUSTOM_SERVICE";
        MarketplaceVersionRequest: {
            expectedVersion: string;
        };
        MarkReadResult: {
            id: string;
            /** Format: date-time */
            lastMessageAt: string | null;
            unreadCount: number;
        };
        MassMessage: {
            body: string;
            /** Format: date-time */
            createdAt: string;
            deliveredCount: number;
            earnings: null | {
                creatorMinor: string;
                currency: string | null;
                grossMinor: string;
                purchases: number;
            };
            failedCount: number;
            id: string;
            mediaAssetIds: string[];
            /** Format: date-time */
            pausedAt?: string | null;
            pauseReason?: string | null;
            recipientCount: number;
            /** Format: date-time */
            scheduledAt: string | null;
            segmentCriteria: components["schemas"]["SegmentCriteria"] | string;
            skippedCount: number;
            status: components["schemas"]["MassMessageStatus"];
            unlock: null | {
                blurPreview: boolean;
                currency: string;
                priceMinor: string;
            };
        };
        MassMessageEnvelope: {
            massMessage: components["schemas"]["MassMessage"];
        };
        MassMessageInsights: {
            byCampaign: {
                delivered: number;
                massMessageId: string;
                opened: number;
                /** Format: date-time */
                sentAt: string;
                tracked: number;
            }[];
            campaigns: number;
            delivered: number;
            /** @constant */
            measuredAs: "read_watermark";
            opened: number;
            openRate: number | null;
            /** @enum {string} */
            range: "7d" | "30d" | "90d" | "all";
            tracked: number;
            window: {
                /** Format: date-time */
                from: string;
                /** Format: date-time */
                to: string;
            };
        };
        MassMessageOpens: {
            opened: number;
            tracked: number;
        };
        MassMessagePage: components["schemas"]["OffsetPage"] & {
            items: components["schemas"]["MassMessage"][];
        };
        /** @enum {string} */
        MassMessageStatus: "DRAFT" | "QUEUED" | "SENDING" | "SENT" | "PARTIALLY_FAILED" | "CANCELLED" | "PAUSED";
        MassMessageWriteEnvelope: {
            massMessage: components["schemas"]["MassMessage"];
            quote: null | components["schemas"]["PaidMessageQuote"];
        };
        MediaAlbum: {
            albumId: string;
            assetCount: number;
            /** Format: date-time */
            createdAt?: string;
            description: string | null;
            /** @enum {string} */
            lifecycleState: "ACTIVE" | "ARCHIVED";
            name: string;
            /** Format: date-time */
            updatedAt?: string;
        };
        MediaAlbumAssetPage: {
            items: Record<string, never>[];
            nextCursor?: string | null;
        };
        MediaAlbumLifecycle: {
            albumId: string;
            /** @enum {string} */
            lifecycleState: "ACTIVE" | "ARCHIVED";
        };
        MediaAlbumMembership: {
            albumId: string;
            mediaAssetId: string;
            /** @constant */
            member: true;
        };
        MediaAlbumPage: {
            items: components["schemas"]["MediaAlbum"][];
            nextCursor?: string | null;
        };
        MediaAskingPriceValue: {
            /** @constant */
            currency: "USD";
            minor: string;
        } | null;
        MediaAssetAskingPrice: {
            askingPrice: components["schemas"]["MediaAskingPriceValue"];
            mediaAssetId: string;
        };
        MediaAssetAskingPriceRequest: {
            price?: components["schemas"]["MediaAskingPriceValue"];
        };
        MediaAssetDetail: {
            askingPrice: components["schemas"]["MediaAskingPriceValue"];
            /** Format: date-time */
            createdAt?: string;
            displayName?: string | null;
            height?: number | null;
            hlsReady: boolean;
            kind: components["schemas"]["MediaKind"];
            lifecycleState: string;
            mediaAssetId: string;
            mimeType: string;
            moderationState: components["schemas"]["ModerationState"];
            placeholder?: Record<string, never> | null;
            processing: Record<string, never>;
            renditions: {
                role: string;
            }[];
            sizeBytes: string;
            status: components["schemas"]["MediaStatus"];
            /** Format: date-time */
            updatedAt?: string;
            usage: {
                [key: string]: number;
            };
            width?: number | null;
        };
        MediaAssetMaturity: {
            /** Format: date-time */
            classifiedAt?: string | null;
            /** @enum {string} */
            maturity: "ADULT" | "NON_ADULT" | "UNKNOWN";
            mediaAssetId: string;
            source: string | null;
            version: number;
        };
        MediaAssetPage: components["schemas"]["OffsetPage"] & {
            items: components["schemas"]["VaultAsset"][];
        };
        MediaAssetStatuses: {
            assets: {
                mediaAssetId: string;
                state: string;
            }[];
        };
        MediaAssetSummary: {
            /** Format: date-time */
            createdAt: string;
            kind: components["schemas"]["MediaKind"];
            mediaAssetId: string;
            mimeType: string;
            sizeBytes: string;
            status: components["schemas"]["MediaStatus"];
        };
        MediaAssetUsagePage: {
            items: Record<string, never>[];
            nextCursor?: string | null;
        };
        MediaFetchGrant: {
            /** Format: date-time */
            expiresAt: string;
            mediaAssetId: string;
            mimeType: string;
            role: string;
            sizeBytes: number;
            url: string;
        };
        /** @enum {string} */
        MediaKind: "image" | "video" | "audio" | "animation" | "document";
        /** @enum {string} */
        MediaStatus: "uploaded" | "processing" | "ready" | "failed" | "quarantined";
        MediaStorage: {
            files: number;
            quotaBytes: number | null;
            usedBytes: string;
        };
        MediaTag: {
            assignmentCount: number;
            /** Format: date-time */
            createdAt?: string;
            displayName: string;
            tagId: string;
        };
        MediaTagAssignment: {
            /** @constant */
            assigned: true;
            mediaAssetId: string;
            tagId: string;
        };
        MediaTagItems: {
            items: Record<string, never>[];
        };
        MediaTagNameRequest: {
            displayName: string;
        };
        MediaTagPage: {
            items: components["schemas"]["MediaTag"][];
            nextCursor?: string | null;
        };
        MessageAutomationHistory: {
            rule: null | {
                id: string;
                trigger: components["schemas"]["MessageAutomationTrigger"];
            };
            sends: {
                id: string;
                /** Format: date-time */
                plannedAt: string;
                /** Format: date-time */
                sentAt: string | null;
                /** @enum {string} */
                state: "PLANNED" | "SENT" | "SUPPRESSED" | "FAILED";
                suppressedReason: null | ("MUTED" | "OPTED_OUT" | "RULE_DISABLED" | "CONVERSATION_GONE" | "FAN_REPLIED" | "BLOCKED");
            }[];
        };
        MessageAutomationList: {
            rules: components["schemas"]["MessageAutomationRule"][];
            triggers: components["schemas"]["MessageAutomationTrigger"][];
        };
        MessageAutomationRule: {
            body: string;
            /** Format: date-time */
            createdAt: string;
            delaySeconds: number;
            enabled: boolean;
            id: string;
            mediaAssetIds: string[];
            /** Format: date-time */
            pausedAt?: string | null;
            pauseReason?: string | null;
            quietAfterDays: number | null;
            stats: {
                /** Format: date-time */
                lastSentAt: string | null;
                sent: number;
            };
            trigger: components["schemas"]["MessageAutomationTrigger"];
            unlockPrice: null | {
                blurPreview: boolean;
                currency: string;
                minor: string;
            };
            /** Format: date-time */
            updatedAt: string;
        };
        /** @enum {string} */
        MessageAutomationTrigger: "TIP_RECEIVED" | "SUBSCRIPTION_ENDED" | "FAN_WENT_QUIET" | "UNLOCK_PURCHASED";
        MessageEnvelope: {
            message: components["schemas"]["DirectMessage"];
        };
        MessageForwardPage: {
            conversation: components["schemas"]["MessagePageConversation"];
            messages: components["schemas"]["DirectMessage"][];
            newer: string | null;
        };
        MessageMedia: {
            available: boolean;
            caption: string | null;
            displayName: string | null;
            durationLabel: string | null;
            freeSample: boolean;
            height: number | null;
            kind: string;
            mediaAssetId: string;
            position: number;
            sizeBytes: number;
            width: number | null;
        };
        MessagePage: {
            conversation: components["schemas"]["MessagePageConversation"];
            hasMore: boolean;
            messages: components["schemas"]["DirectMessage"][];
            nextCursor: string | null;
        };
        MessagePageConversation: null | {
            buyerRef?: string | null;
            id: string;
            /** Format: date-time */
            lastMessageAt: string | null;
            pinnedMessage?: null | components["schemas"]["MessageQuote"];
        };
        MessageQuote: {
            hasMedia: boolean;
            id: string;
            preview: string;
            retracted: boolean;
            senderRole: components["schemas"]["SenderRole"];
        };
        MessageSearchPage: {
            hasMore: boolean;
            items: {
                /** Format: date-time */
                createdAt: string;
                messageRef: string;
                preview: string;
                senderRole: components["schemas"]["SenderRole"];
            }[];
            nextCursor: string | null;
        };
        MessageStatus: {
            messageId: string;
            paid: null | components["schemas"]["PaidMessageTerms"];
            receipt: null | ("sent" | "delivered" | "read");
            senderRole: components["schemas"]["SenderRole"];
        };
        MessageTemplate: {
            id: string;
            mediaAssetIds: string[];
            name: string;
            offer: null | {
                blurPreview: boolean;
                currency: string;
                priceMinor: string;
            };
            text: string;
            useCount: number;
        };
        MessageTemplateEnvelope: {
            template: components["schemas"]["MessageTemplate"];
        };
        MessageTemplateWrite: {
            attachments?: string[];
            name: string;
            text: string;
            unlockPrice?: null | {
                blurPreview?: boolean;
                currency: string;
                minor: string | number;
            };
        };
        MessageWindow: {
            anchor: null | {
                messageRef: string;
            };
            conversation: components["schemas"]["MessagePageConversation"];
            messages: components["schemas"]["DirectMessage"][];
            newer: string | null;
            older: string | null;
        };
        /** @enum {string} */
        ModerationState: "PENDING_SCAN" | "CLEARED" | "FLAGGED" | "BLOCKED";
        OAuthTokenError: {
            /** @enum {string} */
            error: "invalid_request" | "invalid_client" | "unauthorized_client" | "unsupported_grant_type" | "invalid_scope" | "temporarily_unavailable";
            error_description?: string;
        };
        OffsetPage: {
            nextCursor?: string | null;
            skip: number;
            take: number;
            total: number;
        };
        OkResult: {
            /** @enum {boolean} */
            ok: true;
        };
        OpenMarketplaceNegotiationRequest: {
            message?: string | null;
            proposalId: string;
            subject: {
                /** @enum {string} */
                kind: "CUSTOM_REQUEST";
                ref: string;
            };
            terms: components["schemas"]["MarketplaceListingTerms"];
        };
        OrderClaimsView: {
            [key: string]: unknown;
        };
        OrderConversationPage: {
            items: components["schemas"]["OrderConversationRow"][];
            skip: number;
            take: number;
            total: number;
        };
        OrderConversationRow: {
            id?: string;
            /** @enum {string} */
            kind?: "ORDER";
            orderRef?: string;
            orderStatus?: string;
            /** @enum {string} */
            perspective?: "CREATOR";
            status?: string;
            unreadCount?: number;
        } & {
            [key: string]: unknown;
        };
        OrderCounterparts: {
            items: {
                avatar?: {
                    height?: null;
                    mediaAssetId?: string;
                    width?: null;
                } | null;
                buyerRef?: string | null;
                displayName?: string | null;
                nickname?: string | null;
                orderRef: string;
            }[];
        };
        OrderMessage: {
            body: string;
            /** Format: date-time */
            createdAt: string;
            id: string;
            /** @enum {string} */
            senderRole: "BUYER" | "CREATOR";
        };
        OrderThread: {
            conversation: {
                id?: string;
                /** Format: date-time */
                lastMessageAt?: string | null;
                status?: string;
            } | null;
            hasMore: boolean;
            messages: components["schemas"]["OrderMessage"][];
            order: {
                amountCents?: number;
                /** Format: date-time */
                createdAt?: string;
                ref?: string;
                status?: string;
                subjectKind?: string | null;
            } | null;
            /** @enum {string} */
            perspective: "CREATOR";
        };
        PaidMessageQuote: {
            alreadySold: null | string[];
            economics: null | components["schemas"]["PpvEconomics"];
            price: {
                currency: string;
                minor: string;
            };
        };
        PaidMessageQuoteEnvelope: {
            quote: components["schemas"]["PaidMessageQuote"];
        };
        PaidMessageQuoteRequest: {
            attachments?: {
                caption?: string;
                freeSample?: boolean;
                mediaAssetId: string;
            }[];
            /** @enum {string} */
            authorship?: "AI_AUTOMATED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT";
            automationRunId?: string;
            blurPreview?: boolean;
            body?: string;
            expectedLastMessageId?: string;
            /** Format: date-time */
            expiresAt?: string | null;
            fencingToken?: string | number;
            operatorRef?: string;
            price: {
                currency: components["schemas"]["Currency"];
                minor: string;
            };
            takeover?: boolean;
            viewOnce?: boolean;
        };
        PaidMessageSendResult: {
            authorship: components["schemas"]["Authorship"];
            messageRef: string;
            paid: components["schemas"]["PaidMessageTermsSent"];
            quote: components["schemas"]["PaidMessageQuote"];
        };
        PaidMessageTerms: {
            blurPreview: boolean;
            currency: string;
            /** Format: date-time */
            offerExpiresAt?: string | null;
            orderRef?: string | null;
            priceMinor: string;
            purchased?: boolean | null;
            unlocked: boolean;
        };
        PaidMessageTermsSent: {
            blurPreview: boolean;
            currency: string;
            priceMinor: string;
        };
        PartnerOrderMessage: components["schemas"]["OrderMessage"] & {
            actorRef?: string | null;
            /** @enum {string} */
            authorship?: "UNRECORDED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT" | "AI_GENERATED_APPROVED" | "AI_AUTOMATED" | "PLATFORM_AUTOMATED";
            operatorRef?: string | null;
            /** @enum {string|null} */
            source?: "CREATOR" | "BUYER" | "AGENCY_STAFF" | "PARTNER_APPLICATION" | "AI_AUTOMATION" | null;
        };
        PartnerOrderMessageEnvelope: {
            message: components["schemas"]["PartnerOrderMessage"];
        };
        PartnerOrderMessageRequest: {
            /** @enum {string} */
            authorship?: "AI_AUTOMATED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT";
            body: string;
            operatorRef?: string;
        };
        PartnerOrderThread: components["schemas"]["OrderThread"] & {
            messages?: components["schemas"]["PartnerOrderMessage"][];
        };
        PpvAttributionOutcome: {
            allocations: {
                amountMinor: string;
                partyType: string;
                shareBps: number;
            }[];
            /** @enum {string} */
            attributionClass: "CREATOR_ATTRIBUTED" | "PLATFORM_ATTRIBUTED";
            creatorNetMinor: string;
            platformFeeMinor: string;
            processingFeeMinor: string;
        };
        PpvEconomics: {
            /** @enum {boolean} */
            authoritative: false;
            buyerPriceMinor: string;
            byAttribution: components["schemas"]["PpvAttributionOutcome"][];
            currency: string;
            policyKey: string;
            policyVersion: number;
            policyVersionRef: string;
            processingFeeBearer: string;
            taxMinor: string;
            taxTreatment: string;
        };
        PresenceResult: {
            presence: null | {
                /** Format: date-time */
                lastSeenAt: string | null;
                /** Format: date-time */
                observedAt: string;
                /** @enum {string} */
                status: "ONLINE" | "AWAY" | "OFFLINE";
            };
        };
        ProfileEnvelope: {
            profile: components["schemas"]["AccountProfile"] & {
                presentation: null | components["schemas"]["ProfilePresentation"];
            };
        };
        ProfilePresentation: {
            categories: string[];
            concurrentCommissions: number | null;
            coverMediaAssetId: string | null;
            customRequestsOpen: boolean;
            messagingAudience: string;
            orderAudience: string;
            teaserMediaAssetId: string | null;
        };
        ProviderAssetImport: {
            import: {
                mediaAssetId?: string;
                /** @enum {string} */
                state: "imported" | "in_progress";
            };
        };
        ProviderAssetSearchPage: {
            nextCursor: string | null;
            results: {
                height: number | null;
                previewUrl: string;
                providerAssetId: string;
                title: string | null;
                width: number | null;
            }[];
        };
        /** @enum {string} */
        PublicKeyAlgorithm: "RS256" | "ES256";
        QueueMassMessageRequest: {
            /** @enum {string} */
            authorship?: "AI_AUTOMATED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT";
            operatorRef?: string;
        };
        RateLimitError: components["schemas"]["Error"] & {
            /** @enum {string} */
            code?: "RATE_LIMIT_EXCEEDED" | "TOO_MANY_MESSAGES";
            details?: {
                /** @enum {string} */
                level?: "conversation" | "sender" | "creator" | "application" | "agency" | "platform";
                retryAfterSec: number;
            };
        };
        RecordedResult: {
            /** @enum {boolean} */
            recorded: true;
        };
        RecordMarketplaceDealRequest: {
            proposalRef: string;
        };
        RefundRequest: {
            amountCents: number;
            conversationRef?: string | null;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            decidedAt?: string | null;
            declineReason?: string | null;
            detail?: string | null;
            holdsAcceptance?: boolean;
            id: string;
            orderId: string;
            reason: string;
            refundPending: boolean;
            /** @enum {string} */
            status: "REQUESTED" | "APPROVED" | "DECLINED" | "WITHDRAWN" | "EXPIRED";
            subjectKind?: string | null;
        };
        RefundRequestQueue: {
            approvalAvailable: boolean;
            items: components["schemas"]["RefundRequest"][];
        };
        ReplaceMarketplaceListingOfferRequest: {
            addons: {
                addonRef: string;
                deliveryExtraDays: number;
                price: components["schemas"]["MarketplaceMoney"];
                revisionExtra: number;
                title: string;
            }[];
            expectedVersion: string;
            packages: {
                delivery: {
                    days: number;
                };
                description: string;
                price: components["schemas"]["MarketplaceMoney"];
                revisions: {
                    includedRevisions: number;
                    unlimited: boolean;
                };
                tier: string;
                title: string;
            }[];
        };
        ReplaceMarketplaceListingSamplesRequest: {
            expectedVersion: string;
            mediaAssetRefs: string[];
        };
        SandboxQuotaError: {
            /** @constant */
            code: "SANDBOX_QUOTA_REACHED";
            error: string;
            limit: string;
            /** @enum {string} */
            resource: "sandbox.media.bytes" | "sandbox.media.jobs_per_hour";
            used: string;
        };
        SandboxSimulateRequest: {
            contentId?: string | null;
            conversationId?: string;
            messageId?: string;
            signal?: components["schemas"]["BuyerInterestSignal"];
            text?: string;
        };
        SandboxSimulation: {
            conversationId: string | null;
            events: {
                conversationId: string | null;
                type: string;
            }[];
            /** @enum {string} */
            kind: "message" | "ppv-unlock" | "tip" | "subscription" | "order" | "interest";
            messageId: string | null;
            /** @constant */
            sandbox: true;
            sourceEvents: string[];
        };
        SegmentCriteria: {
            /** @enum {string} */
            type: "ALL_CONVERSATIONS" | "ALL_FOLLOWERS" | "ALL_SUBSCRIBERS" | "PAID_SUBSCRIBERS";
        } | {
            activeWithinDays: number;
            /** @constant */
            type: "RECENT_CONVERSATIONS";
        } | {
            minSpendMinor: string;
            /** @constant */
            type: "SPENDERS";
        } | {
            listKey: string;
            /** @constant */
            type: "FAN_LIST";
        };
        SellerOrder: components["schemas"]["SellerOrderRow"] & {
            creator?: {
                displayName?: string;
                handle?: string;
                id?: string;
            } | null;
            creatorId?: string | null;
            /** @enum {string} */
            perspective?: "CREATOR";
        };
        SellerOrderPage: {
            orders: components["schemas"]["SellerOrderRow"][];
            skip: number;
            take: number;
            total: number;
        };
        SellerOrderRow: {
            amountCents: number;
            /** Format: date-time */
            createdAt: string;
            creatorAmountCents?: number | null;
            feeRatePercent?: number | null;
            fulfilment?: null | {
                /** Format: date-time */
                acceptedAt?: string | null;
                /** Format: date-time */
                autoReleaseAt?: string | null;
                /** Format: date-time */
                deliveredAt?: string | null;
                /** @enum {string} */
                regime?: "AUTOMATIC" | "SELLER_DELIVERED";
                subjectKind?: string;
                subjectTitle?: string | null;
            };
            id: string;
            netReceipts?: Record<string, never> | null;
            orderSource: string;
            platformFeeCents?: number | null;
            status: string;
        };
        /** @enum {string} */
        SenderRole: "USER" | "CREATOR";
        SendMessageRequest: {
            attachments?: string[];
            /** @enum {string} */
            authorship?: "AI_AUTOMATED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT";
            automationRunId?: string;
            body?: string | null;
            expectedLastMessageId?: string;
            /** Format: date-time */
            expiresAt?: string;
            fencingToken?: string | number;
            operatorRef?: string;
            replyToMessageRef?: string;
            templateRef?: string;
            viewOnce?: boolean;
        };
        SendPaidMessageRequest: {
            attachments: {
                caption?: string;
                freeSample?: boolean;
                mediaAssetId: string;
            }[];
            /** @enum {string} */
            authorship?: "AI_AUTOMATED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT";
            automationRunId?: string;
            /** @default false */
            blurPreview?: boolean;
            body?: string;
            expectedLastMessageId?: string;
            /** Format: date-time */
            expiresAt?: string | null;
            fencingToken?: string | number;
            operatorRef?: string;
            price: {
                currency: components["schemas"]["Currency"];
                minor: string;
            };
            /** @default false */
            viewOnce?: boolean;
        };
        SetMarketplaceListingCoverRequest: {
            coverMediaAssetRef: string | null;
            expectedVersion: string;
        };
        SignedUploadParts: {
            parts: {
                expiresInSec: number;
                partNumber: number;
                url: string;
            }[];
        };
        SignUploadPartsRequest: {
            partNumbers: number[];
        };
        /** @enum {string} */
        SpendTier: "NEW" | "BRONZE" | "SILVER" | "GOLD";
        StorageLimitError: {
            /** @constant */
            code: "STORAGE_LIMIT_REACHED";
            error: string;
            quotaBytes: number;
            usedBytes: string;
        };
        Subscriber: {
            avatarUrl: string | null;
            buyerRef?: string | null;
            conversationId: string | null;
            fanDisplayLabel: string;
            /** Format: date-time */
            lastMessageAt: string | null;
            messageCount: number;
            profileSlug: string | null;
            status: string;
            /** Format: date-time */
            subscribedAt: string;
            subscriptionId: string;
            tier: components["schemas"]["SpendTier"] | null;
        };
        SubscriberPage: components["schemas"]["OffsetPage"] & {
            items: components["schemas"]["Subscriber"][];
        };
        TopFan: {
            avatarMediaAssetId: null;
            avatarUrl: string | null;
            buyerRef?: string | null;
            displayName: string | null;
            lifetimeSpendMinor: string;
            profileSlug: null;
            /** @enum {string|null} */
            relationship: "SUBSCRIBER" | "FOLLOWER" | null;
            /** Format: date-time */
            since: string | null;
            subscriber: boolean;
        };
        TopFanList: {
            items: components["schemas"]["TopFan"][];
        };
        UpdateContentRequest: {
            /** @enum {string} */
            audience?: "EVERYONE" | "FOLLOWERS" | "SUBSCRIBERS" | "PAY_PER_VIEW";
            body?: string | null;
            currency?: components["schemas"]["Currency"];
            /** @enum {string|null} */
            maturity?: "ADULT" | "NON_ADULT" | null;
            priceCents?: number;
            status?: components["schemas"]["ContentStatus"];
            tags?: string[];
            teaser?: string | null;
            title?: string;
        };
        UpdateMarketplaceListingPresentationRequest: {
            expectedVersion: string;
            presentation: components["schemas"]["MarketplaceListingPresentation"];
        };
        UpdateMarketplaceListingTermsRequest: {
            expectedVersion: string;
            terms: components["schemas"]["MarketplaceListingTerms"];
        };
        UpdateMassMessageRequest: {
            attachments?: string[];
            /** @enum {string} */
            authorship?: "AI_AUTOMATED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT";
            blurPreview?: boolean;
            body: string;
            mediaAssetIds?: string[];
            operatorRef?: string;
            price?: null | {
                currency?: components["schemas"]["Currency"];
                minor?: string;
            };
            /** Format: date-time */
            scheduledAt?: string | null;
            segmentCriteria?: null | components["schemas"]["SegmentCriteria"] | string;
            unlockPrice?: null | {
                currency: components["schemas"]["Currency"];
                minor: string;
            };
        };
        UpdateMediaAlbumRequest: {
            description?: string | null;
            name?: string;
        };
        UpdateProfileRequest: {
            avatarMediaAssetId?: string | null;
            avatarUrl?: null;
            bio?: string | null;
            categories?: string[];
            concurrentCommissions?: number | null;
            coverMediaAssetId?: string | null;
            customRequestsOpen?: boolean;
            displayName?: string;
            handle?: string;
            messagingAudience?: string;
            orderAudience?: string;
            teaserMediaAssetId?: string | null;
        };
        /** @enum {string} */
        UploadKind: "image" | "video" | "audio" | "document";
        UploadSessionCreated: {
            /** @enum {string} */
            library: "public" | "private";
            upload: {
                expiresInSec: number;
                headers: {
                    [key: string]: string;
                };
                /** @constant */
                method: "PUT";
                url: string;
            } | {
                maxConcurrency: number;
                /** @constant */
                method: "MULTIPART";
                partCount: number;
                partSizeBytes: number;
            };
            uploadSession: {
                /** Format: date-time */
                expiresAt: string;
                id: string;
                kind: components["schemas"]["UploadKind"];
                mimeType: string;
                sizeBytes: number;
            };
        };
        UpsertIceBreakerRequest: {
            attachments?: string[];
            /** @enum {string} */
            authorship?: "AI_AUTOMATED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT";
            body: string;
            /** @default 0 */
            delaySecondsAfterSubscription?: number;
            enabled: boolean;
            mediaAssetIds?: string[];
            operatorRef?: string;
            unlockPrice?: null | {
                /** @default true */
                blurPreview?: boolean;
                currency: components["schemas"]["Currency"];
                /** Format: date-time */
                expiresAt?: string | null;
                minor: string;
            };
        };
        UpsertMessageAutomationRequest: {
            attachments?: string[];
            /** @enum {string} */
            authorship?: "AI_AUTOMATED" | "HUMAN_AUTHORED" | "AI_DRAFTED_HUMAN_SENT";
            /** @default true */
            blurPreview?: boolean;
            body: string;
            /** @default 0 */
            delaySeconds?: number;
            enabled?: boolean;
            mediaAssetIds?: string[];
            operatorRef?: string;
            quietAfterDays?: number | null;
            unlockPrice?: null | {
                currency: components["schemas"]["Currency"];
                minor: string;
            };
        };
        VaultAsset: components["schemas"]["MediaAssetSummary"] & {
            /** @enum {string} */
            lifecycleState: "ACTIVE" | "ARCHIVED";
            moderationState: components["schemas"]["ModerationState"];
            previewPending: boolean;
            previewUrl: string | null;
            /** Format: date-time */
            updatedAt: string;
        };
        VaultPage: components["schemas"]["OffsetPage"] & {
            items: components["schemas"]["VaultAsset"][];
            /** @enum {string} */
            library: "public" | "private";
        };
    };
    responses: {
        AiForbidden: {
            headers: {
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        ApplicationUnauthorized: {
            headers: {
                "WWW-Authenticate"?: string;
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        ApprovalRequired: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ApprovalRequired"];
            };
        };
        BadRequest: {
            headers: {
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        CreatorForbidden: {
            headers: {
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        FeedForbidden: {
            headers: {
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        FeedUnavailable: {
            headers: {
                "Retry-After": components["headers"]["RetryAfter"];
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        InternalError: {
            headers: {
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        MarketplaceStandingForbidden: {
            headers: {
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        NotFound: {
            headers: {
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        SendTooManyRequests: {
            headers: {
                "Retry-After": components["headers"]["RetryAfter"];
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["RateLimitError"];
            };
        };
        ServiceUnavailable: {
            headers: {
                "Retry-After": components["headers"]["RetryAfter"];
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        TooManyRequests: {
            headers: {
                "Retry-After": components["headers"]["RetryAfter"];
                "X-RateLimit-Limit": components["headers"]["XRateLimitLimit"];
                "X-RateLimit-Remaining": components["headers"]["XRateLimitRemaining"];
                "X-RateLimit-Reset": components["headers"]["XRateLimitReset"];
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["RateLimitError"];
            };
        };
        Unauthorized: {
            headers: {
                "X-Request-Id": components["headers"]["XRequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
    };
    parameters: {
        ActionIdempotencyKey: string;
        AiAutomationRefPath: string;
        AiGenerationRefPath: string;
        AiIdempotencyKey: string;
        AiProposalRefPath: string;
        AiRunRefPath: string;
        AiSuggestionRefPath: string;
        AiTurnRefPath: string;
        AiWorkflowRefPath: string;
        AiWorkflowRevisionPath: number;
        AlbumIdPath: string;
        AutomationTriggerPath: components["schemas"]["MessageAutomationTrigger"];
        BulkIdempotencyKey: string;
        BuyerRefPath: string;
        ClaimRefPath: string;
        CommentIdPath: string;
        CommentReplyIdempotencyKey: string;
        ConditionalFieldsIdempotencyKey: string;
        ContentIdPath: string;
        ConversationIdPath: string;
        CreatorIdHeader: string;
        CreatorIdPath: string;
        CrmIdempotencyKey: string;
        FanRefPath: string;
        LinkRefPath: string;
        ListKeyPath: components["schemas"]["FanListKey"];
        MarketingLinkIdempotencyKey: string;
        MarketplaceDealRefPath: string;
        MarketplaceIdempotencyKey: string;
        MarketplaceListingRefPath: string;
        MarketplaceMatchRefPath: string;
        MarketplaceOrderRefPath: string;
        MarketplaceProposalRefPath: string;
        MarketplaceRequestRefPath: string;
        MassMessageIdempotencyKey: string;
        MassMessageIdPath: string;
        MediaAssetIdPath: string;
        MessageIdPath: string;
        NoteRefPath: string;
        OrderIdempotencyKey: string;
        OrderIdPath: string;
        PaidSendIdempotencyKey: string;
        PartnerApprovalId: string;
        SendIdempotencyKey: string;
        Skip: number;
        SubscriptionPlanIdempotencyKey: string;
        TagIdPath: string;
        Take200: number;
        UploadSessionIdPath: string;
    };
    requestBodies: never;
    headers: {
        RetryAfter: number;
        XRateLimitLimit: number;
        XRateLimitRemaining: number;
        XRateLimitReset: number;
        XRequestId: string;
    };
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    listAccounts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Account"][];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getAccountHealth: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listAiAutomations: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiItems"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createAiAutomation: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiAutomationCreateRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiAutomation"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiAutomation: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiAutomation"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listAiAutomationEvents: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiItems"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiAutomationProjection: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiOpaqueObject"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    publishAiAutomationRevision: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiAutomationRevisionRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiAutomation"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listAiAutomationRunsFor: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiItems"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    runAiAutomationNow: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiAutomationRunRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiOpaqueObject"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiOpaqueObject"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    setAiAutomationState: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                automationRef: components["parameters"]["AiAutomationRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiAutomationStateRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiAutomation"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiAutomationCapabilities: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiAutomationCapabilities"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listAiAutomationRuns: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiItems"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiAutomationRun: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                runRef: components["parameters"]["AiRunRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiOpaqueObject"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    cancelAiAutomationRun: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                runRef: components["parameters"]["AiRunRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiOpaqueObject"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    approveAiCopilotProposal: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["AiProposalRefPath"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["AiCopilotProposalApproveRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiCopilotProposalDecision"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-RateLimit-Limit": components["headers"]["XRateLimitLimit"];
                    "X-RateLimit-Remaining": components["headers"]["XRateLimitRemaining"];
                    "X-RateLimit-Reset": components["headers"]["XRateLimitReset"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RateLimitError"];
                };
            };
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    rejectAiCopilotProposal: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["AiProposalRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiCopilotProposalDecision"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    submitAiCopilotTurn: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiCopilotTurnRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiCopilotTurnEnvelope"];
                };
            };
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiCopilotTurnEnvelope"] | components["schemas"]["ApprovalRequired"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiCopilotTurn: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                turnRef: components["parameters"]["AiTurnRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiCopilotTurnEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    submitAiVoice: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiVoiceRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiVoiceAccepted"];
                };
            };
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiVoiceAccepted"] | components["schemas"]["ApprovalRequired"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    sendAiFanReply: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiFanReplySendRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiFanReplySent"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiFanReplySent"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["SendTooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createAiFanReplySuggestion: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiFanReplySuggestionRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiFanReplySuggestionAccepted"];
                };
            };
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiFanReplySuggestionAccepted"] | components["schemas"]["ApprovalRequired"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiFanReplySuggestion: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                suggestionRef: components["parameters"]["AiSuggestionRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiFanReplySuggestion"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiIdentityMinimal: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiIdentityMinimalEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createAiStudioImage: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiStudioImageRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGenerationEnvelope"];
                };
            };
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGenerationEnvelope"] | components["schemas"]["ApprovalRequired"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiStudioImage: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                generationRef: components["parameters"]["AiGenerationRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGenerationEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    cancelAiStudioImage: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                generationRef: components["parameters"]["AiGenerationRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiStudioCancelResult"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiStudioImageFamily: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                generationRef: components["parameters"]["AiGenerationRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGenerationList"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    rerollAiStudioImage: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                generationRef: components["parameters"]["AiGenerationRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGenerationEnvelope"];
                };
            };
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGenerationEnvelope"] | components["schemas"]["ApprovalRequired"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    varyAiStudioImage: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                generationRef: components["parameters"]["AiGenerationRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiStudioVariationRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGenerationEnvelope"];
                };
            };
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGenerationEnvelope"] | components["schemas"]["ApprovalRequired"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listAiStudioPresets: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiStudioPresets"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listAiWorkflows: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowList"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createAiWorkflow: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiWorkflowDefinitionRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowEnvelope"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiWorkflow: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                workflowRef: components["parameters"]["AiWorkflowRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    publishAiWorkflowRevision: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                workflowRef: components["parameters"]["AiWorkflowRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiWorkflowDefinitionRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowEnvelope"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiWorkflowRevision: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                revision: components["parameters"]["AiWorkflowRevisionPath"];
                workflowRef: components["parameters"]["AiWorkflowRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    remixAiWorkflow: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiWorkflowRemixRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowEnvelope"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listAiWorkflowRuns: {
        parameters: {
            query?: {
                workflow?: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowRunList"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    startAiWorkflowRun: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AiWorkflowRunRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowRunEnvelope"];
                };
            };
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowRunEnvelope"] | components["schemas"]["ApprovalRequired"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAiWorkflowRun: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                runRef: components["parameters"]["AiRunRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowRunEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["AiForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    rerunAiWorkflowRun: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["AiIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                runRef: components["parameters"]["AiRunRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowRunEnvelope"];
                };
            };
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiWorkflowRunEnvelope"] | components["schemas"]["ApprovalRequired"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listBuyerInterest: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
                signal?: components["schemas"]["BuyerInterestSignal"];
                since?: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerInterestPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    openBuyerConversation: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                buyerRef: components["parameters"]["BuyerRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerConversationOpened"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getBuyerInterest: {
        parameters: {
            query?: {
                since?: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                buyerRef: components["parameters"]["BuyerRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerInterestDetail"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    deleteOwnContentComment: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                commentId: components["parameters"]["CommentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        changed: boolean;
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listContent: {
        parameters: {
            query?: {
                review?: "IN_REVIEW" | "REJECTED" | "SUBMITTED" | "NOT_SUBMITTED";
                scheduled?: "true";
                skip?: components["parameters"]["Skip"];
                status?: components["schemas"]["ContentStatus"];
                take?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContentPage"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createContent: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["ConditionalFieldsIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateContentRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContentCreated"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getContent: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContentItemEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    deleteContent: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        id: string;
                    };
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    updateContent: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["ConditionalFieldsIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateContentRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContentItemEnvelope"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    listContentAttachments: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["ContentAttachment"][];
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    attachContentMedia: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContentAttachmentEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    detachContentMedia: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    reorderContentAttachments: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    mediaAssetIds: string[];
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["ContentAttachment"][];
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listContentComments: {
        parameters: {
            query?: {
                cursor?: string;
                pageSize?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["ContentComment"][];
                        nextCursor: string | null;
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    replyToContentComment: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["CommentReplyIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    body: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContentCommentWritten"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContentCommentWritten"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    removeContentComment: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                commentId: components["parameters"]["CommentIdPath"];
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        changed: boolean;
                    };
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    scheduleContent: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: date-time */
                    scheduledAt: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        review: components["schemas"]["ContentReview"];
                        /** Format: date-time */
                        scheduledAt: string;
                        scheduleGeneration: number;
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    unscheduleContent: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                contentId: components["parameters"]["ContentIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listConversations: {
        parameters: {
            query?: {
                archived?: "exclude" | "only" | "all";
                cursor?: string;
                fields?: "counters";
                q?: string;
                skip?: components["parameters"]["Skip"];
                sort?: "recent" | "spend" | "unanswered";
                take?: components["parameters"]["Take200"];
                view?: "chat";
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConversationInboxPage"] | components["schemas"]["ChatConversationPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    archiveConversation: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    unarchiveConversation: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getConversationBlock: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BlockState"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    blockConversationCounterpart: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BlockChange"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    unblockConversationCounterpart: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BlockChange"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getBuyerContext: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerContext"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    handoffConversation: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HandoffRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HandoffResult"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getConversationLease: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConversationCoordination"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    manageConversationLease: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LeaseRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConversationLease"] | components["schemas"]["ConversationLeaseReleased"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listConversationLinks: {
        parameters: {
            query?: {
                before?: string;
                take?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConversationLinksPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listConversationMedia: {
        parameters: {
            query?: {
                before?: string;
                take?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConversationMediaPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMessages: {
        parameters: {
            query?: {
                before?: string;
                take?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessagePage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    sendMessage: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["SendIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendMessageRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageEnvelope"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageEnvelope"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["SendTooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    retractMessage: {
        parameters: {
            query?: {
                fencingToken?: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                messageId: components["parameters"]["MessageIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    editMessage: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                messageId: components["parameters"]["MessageIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    body?: string | null;
                    expectedRevision: number;
                    fencingToken?: string | number;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        revision: number;
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    toggleMessageReaction: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                messageId: components["parameters"]["MessageIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    fencingToken?: string | number;
                    kind: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        reaction: {
                            /** @enum {string} */
                            action: "added" | "switched" | "removed";
                            kind: string | null;
                            messageRef: string;
                        };
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    reportMessage: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                messageId: components["parameters"]["MessageIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    detail?: string;
                    reason: string;
                };
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApprovalRequired"] | {
                        report: {
                            submitted: boolean;
                        };
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMessageStatus: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                messageId: components["parameters"]["MessageIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageStatus"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMessagesAfter: {
        parameters: {
            query: {
                cursor: string;
                limit?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageForwardPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    searchConversationMessages: {
        parameters: {
            query: {
                before?: string;
                q: string;
                take?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageSearchPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMessageWindow: {
        parameters: {
            query: {
                anchor: string;
                limit?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageWindow"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    muteConversationFan: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanLabel"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    unmuteConversationFan: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanLabel"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    setConversationNickname: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    nickname?: string | null;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanLabel"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    sendPaidMessage: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["PaidSendIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendPaidMessageRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaidMessageSendResult"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaidMessageSendResult"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-RateLimit-Limit": components["headers"]["XRateLimitLimit"];
                    "X-RateLimit-Remaining": components["headers"]["XRateLimitRemaining"];
                    "X-RateLimit-Reset": components["headers"]["XRateLimitReset"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RateLimitError"];
                };
            };
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    quotePaidMessage: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PaidMessageQuoteRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaidMessageQuoteEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    pinMessage: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    fencingToken?: string | number;
                    messageRef: string;
                };
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    unpinMessage: {
        parameters: {
            query?: {
                fencingToken?: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getConversationPresence: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PresenceResult"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    markConversationRead: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarkReadResult"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    snoozeConversation: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: date-time */
                    until: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConversationFanFacets"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    unsnoozeConversation: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConversationFanFacets"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    setConversationTriageMark: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                mark: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConversationFanFacets"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    clearConversationTriageMark: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                mark: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConversationFanFacets"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listPinnedConversations: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        conversationIds: string[];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listConversationPresence: {
        parameters: {
            query: {
                conversationIds: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        presence: {
                            [key: string]: {
                                /** Format: date-time */
                                lastSeenAt: string | null;
                                /** Format: date-time */
                                observedAt: string;
                                status: string;
                            };
                        };
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listConversationSpend: {
        parameters: {
            query: {
                ids: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: {
                            conversationId: string;
                            lifetimeSpend: {
                                currency: string;
                                minor: string;
                            };
                        }[];
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getConversationTriage: {
        parameters: {
            query: {
                ids: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: {
                            conversationId: string;
                            flagged: boolean;
                            pinned: boolean;
                            /** Format: date-time */
                            snoozedUntil: string | null;
                            vip: boolean;
                        }[];
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getUnreadCount: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        conversations: number;
                        total: number;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getEarningsGoal: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    setEarningsGoal: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    currency: string;
                    label?: string | null;
                    /** Format: date-time */
                    periodEnd: string;
                    /** Format: date-time */
                    periodStart: string;
                    targetMinor: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    resetEarningsGoal: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getEconomicsTerms: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listFanLists: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanListIndex"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createFanList: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["CrmIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FanListNameRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CustomFanListEnvelope"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CustomFanListEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getFanList: {
        parameters: {
            query?: {
                cursor?: string;
                take?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listKey: components["parameters"]["ListKeyPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanListDetail"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    deleteFanList: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listKey: components["parameters"]["ListKeyPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    renameFanList: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listKey: components["parameters"]["ListKeyPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FanListNameRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CustomFanListEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    addFanListMembers: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listKey: components["parameters"]["ListKeyPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FanRefsRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanListMembersAdded"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    removeFanListMembers: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listKey: components["parameters"]["ListKeyPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FanRefsRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanListMembersRemoved"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listFans: {
        parameters: {
            query?: {
                cursor?: string;
                take?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getFanBlock: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BlockState"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    blockFan: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BlockChange"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    unblockFan: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BlockChange"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    openFanConversation: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        conversationId: string;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    muteFan: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    unmuteFan: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    setFanNickname: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FanNicknameRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    clearFanNickname: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listFanNotes: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanNoteList"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createFanNote: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["CrmIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FanNoteRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanNoteEnvelope"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanNoteEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    editFanNote: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
                noteRef: components["parameters"]["NoteRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FanNoteRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanNoteEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    deleteFanNote: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
                noteRef: components["parameters"]["NoteRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    favouriteFanNote: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
                noteRef: components["parameters"]["NoteRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanNoteEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    unfavouriteFanNote: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                fanRef: components["parameters"]["FanRefPath"];
                noteRef: components["parameters"]["NoteRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanNoteEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getFanCounts: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanCounts"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getFanPresence: {
        parameters: {
            query?: {
                buyerRefs?: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FanPresenceResult"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listTopFans: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopFanList"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getIceBreaker: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IceBreakerEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    upsertIceBreaker: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["ConditionalFieldsIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpsertIceBreakerRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IceBreakerEnvelope"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    deleteIceBreaker: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getInsights: {
        parameters: {
            query?: {
                range?: "7d" | "30d" | "90d" | "all";
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listInsightsFeed: {
        parameters: {
            query?: {
                range?: "7d" | "30d" | "90d" | "all";
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    listMarketingLinks: {
        parameters: {
            query?: {
                before?: string;
                limit?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketingLinkPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createMarketingLink: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketingLinkIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    campaignRef?: string | null;
                    creativeName?: string | null;
                    /** @enum {string|null} */
                    declaredChannel?: "social" | "email" | "messaging" | "search" | "display" | "video" | "affiliate" | "offline" | "other" | null;
                    destination: string;
                    name: string;
                    utm?: {
                        campaign?: string | null;
                        content?: string | null;
                        medium?: string | null;
                        source?: string | null;
                        term?: string | null;
                    };
                };
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketingLinkEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            422: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketingLink: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                ref: components["parameters"]["LinkRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketingLinkEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    updateMarketingLink: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                ref: components["parameters"]["LinkRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    creativeName?: string | null;
                    /** @enum {string|null} */
                    declaredChannel?: "social" | "email" | "messaging" | "search" | "display" | "video" | "affiliate" | "offline" | "other" | null;
                    name?: string;
                    /** @enum {string} */
                    state?: "draft" | "active" | "paused" | "archived";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketingLinkEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMarketplaceDeals: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDealPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    recordMarketplaceDeal: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RecordMarketplaceDealRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketplaceDeal: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                dealRef: components["parameters"]["MarketplaceDealRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDeal"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketplaceDealOrder: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                dealRef: components["parameters"]["MarketplaceDealRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMarketplaceListings: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
                state?: "DRAFT" | "PUBLISHED" | "PAUSED" | "ARCHIVED";
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceListingPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createMarketplaceListing: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateMarketplaceListingRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceListing"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceListing"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketplaceListing: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceListing"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    archiveMarketplaceListing: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MarketplaceVersionRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceListing"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    setMarketplaceListingCover: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetMarketplaceListingCoverRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceListing"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketplaceListingOffer: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    replaceMarketplaceListingOffer: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReplaceMarketplaceListingOfferRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    pauseMarketplaceListing: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MarketplaceVersionRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceListing"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    updateMarketplaceListingPresentation: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMarketplaceListingPresentationRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceListing"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    publishMarketplaceListing: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MarketplaceVersionRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceListing"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["MarketplaceStandingForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketplaceListingSamples: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    replaceMarketplaceListingSamples: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReplaceMarketplaceListingSamplesRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    updateMarketplaceListingTerms: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                listingRef: components["parameters"]["MarketplaceListingRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMarketplaceListingTermsRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceListing"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMarketplaceNegotiationSummaries: {
        parameters: {
            query: {
                proposals: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketplaceSellerDelivery: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderRef: components["parameters"]["MarketplaceOrderRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMarketplaceNegotiations: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
                state?: "OPEN" | "ACCEPTED" | "DECLINED" | "WITHDRAWN";
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceNegotiationPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    openMarketplaceNegotiation: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OpenMarketplaceNegotiationRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketplaceNegotiation: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceNegotiation"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    acceptMarketplaceNegotiation: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MarketplaceNegotiationTransitionRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    counterMarketplaceNegotiation: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CounterMarketplaceNegotiationRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    declineMarketplaceNegotiation: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MarketplaceNegotiationTransitionRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMarketplaceNegotiationOffers: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    withdrawMarketplaceNegotiation: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                proposalRef: components["parameters"]["MarketplaceProposalRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MarketplaceNegotiationTransitionRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMarketplaceInboxRequests: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
                state?: "DRAFT" | "OPEN" | "CLOSED";
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceCustomRequestPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketplaceInboxRequest: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                requestRef: components["parameters"]["MarketplaceRequestRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceInboxRequest"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    declineMarketplaceInboxRequest: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                requestRef: components["parameters"]["MarketplaceRequestRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MarketplaceVersionRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMarketplaceMatches: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketplaceMatch: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                matchRef: components["parameters"]["MarketplaceMatchRefPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    acceptMarketplaceMatch: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                matchRef: components["parameters"]["MarketplaceMatchRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MarketplaceEmptyRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            410: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    declineMarketplaceMatch: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["MarketplaceIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                matchRef: components["parameters"]["MarketplaceMatchRefPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MarketplaceEmptyRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            410: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketplaceWorkspace: {
        parameters: {
            query?: {
                states?: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMarketplaceWorkspaceCounts: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceDocument"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMassMessageInsights: {
        parameters: {
            query?: {
                range?: "7d" | "30d" | "90d" | "all";
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MassMessageInsights"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMassMessages: {
        parameters: {
            query?: {
                skip?: components["parameters"]["Skip"];
                take?: components["parameters"]["Take200"];
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MassMessagePage"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createMassMessage: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["MassMessageIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateMassMessageRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MassMessageWriteEnvelope"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MassMessageWriteEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMassMessage: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mid: components["parameters"]["MassMessageIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MassMessageEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    updateMassMessage: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mid: components["parameters"]["MassMessageIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMassMessageRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MassMessageWriteEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    cancelMassMessage: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["MassMessageIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mid: components["parameters"]["MassMessageIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MassMessageEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMassMessageOpens: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mid: components["parameters"]["MassMessageIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MassMessageOpens"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    queueMassMessage: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["MassMessageIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mid: components["parameters"]["MassMessageIdPath"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["QueueMassMessageRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MassMessageEnvelope"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMediaAlbums: {
        parameters: {
            query?: {
                archived?: "true" | "false";
                cursor?: string;
                limit?: number;
                q?: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAlbumPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createMediaAlbum: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateMediaAlbumRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAlbum"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMediaAlbum: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAlbum"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    deleteMediaAlbum: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    updateMediaAlbum: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMediaAlbumRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAlbum"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    archiveMediaAlbum: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAlbumLifecycle"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMediaAlbumAssets: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAlbumAssetPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    addMediaAlbumAsset: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAlbumMembership"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    removeMediaAlbumAsset: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    restoreMediaAlbum: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                albumId: components["parameters"]["AlbumIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAlbumLifecycle"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMediaAssets: {
        parameters: {
            query?: {
                albumId?: string;
                kind?: components["schemas"]["MediaKind"];
                library?: "public" | "private";
                skip?: components["parameters"]["Skip"];
                tagId?: string;
                take?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAssetPage"] | components["schemas"]["VaultPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMediaAsset: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAssetDetail"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    deleteMediaAsset: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AssetDeleted"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    archiveMediaAsset: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AssetLifecycleResult"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    setMediaAssetAskingPrice: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MediaAssetAskingPriceRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAssetAskingPrice"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    fetchMediaAssetBytes: {
        parameters: {
            query: {
                grant: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": string;
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    createMediaFetchGrant: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateMediaFetchGrantRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaFetchGrant"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMediaAssetMaturity: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAssetMaturity"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    restoreMediaAsset: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AssetLifecycleResult"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMediaAssetTags: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaTagItems"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    assignMediaAssetTag: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
                tagId: components["parameters"]["TagIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaTagAssignment"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    unassignMediaAssetTag: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
                tagId: components["parameters"]["TagIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMediaAssetUsage: {
        parameters: {
            query: {
                cursor?: string;
                kind: "content" | "direct_message" | "order_delivery";
                limit?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                mediaAssetId: components["parameters"]["MediaAssetIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAssetUsagePage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMediaAssetStatuses: {
        parameters: {
            query: {
                ids: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaAssetStatuses"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    importProviderAsset: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    provider: string;
                    providerAssetId: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProviderAssetImport"];
                };
            };
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProviderAssetImport"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: components["responses"]["NotFound"];
            422: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    searchProviderAssets: {
        parameters: {
            query: {
                cursor?: string;
                limit?: number;
                provider: string;
                q?: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProviderAssetSearchPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMediaStorage: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaStorage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMediaTags: {
        parameters: {
            query?: {
                archived?: "true" | "false";
                cursor?: string;
                limit?: number;
                q?: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaTagPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createMediaTag: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MediaTagNameRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaTag"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaTag"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    deleteMediaTag: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                tagId: components["parameters"]["TagIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    renameMediaTag: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                tagId: components["parameters"]["TagIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MediaTagNameRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaTag"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createUploadSession: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateUploadRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UploadSessionCreated"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StorageLimitError"] | components["schemas"]["SandboxQuotaError"];
                };
            };
            429: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RateLimitError"] | components["schemas"]["SandboxQuotaError"];
                };
            };
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    abortUploadSession: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                uploadSessionId: components["parameters"]["UploadSessionIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    finalizeUploadSession: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                uploadSessionId: components["parameters"]["UploadSessionIdPath"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["FinalizeUploadRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FinalizedUpload"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FinalizedUpload"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    signUploadParts: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                uploadSessionId: components["parameters"]["UploadSessionIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SignUploadPartsRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SignedUploadParts"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    listMessageAutomations: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageAutomationList"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getMessageAutomation: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                trigger: components["parameters"]["AutomationTriggerPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        rule: components["schemas"]["MessageAutomationRule"] | null;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    upsertMessageAutomation: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["ConditionalFieldsIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                trigger: components["parameters"]["AutomationTriggerPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpsertMessageAutomationRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        rule: components["schemas"]["MessageAutomationRule"];
                    };
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    deleteMessageAutomation: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                trigger: components["parameters"]["AutomationTriggerPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        deleted: true;
                    };
                };
            };
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMessageAutomationHistory: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                trigger: components["parameters"]["AutomationTriggerPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageAutomationHistory"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listMessageTemplates: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["MessageTemplate"][];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createMessageTemplate: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["SendIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MessageTemplateWrite"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageTemplateEnvelope"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageTemplateEnvelope"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    updateMessageTemplate: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["ConditionalFieldsIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                templateRef: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MessageTemplateWrite"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageTemplateEnvelope"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    deleteMessageTemplate: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                templateRef: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listCreatorOrderConversations: {
        parameters: {
            query?: {
                skip?: number;
                take?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderConversationPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    markCreatorOrderConversationRead: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["OrderIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                conversationId: components["parameters"]["ConversationIdPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OkResult"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listCreatorOrderCounterparts: {
        parameters: {
            query: {
                orders: string;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderCounterparts"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    listCreatorOrders: {
        parameters: {
            query?: {
                skip?: number;
                take?: number;
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SellerOrderPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getCreatorOrder: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SellerOrder"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    acknowledgeCreatorOrder: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AcknowledgedResult"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AcknowledgedResult"];
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getCreatorOrderClaims: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderClaimsView"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    respondToCreatorOrderClaim: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["OrderIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                claimRef: components["parameters"]["ClaimRefPath"];
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClaimResponseRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordedResult"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    deliverCreatorOrder: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["OrderIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeliveryRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryResult"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryResult"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getCreatorOrderThread: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PartnerOrderThread"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    sendCreatorOrderMessage: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["OrderIdempotencyKey"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
                orderId: components["parameters"]["OrderIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PartnerOrderMessageRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PartnerOrderMessageEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["SendTooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    quoteCreatorPaidPrice: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PaidMessageQuoteRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaidMessageQuoteEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAccountProfile: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    updateAccountProfile: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProfileRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileEnvelope"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listCreatorRefundRequests: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RefundRequestQueue"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getSalesSummary: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getStorefront: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    updateStorefront: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["ConditionalFieldsIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    rotateStorefrontLink: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["ActionIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getSubscriberCount: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listSubscribers: {
        parameters: {
            query?: {
                skip?: components["parameters"]["Skip"];
                take?: components["parameters"]["Take200"];
            };
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubscriberPage"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["CreatorForbidden"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getSubscriptionPlan: {
        parameters: {
            query?: never;
            header?: {
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    createSubscriptionPlanVersion: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["SubscriptionPlanIdempotencyKey"];
                "Partner-Approval-Id"?: components["parameters"]["PartnerApprovalId"];
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    currency: string;
                    discountMinor?: string;
                    introPriceMinor?: string;
                    /** @enum {integer} */
                    periodMonths: 1 | 3 | 6 | 12;
                    planRef: string;
                    priceMinor: string;
                    trialDays?: number;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            202: components["responses"]["ApprovalRequired"];
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getApplicationCapabilities: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Capabilities"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getApplicationMe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApplicationMe"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    bulkSendMessages: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["BulkIdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BulkMessagesRequest"];
            };
        };
        responses: {
            207: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BulkMessagesResult"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listEvents: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventPage"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["ApplicationUnauthorized"];
            403: components["responses"]["FeedForbidden"];
            410: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["FeedUnavailable"];
        };
    };
    getEventCheckpoint: {
        parameters: {
            query: {
                consumer: string;
                fencingToken?: components["schemas"]["FencingToken"];
                partitions?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventCheckpointLease"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["ApplicationUnauthorized"];
            403: components["responses"]["FeedForbidden"];
            409: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["FeedUnavailable"];
        };
    };
    commitEventCheckpoint: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EventCheckpointCommitRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventCheckpointCommitted"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["ApplicationUnauthorized"];
            403: components["responses"]["FeedForbidden"];
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["FeedUnavailable"];
        };
    };
    revokeToken: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ApplicationTokenRevocationRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["ApplicationTokenRevocationRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["OAuthTokenError"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["OAuthTokenError"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["OAuthTokenError"];
                };
            };
        };
    };
    issueToken: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClientCredentialsTokenRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["ClientCredentialsTokenRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    Pragma?: "no-cache";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApplicationTokenResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["OAuthTokenError"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["OAuthTokenError"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: {
                headers: {
                    "Retry-After": components["headers"]["RetryAfter"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["OAuthTokenError"];
                };
            };
        };
    };
    simulateSandboxInterest: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SandboxSimulateRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    simulateSandboxMessage: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["SandboxSimulateRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    simulateSandboxOrder: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["SandboxSimulateRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    simulateSandboxPpvUnlock: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["SandboxSimulateRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    simulateSandboxSubscription: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["SandboxSimulateRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            409: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    simulateSandboxTip: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
                "X-Creator-Id"?: components["parameters"]["CreatorIdHeader"];
            };
            path: {
                creatorId: components["parameters"]["CreatorIdPath"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["SandboxSimulateRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SandboxSimulation"];
                };
            };
            400: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: {
                headers: {
                    "X-Request-Id": components["headers"]["XRequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
}
