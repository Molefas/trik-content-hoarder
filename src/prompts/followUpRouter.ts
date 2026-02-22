/**
 * Prompt template for the followUp action router.
 * Analyzes user messages + session history to determine which action to invoke.
 */

export interface SessionHistoryEntry {
  action: string;
  agentData?: Record<string, unknown>;
  userContent?: Record<string, unknown>;
}

/**
 * Formats session history for inclusion in the prompt.
 * Most recent entries first for easier reference.
 */
function formatSessionHistory(
  history: SessionHistoryEntry[]
): string {
  if (history.length === 0) {
    return 'No previous actions in this session.';
  }

  return history
    .map((entry, index) => {
      const lines: string[] = [`[${index + 1}] Action: ${entry.action}`];

      if (entry.agentData && Object.keys(entry.agentData).length > 0) {
        lines.push(`    agentData: ${JSON.stringify(entry.agentData, null, 2).replace(/\n/g, '\n    ')}`);
      }

      if (entry.userContent && Object.keys(entry.userContent).length > 0) {
        // For userContent, show metadata but truncate long content
        const { content, ...rest } = entry.userContent as { content?: string; [key: string]: unknown };
        const summary = {
          ...rest,
          content: content && content.length > 200
            ? `${content.slice(0, 200)}... (truncated)`
            : content,
        };
        lines.push(`    userContent: ${JSON.stringify(summary, null, 2).replace(/\n/g, '\n    ')}`);
      }

      return lines.join('\n');
    })
    .join('\n\n');
}

/**
 * Action schemas for the router prompt.
 * Defined inline for clarity and maintainability.
 */
const ACTION_SCHEMAS = `
1. addVoiceSample
   Purpose: Add a URL to your own writing as a voice sample for style learning
   Input: { url: string (required) }
   Example: { "action": "addVoiceSample", "input": { "url": "https://example.com/my-article" } }

2. addInspiration
   Purpose: Add a URL to hoard content from (RSS feeds, blogs, or single articles)
   Input: { url: string (required) }
   Example: { "action": "addInspiration", "input": { "url": "https://blog.example.com/feed.xml" } }

3. syncFeeds
   Purpose: Re-fetch all feeds and blogs to check for new content
   Input: {} (no parameters)
   Example: { "action": "syncFeeds", "input": {} }

4. search
   Purpose: Search hoarded content by query
   Input: { query: string (required), tags?: string[], limit?: number (1-50, default 10) }
   Example: { "action": "search", "input": { "query": "machine learning", "limit": 5 } }

5. listContent
   Purpose: List stored content with optional tag filter
   Input: { tags?: string[], limit?: number (1-100, default 20), offset?: number (default 0) }
   Example: { "action": "listContent", "input": { "limit": 10 } }

6. create
   Purpose: Generate an article from selected content using voice profile
   Input: { instructions: string (required), contentIds?: string[] }
   Note: If contentIds is omitted, uses results from last search
   Example: { "action": "create", "input": { "instructions": "Write a summary of recent AI trends" } }

7. revise
   Purpose: Edit the current draft article with feedback
   Input: { feedback: string (required), articleId?: string }
   Note: If articleId is omitted, uses current article from session
   Example: { "action": "revise", "input": { "feedback": "Make it shorter and more casual" } }

8. publish
   Purpose: Mark an article as published (adds to voice samples, updates voice profile)
   Input: { articleId?: string }
   Note: If articleId is omitted, uses current article from session
   Example: { "action": "publish", "input": {} }

9. listArticles
   Purpose: List your articles
   Input: { status?: "draft" | "published" | "all" (default "all"), limit?: number (1-100, default 20) }
   Example: { "action": "listArticles", "input": { "status": "draft" } }

10. deleteInspiration
    Purpose: Delete an inspiration and optionally its associated content
    Input: { inspirationId?: string, url?: string, deleteContent?: boolean (default true) }
    Note: Provide either inspirationId OR url to identify what to delete
    Example: { "action": "deleteInspiration", "input": { "inspirationId": "abc-123" } }
`.trim();

/**
 * Builds the complete router prompt for the LLM.
 *
 * @param sessionHistory - Array of previous actions with their results (most recent first)
 * @param userMessage - The user's follow-up message to interpret
 * @returns Complete prompt string for the LLM
 */
export function buildFollowUpRouterPrompt(
  sessionHistory: SessionHistoryEntry[],
  userMessage: string
): string {
  const formattedHistory = formatSessionHistory(sessionHistory);

  return `You are an action router for Content Hoarder, a content curation and article generation system.

Your task: Analyze the user's message and session history to determine which action to call and with what parameters.

## Session History (most recent first)

${formattedHistory}

## User's Message

"${userMessage}"

## Available Actions

${ACTION_SCHEMAS}

## Routing Guidelines

1. **Reference Resolution**: When the user says "those", "them", "it", "that", etc., look at session history for context:
   - After listContent: "delete those" -> use inspirationIds from agentData
   - After search: "use those" with create -> use contentIds from agentData
   - After create: "make it shorter" -> revise with the current article
   - After listArticles: "publish the first one" -> use the article ID

2. **Implicit Parameters**: Some actions have session defaults:
   - create: Uses last search results if contentIds not provided
   - revise: Uses current article if articleId not provided
   - publish: Uses current article if articleId not provided

3. **Intent Detection**:
   - "Add this feed/blog/article" -> addInspiration
   - "Add this as a voice sample" or "learn from this" -> addVoiceSample
   - "Check for new content" or "sync" -> syncFeeds
   - "Find/search for X" -> search
   - "Show me/list my content" -> listContent
   - "Write/create an article about X" -> create
   - "Change/edit/revise X" -> revise
   - "Publish this" -> publish
   - "Show my articles" -> listArticles
   - "Delete/remove X" -> deleteInspiration

4. **Extract IDs from Context**: If the user refers to items from previous results, extract the relevant IDs from session history's agentData fields (contentIds, inspirationIds, articleId).

## Response Format

Respond with ONLY valid JSON in this exact format:
{
  "action": "<action_name>",
  "input": { <parameters> }
}

Do not include any explanation or additional text. Only output the JSON object.`;
}
