// src/graph.ts
import { Repository } from './services/repository.js';
import { detectProvider, createLLMClient, type LLMClient, type ConfigContext } from './services/llm.js';
import {
  addVoiceSample,
  addInspiration,
  syncFeeds,
  search,
  listContent,
  create,
  revise,
  publish,
  listArticles,
} from './actions/index.js';
import type { SessionState, ActionResponse } from './types.js';

interface InvokeInput {
  action: string;
  input: Record<string, unknown>;
  session?: {
    history: Array<{
      action: string;
      agentData?: Record<string, unknown>;
      userContent?: Record<string, unknown>;
    }>;
  };
  storage: {
    get: (key: string) => Promise<string | null>;
    set: (key: string, value: string) => Promise<void>;
  };
  config?: ConfigContext | Record<string, string>;
}

async function invoke(ctx: InvokeInput): Promise<ActionResponse> {
  const { action, input, session, storage, config } = ctx;

  // Initialize services
  const repo = new Repository(storage);
  const llmConfig = detectProvider(config);

  // Some actions don't require LLM
  const actionsRequiringLLM = [
    'addVoiceSample',
    'addInspiration',
    'syncFeeds',
    'create',
    'revise',
    'publish',
  ];

  let llm: LLMClient | null = null;
  if (actionsRequiringLLM.includes(action)) {
    if (!llmConfig) {
      console.error('[ContentHoarder] No API key found');
      return {
        responseMode: 'template',
        agentData: { template: 'error' },
      };
    }
    llm = createLLMClient(llmConfig);
  }

  // Extract session state from history
  const sessionState: SessionState = extractSessionState(session?.history ?? []);

  console.log('[ContentHoarder] invoke:', { action, sessionState });

  try {
    switch (action) {
      case 'addVoiceSample':
        return addVoiceSample(input as any, repo, llm!);

      case 'addInspiration':
        return addInspiration(input as any, repo, llm!);

      case 'syncFeeds':
        return syncFeeds(repo, llm!);

      case 'search': {
        const result = await search(input as any, repo);
        return result.response;
      }

      case 'listContent':
        return listContent(input as any, repo);

      case 'create': {
        const result = await create(input as any, repo, llm!, sessionState);
        return result.response;
      }

      case 'revise': {
        const result = await revise(input as any, repo, llm!, sessionState);
        return result.response;
      }

      case 'publish':
        return publish(input as any, repo, llm!, sessionState);

      case 'listArticles':
        return listArticles(input as any, repo);

      default:
        return {
          responseMode: 'template',
          agentData: { template: 'error' },
        };
    }
  } catch (error) {
    console.error('[ContentHoarder] Error:', error);
    return {
      responseMode: 'template',
      agentData: { template: 'error' },
    };
  }
}

function extractSessionState(
  history: Array<{
    action: string;
    agentData?: Record<string, unknown>;
    userContent?: Record<string, unknown>;
  }>
): SessionState {
  const state: SessionState = {};

  for (const entry of history) {
    // Track search results
    if (entry.action === 'search' && entry.agentData?.contentIds) {
      state.currentSearchResults = entry.agentData.contentIds as string[];
    }

    // Track current article from create/revise actions
    if (
      (entry.action === 'create' || entry.action === 'revise') &&
      entry.userContent?.metadata
    ) {
      const metadata = entry.userContent.metadata as Record<string, unknown>;
      if (metadata.articleId) {
        state.currentArticleId = metadata.articleId as string;
      }
    }
  }

  return state;
}

export default { invoke };
