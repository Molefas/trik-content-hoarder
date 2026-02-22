// src/actions/listContent.ts
import { Repository } from '../services/repository.js';
import type { ListContentInput, ActionResponse } from '../types.js';

export async function listContent(
  input: ListContentInput,
  repo: Repository
): Promise<ActionResponse> {
  const { tags, limit = 20, offset = 0 } = input;

  try {
    const content = await repo.listContent({ tags, limit, offset });
    const total = await repo.countContent();

    if (content.length === 0) {
      return {
        responseMode: 'template',
        agentData: { template: 'empty' },
      };
    }

    // Format content as markdown list
    const lines = content.map((c, i) => {
      const date = c.publishedAt
        ? new Date(c.publishedAt).toLocaleDateString()
        : new Date(c.createdAt).toLocaleDateString();
      const tagStr = c.tags.length > 0 ? ` [${c.tags.slice(0, 3).join(', ')}]` : '';
      return `${offset + i + 1}. **${c.title}**${tagStr}\n   - ID: \`${c.id}\`\n   - URL: ${c.url}\n   - Date: ${date}`;
    });

    const markdown = `## Hoarded Content (${offset + 1}-${offset + content.length} of ${total})\n\n${lines.join('\n\n')}`;

    return {
      responseMode: 'passthrough',
      userContent: {
        contentType: 'content-list',
        content: markdown,
        metadata: {
          count: content.length,
          total,
        },
      },
    };
  } catch (error) {
    console.error('[listContent] Error:', error);
    return {
      responseMode: 'template',
      agentData: { template: 'error' },
    };
  }
}
