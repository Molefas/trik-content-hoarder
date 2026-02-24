// src/agent.ts
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { z } from 'zod';
import { tool } from '@langchain/core/tools';
import { ChatAnthropic } from '@langchain/anthropic';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { wrapAgent, transferBackTool } from '@trikhub/sdk';
import { Repository } from './services/repository.js';
import { detectProvider, createLLMClient } from './services/llm.js';
import { addVoiceSample, addInspiration, syncFeeds, search, listContent, create, revise, publish, listArticles, } from './actions/index.js';
const __dirname = dirname(fileURLToPath(import.meta.url));
function formatResult(response) {
    if (response.responseMode === 'passthrough') {
        return response.userContent.content;
    }
    return JSON.stringify(response.agentData);
}
export default wrapAgent(async (context) => {
    // Load system prompt
    const systemPrompt = readFileSync(join(__dirname, '..', 'src', 'prompts', 'system.md'), 'utf-8');
    // Create storage-backed repository
    const repo = new Repository({
        get: async (key) => {
            const val = await context.storage.get(key);
            if (val === null || val === undefined)
                return null;
            return typeof val === 'string' ? val : JSON.stringify(val);
        },
        set: async (key, value) => {
            await context.storage.set(key, value);
        },
    });
    // Create internal LLM client (for article generation, tagging, voice analysis)
    const llmConfig = detectProvider(context.config);
    if (!llmConfig) {
        throw new Error('No LLM provider configured. Set ANTHROPIC_API_KEY or OPENAI_API_KEY.');
    }
    const llm = createLLMClient(llmConfig);
    // Create LangChain chat model (for agent reasoning loop)
    const apiKey = context.config.get('ANTHROPIC_API_KEY');
    if (!apiKey) {
        throw new Error('ANTHROPIC_API_KEY is required for the agent model.');
    }
    const chatModel = new ChatAnthropic({
        apiKey,
        model: 'claude-sonnet-4-20250514',
    });
    // Define tools wrapping action functions
    const tools = [
        tool(async ({ url }) => {
            const result = await addVoiceSample({ url }, repo, llm);
            return formatResult(result);
        }, {
            name: 'addVoiceSample',
            description: 'Add a URL to your own writing as a voice sample for learning your writing style',
            schema: z.object({
                url: z.string().describe('URL to the writing sample'),
            }),
        }),
        tool(async ({ url }) => {
            const result = await addInspiration({ url }, repo, llm);
            return formatResult(result);
        }, {
            name: 'addInspiration',
            description: 'Add a URL to hoard content from. Auto-detects RSS feeds vs single articles.',
            schema: z.object({
                url: z.string().describe('URL to an article or RSS feed'),
            }),
        }),
        tool(async () => {
            const result = await syncFeeds(repo, llm);
            return formatResult(result);
        }, {
            name: 'syncFeeds',
            description: 'Re-fetch all RSS feeds to check for new content',
            schema: z.object({}),
        }),
        tool(async ({ query, tags, limit }) => {
            const result = await search({ query, tags, limit }, repo);
            return formatResult(result.response);
        }, {
            name: 'search',
            description: 'Search hoarded content by query and optional tags',
            schema: z.object({
                query: z.string().describe('Search query'),
                tags: z.array(z.string()).optional().describe('Filter by tags'),
                limit: z.number().optional().describe('Max results (default 10)'),
            }),
        }),
        tool(async ({ tags, limit, offset }) => {
            const result = await listContent({ tags, limit, offset }, repo);
            return formatResult(result);
        }, {
            name: 'listContent',
            description: 'List stored content with optional tag filters and pagination',
            schema: z.object({
                tags: z.array(z.string()).optional().describe('Filter by tags'),
                limit: z.number().optional().describe('Max results (default 20)'),
                offset: z.number().optional().describe('Offset for pagination'),
            }),
        }),
        tool(async ({ instructions, contentIds }) => {
            const result = await create({ instructions, contentIds }, repo, llm);
            return formatResult(result.response);
        }, {
            name: 'create',
            description: 'Generate an article from selected content using voice profile. Always search first to get contentIds.',
            schema: z.object({
                instructions: z
                    .string()
                    .describe('What kind of article to write'),
                contentIds: z
                    .array(z.string())
                    .optional()
                    .describe('Content IDs to use as sources (from search results)'),
            }),
        }),
        tool(async ({ feedback, articleId }) => {
            const result = await revise({ feedback, articleId }, repo, llm);
            return formatResult(result.response);
        }, {
            name: 'revise',
            description: 'Revise a draft article based on feedback',
            schema: z.object({
                feedback: z.string().describe('Revision instructions'),
                articleId: z
                    .string()
                    .optional()
                    .describe('Article ID to revise'),
            }),
        }),
        tool(async ({ articleId }) => {
            const result = await publish({ articleId }, repo, llm);
            return formatResult(result);
        }, {
            name: 'publish',
            description: 'Publish a draft article and update voice profile',
            schema: z.object({
                articleId: z
                    .string()
                    .optional()
                    .describe('Article ID to publish'),
            }),
        }),
        tool(async ({ status, limit }) => {
            const result = await listArticles({ status, limit }, repo);
            return formatResult(result);
        }, {
            name: 'listArticles',
            description: 'List your articles filtered by status',
            schema: z.object({
                status: z
                    .enum(['draft', 'published', 'all'])
                    .optional()
                    .describe('Filter by status (default: all)'),
                limit: z
                    .number()
                    .optional()
                    .describe('Max results (default 20)'),
            }),
        }),
        transferBackTool,
    ];
    // Create the reactive agent
    return createReactAgent({
        llm: chatModel,
        tools,
        messageModifier: systemPrompt,
    });
});
