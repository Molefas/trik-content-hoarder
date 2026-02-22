// src/actions/listArticles.ts
import { Repository } from '../services/repository.js';
import type { ListArticlesInput, ActionResponse } from '../types.js';

export async function listArticles(
  input: ListArticlesInput,
  repo: Repository
): Promise<ActionResponse> {
  const { status = 'all', limit = 20 } = input;

  try {
    const articles = await repo.listArticles({ status, limit });

    if (articles.length === 0) {
      return {
        responseMode: 'template',
        agentData: { template: 'empty' },
      };
    }

    // Format articles as markdown list
    const lines = articles.map((a, i) => {
      const statusIcon = a.status === 'published' ? '[Published]' : '[Draft]';
      const date = a.status === 'published' && a.publishedAt
        ? new Date(a.publishedAt).toLocaleDateString()
        : new Date(a.updatedAt).toLocaleDateString();
      return `${i + 1}. **${a.title}** ${statusIcon}\n   - ID: \`${a.id}\`\n   - Date: ${date}`;
    });

    const markdown = `## Your Articles (${articles.length})\n\n${lines.join('\n\n')}`;

    return {
      responseMode: 'passthrough',
      userContent: {
        contentType: 'article-list',
        content: markdown,
        metadata: {
          count: articles.length,
        },
      },
    };
  } catch (error) {
    console.error('[listArticles] Error:', error);
    return {
      responseMode: 'template',
      agentData: { template: 'error' },
    };
  }
}
