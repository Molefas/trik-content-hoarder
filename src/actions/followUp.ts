// src/actions/followUp.ts
import { Repository } from '../services/repository.js';
import type { LLMClient } from '../services/llm.js';
import type { ActionResponse, SessionState } from '../types.js';
import {
  buildFollowUpRouterPrompt,
  type SessionHistoryEntry,
} from '../prompts/followUpRouter.js';

// Import all action functions
import { addVoiceSample } from './addVoiceSample.js';
import { addInspiration } from './addInspiration.js';
import { syncFeeds } from './syncFeeds.js';
import { search } from './search.js';
import { listContent } from './listContent.js';
import { create } from './create.js';
import { revise } from './revise.js';
import { publish } from './publish.js';
import { listArticles } from './listArticles.js';
import { deleteInspiration } from './deleteInspiration.js';

export interface FollowUpInput {
  userMessage: string;
}

export interface FollowUpResult {
  response: ActionResponse;
  sessionUpdate?: Partial<SessionState>;
}

interface RouterResponse {
  action: string;
  input: Record<string, unknown>;
}

/**
 * Parse LLM response as JSON router response.
 * Handles potential markdown code blocks and whitespace.
 */
function parseRouterResponse(llmResponse: string): RouterResponse | null {
  try {
    // Try to extract JSON from potential markdown code block
    let jsonStr = llmResponse.trim();

    // Remove markdown code block markers if present
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.slice(7);
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.slice(3);
    }
    if (jsonStr.endsWith('```')) {
      jsonStr = jsonStr.slice(0, -3);
    }

    jsonStr = jsonStr.trim();

    const parsed = JSON.parse(jsonStr);

    // Validate structure
    if (typeof parsed.action !== 'string') {
      console.error('[followUp] Invalid router response: missing action');
      return null;
    }

    return {
      action: parsed.action,
      input: parsed.input || {},
    };
  } catch (error) {
    console.error('[followUp] Failed to parse router response:', error);
    console.error('[followUp] Raw response:', llmResponse);
    return null;
  }
}

/**
 * The followUp action routes user messages to appropriate actions
 * based on session history and LLM analysis.
 */
export async function followUp(
  input: FollowUpInput,
  repo: Repository,
  llm: LLMClient,
  sessionHistory: SessionHistoryEntry[],
  sessionState?: SessionState
): Promise<FollowUpResult> {
  const { userMessage } = input;

  // Check if we have session history to reference
  if (sessionHistory.length === 0) {
    return {
      response: {
        responseMode: 'template',
        agentData: {
          template: 'no_context',
          message: 'No previous actions in this session to follow up on.',
        },
      },
    };
  }

  // Build router prompt and call LLM
  const prompt = buildFollowUpRouterPrompt(sessionHistory, userMessage);

  let llmResponse: string;
  try {
    llmResponse = await llm.complete(prompt, 1024);
  } catch (error) {
    console.error('[followUp] LLM error:', error);
    return {
      response: {
        responseMode: 'template',
        agentData: {
          template: 'error',
          message: 'Failed to analyze follow-up request.',
        },
      },
    };
  }

  // Parse the router response
  const routerResult = parseRouterResponse(llmResponse);
  if (!routerResult) {
    return {
      response: {
        responseMode: 'template',
        agentData: {
          template: 'error',
          message: 'Failed to parse routing decision.',
        },
      },
    };
  }

  const { action, input: actionInput } = routerResult;

  // Route to appropriate action
  try {
    const result = await executeAction(
      action,
      actionInput,
      repo,
      llm,
      sessionState
    );

    // Handle passthrough responses - return directly
    if (result.response.responseMode === 'passthrough') {
      return {
        response: result.response,
        sessionUpdate: result.sessionUpdate,
      };
    }

    // Handle template responses - wrap in followUp's template
    return {
      response: {
        responseMode: 'template',
        agentData: {
          template: 'success',
          routedTo: action,
          nestedAgentData: result.response.agentData,
        },
      },
      sessionUpdate: result.sessionUpdate,
    };
  } catch (error) {
    console.error(`[followUp] Error executing action ${action}:`, error);
    return {
      response: {
        responseMode: 'template',
        agentData: {
          template: 'error',
          routedTo: action,
          message: `Failed to execute ${action} action.`,
        },
      },
    };
  }
}

/**
 * Execute the appropriate action based on the router's decision.
 * Returns normalized result with response and optional sessionUpdate.
 */
async function executeAction(
  action: string,
  input: Record<string, unknown>,
  repo: Repository,
  llm: LLMClient,
  sessionState?: SessionState
): Promise<FollowUpResult> {
  switch (action) {
    case 'addVoiceSample': {
      const response = await addVoiceSample(
        { url: input.url as string },
        repo,
        llm
      );
      return { response };
    }

    case 'addInspiration': {
      const response = await addInspiration(
        { url: input.url as string },
        repo,
        llm
      );
      return { response };
    }

    case 'syncFeeds': {
      const response = await syncFeeds(repo, llm);
      return { response };
    }

    case 'search': {
      const result = await search(
        {
          query: input.query as string,
          tags: input.tags as string[] | undefined,
          limit: input.limit as number | undefined,
        },
        repo
      );
      return {
        response: result.response,
        sessionUpdate: result.sessionUpdate,
      };
    }

    case 'listContent': {
      const response = await listContent(
        {
          tags: input.tags as string[] | undefined,
          limit: input.limit as number | undefined,
          offset: input.offset as number | undefined,
        },
        repo
      );
      return { response };
    }

    case 'create': {
      const result = await create(
        {
          instructions: input.instructions as string,
          contentIds: input.contentIds as string[] | undefined,
        },
        repo,
        llm,
        sessionState
      );
      return {
        response: result.response,
        sessionUpdate: result.sessionUpdate,
      };
    }

    case 'revise': {
      const result = await revise(
        {
          feedback: input.feedback as string,
          articleId: input.articleId as string | undefined,
        },
        repo,
        llm,
        sessionState
      );
      return {
        response: result.response,
        sessionUpdate: result.sessionUpdate,
      };
    }

    case 'publish': {
      const response = await publish(
        {
          articleId: input.articleId as string | undefined,
        },
        repo,
        llm,
        sessionState
      );
      return { response };
    }

    case 'listArticles': {
      const response = await listArticles(
        {
          status: input.status as 'draft' | 'published' | 'all' | undefined,
          limit: input.limit as number | undefined,
        },
        repo
      );
      return { response };
    }

    case 'deleteInspiration': {
      const response = await deleteInspiration(
        {
          inspirationId: input.inspirationId as string | undefined,
          url: input.url as string | undefined,
          deleteContent: input.deleteContent as boolean | undefined,
        },
        repo
      );
      return { response };
    }

    default:
      throw new Error(`Unknown action: ${action}`);
  }
}
