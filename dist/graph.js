// src/graph.ts
import { Repository } from './services/repository.js';
import { detectProvider, createLLMClient } from './services/llm.js';
import { addVoiceSample, addInspiration, syncFeeds, search, listContent, create, revise, publish, listArticles, } from './actions/index.js';
async function invoke(ctx) {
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
    let llm = null;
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
    const sessionState = extractSessionState(session?.history ?? []);
    console.log('[ContentHoarder] invoke:', { action, sessionState });
    try {
        switch (action) {
            case 'addVoiceSample':
                return addVoiceSample(input, repo, llm);
            case 'addInspiration':
                return addInspiration(input, repo, llm);
            case 'syncFeeds':
                return syncFeeds(repo, llm);
            case 'search': {
                const result = await search(input, repo);
                return result.response;
            }
            case 'listContent':
                return listContent(input, repo);
            case 'create': {
                const result = await create(input, repo, llm, sessionState);
                return result.response;
            }
            case 'revise': {
                const result = await revise(input, repo, llm, sessionState);
                return result.response;
            }
            case 'publish':
                return publish(input, repo, llm, sessionState);
            case 'listArticles':
                return listArticles(input, repo);
            default:
                return {
                    responseMode: 'template',
                    agentData: { template: 'error' },
                };
        }
    }
    catch (error) {
        console.error('[ContentHoarder] Error:', error);
        return {
            responseMode: 'template',
            agentData: { template: 'error' },
        };
    }
}
function extractSessionState(history) {
    const state = {};
    for (const entry of history) {
        // Track search results
        if (entry.action === 'search' && entry.agentData?.contentIds) {
            state.currentSearchResults = entry.agentData.contentIds;
        }
        // Track current article from create/revise actions
        if ((entry.action === 'create' || entry.action === 'revise') &&
            entry.userContent?.metadata) {
            const metadata = entry.userContent.metadata;
            if (metadata.articleId) {
                state.currentArticleId = metadata.articleId;
            }
        }
    }
    return state;
}
export default { invoke };
