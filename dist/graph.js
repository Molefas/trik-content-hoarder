// src/graph.ts
import { StateGraph, START, END, Annotation } from '@langchain/langgraph';
import { Repository } from './services/repository.js';
import { detectProvider, createLLMClient, } from './services/llm.js';
import { addVoiceSample, addInspiration, syncFeeds, search, listContent, create, revise, publish, listArticles, deleteInspiration, followUp, } from './actions/index.js';
// Define the graph state using Annotation
const GraphState = Annotation.Root({
    action: (Annotation),
    input: (Annotation),
    session: (Annotation),
    storage: (Annotation),
    config: (Annotation),
    result: (Annotation),
    // Internal state
    repo: (Annotation),
    llm: (Annotation),
    sessionState: (Annotation),
    sessionHistory: (Annotation),
});
// Actions that require LLM
const ACTIONS_REQUIRING_LLM = [
    'addVoiceSample',
    'addInspiration',
    'syncFeeds',
    'create',
    'revise',
    'publish',
    'followUp',
];
// Error response helper
function errorResponse() {
    return {
        responseMode: 'template',
        agentData: { template: 'error' },
    };
}
// Extract session state from history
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
// Router function - determines which action node to execute
function routeByAction(state) {
    const validActions = [
        'addVoiceSample',
        'addInspiration',
        'syncFeeds',
        'search',
        'listContent',
        'create',
        'revise',
        'publish',
        'listArticles',
        'deleteInspiration',
        'followUp',
    ];
    if (validActions.includes(state.action)) {
        return state.action;
    }
    return 'error';
}
// Initialize node - sets up repo, llm, and session state
async function initializeNode(state) {
    const repo = new Repository(state.storage);
    const sessionHistory = state.session?.history ?? [];
    const sessionState = extractSessionState(sessionHistory);
    let llm = null;
    if (ACTIONS_REQUIRING_LLM.includes(state.action)) {
        const llmConfig = detectProvider(state.config);
        if (!llmConfig) {
            console.error('[ContentHoarder] No API key found');
            return {
                repo,
                llm: null,
                sessionState,
                sessionHistory,
                result: errorResponse(),
            };
        }
        llm = createLLMClient(llmConfig);
    }
    return {
        repo,
        llm,
        sessionState,
        sessionHistory,
    };
}
// Action node: addVoiceSample
async function addVoiceSampleNode(state) {
    if (state.result)
        return {}; // Already have a result (e.g., error from init)
    try {
        const result = await addVoiceSample(state.input, state.repo, state.llm);
        return { result };
    }
    catch (error) {
        console.error('[ContentHoarder] addVoiceSample error:', error);
        return { result: errorResponse() };
    }
}
// Action node: addInspiration
async function addInspirationNode(state) {
    if (state.result)
        return {};
    try {
        const result = await addInspiration(state.input, state.repo, state.llm);
        return { result };
    }
    catch (error) {
        console.error('[ContentHoarder] addInspiration error:', error);
        return { result: errorResponse() };
    }
}
// Action node: syncFeeds
async function syncFeedsNode(state) {
    if (state.result)
        return {};
    try {
        const result = await syncFeeds(state.repo, state.llm);
        return { result };
    }
    catch (error) {
        console.error('[ContentHoarder] syncFeeds error:', error);
        return { result: errorResponse() };
    }
}
// Action node: search
async function searchNode(state) {
    if (state.result)
        return {};
    try {
        const searchResult = await search(state.input, state.repo);
        return { result: searchResult.response };
    }
    catch (error) {
        console.error('[ContentHoarder] search error:', error);
        return { result: errorResponse() };
    }
}
// Action node: listContent
async function listContentNode(state) {
    if (state.result)
        return {};
    try {
        const result = await listContent(state.input, state.repo);
        return { result };
    }
    catch (error) {
        console.error('[ContentHoarder] listContent error:', error);
        return { result: errorResponse() };
    }
}
// Action node: create
async function createNode(state) {
    if (state.result)
        return {};
    try {
        const createResult = await create(state.input, state.repo, state.llm, state.sessionState);
        return { result: createResult.response };
    }
    catch (error) {
        console.error('[ContentHoarder] create error:', error);
        return { result: errorResponse() };
    }
}
// Action node: revise
async function reviseNode(state) {
    if (state.result)
        return {};
    try {
        const reviseResult = await revise(state.input, state.repo, state.llm, state.sessionState);
        return { result: reviseResult.response };
    }
    catch (error) {
        console.error('[ContentHoarder] revise error:', error);
        return { result: errorResponse() };
    }
}
// Action node: publish
async function publishNode(state) {
    if (state.result)
        return {};
    try {
        const result = await publish(state.input, state.repo, state.llm, state.sessionState);
        return { result };
    }
    catch (error) {
        console.error('[ContentHoarder] publish error:', error);
        return { result: errorResponse() };
    }
}
// Action node: listArticles
async function listArticlesNode(state) {
    if (state.result)
        return {};
    try {
        const result = await listArticles(state.input, state.repo);
        return { result };
    }
    catch (error) {
        console.error('[ContentHoarder] listArticles error:', error);
        return { result: errorResponse() };
    }
}
// Action node: deleteInspiration
async function deleteInspirationNode(state) {
    if (state.result)
        return {};
    try {
        const result = await deleteInspiration(state.input, state.repo);
        return { result };
    }
    catch (error) {
        console.error('[ContentHoarder] deleteInspiration error:', error);
        return { result: errorResponse() };
    }
}
// Action node: followUp
async function followUpNode(state) {
    if (state.result)
        return {};
    try {
        const followUpResult = await followUp(state.input, state.repo, state.llm, state.sessionHistory ?? [], state.sessionState);
        return { result: followUpResult.response };
    }
    catch (error) {
        console.error('[ContentHoarder] followUp error:', error);
        return { result: errorResponse() };
    }
}
// Error node - handles unknown actions
async function errorNode(state) {
    console.error(`[ContentHoarder] Unknown action: ${state.action}`);
    return { result: errorResponse() };
}
// Build the workflow
const workflow = new StateGraph(GraphState)
    // Add initialization node
    .addNode('initialize', initializeNode)
    // Add all action nodes
    .addNode('addVoiceSample', addVoiceSampleNode)
    .addNode('addInspiration', addInspirationNode)
    .addNode('syncFeeds', syncFeedsNode)
    .addNode('search', searchNode)
    .addNode('listContent', listContentNode)
    .addNode('create', createNode)
    .addNode('revise', reviseNode)
    .addNode('publish', publishNode)
    .addNode('listArticles', listArticlesNode)
    .addNode('deleteInspiration', deleteInspirationNode)
    .addNode('followUp', followUpNode)
    .addNode('error', errorNode)
    // Add edges
    .addEdge(START, 'initialize')
    .addConditionalEdges('initialize', routeByAction, {
    addVoiceSample: 'addVoiceSample',
    addInspiration: 'addInspiration',
    syncFeeds: 'syncFeeds',
    search: 'search',
    listContent: 'listContent',
    create: 'create',
    revise: 'revise',
    publish: 'publish',
    listArticles: 'listArticles',
    deleteInspiration: 'deleteInspiration',
    followUp: 'followUp',
    error: 'error',
})
    // All action nodes lead to END
    .addEdge('addVoiceSample', END)
    .addEdge('addInspiration', END)
    .addEdge('syncFeeds', END)
    .addEdge('search', END)
    .addEdge('listContent', END)
    .addEdge('create', END)
    .addEdge('revise', END)
    .addEdge('publish', END)
    .addEdge('listArticles', END)
    .addEdge('deleteInspiration', END)
    .addEdge('followUp', END)
    .addEdge('error', END);
// Compile the graph
const graph = workflow.compile();
// Export the invoke function with the same interface as before
export default {
    invoke: async (ctx) => {
        const { action, input, session, storage, config } = ctx;
        const result = await graph.invoke({
            action,
            input,
            session,
            storage,
            config,
            result: undefined,
            repo: undefined,
            llm: undefined,
            sessionState: undefined,
            sessionHistory: undefined,
        });
        return result.result ?? errorResponse();
    },
};
