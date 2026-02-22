// src/actions/create.ts
import { Repository } from '../services/repository.js';
import { ArticleGenerator } from '../services/articleGenerator.js';
import type { LLMClient } from '../services/llm.js';
import type { CreateInput, ActionResponse, SessionState } from '../types.js';

export interface CreateResult {
  response: ActionResponse;
  sessionUpdate?: Partial<SessionState>;
}

export async function create(
  input: CreateInput,
  repo: Repository,
  llm: LLMClient,
  session?: SessionState
): Promise<CreateResult> {
  const { instructions, contentIds: inputContentIds } = input;

  // Get content IDs from input or session
  const contentIds = inputContentIds || session?.currentSearchResults;

  if (!contentIds || contentIds.length === 0) {
    return {
      response: {
        responseMode: 'template',
        agentData: { template: 'no_content' },
      },
    };
  }

  // Get voice profile
  const voiceProfile = await repo.getVoiceProfile();
  if (!voiceProfile || !voiceProfile.analysis) {
    return {
      response: {
        responseMode: 'template',
        agentData: { template: 'no_voice' },
      },
    };
  }

  // Get content by IDs
  const sourceContent = await repo.getContentByIds(contentIds);
  if (sourceContent.length === 0) {
    return {
      response: {
        responseMode: 'template',
        agentData: { template: 'no_content' },
      },
    };
  }

  try {
    // Generate article
    const generator = new ArticleGenerator(llm);
    const article = await generator.generate(sourceContent, voiceProfile, instructions);

    // Save as draft
    await repo.saveArticle(article);

    return {
      response: {
        responseMode: 'passthrough',
        userContent: {
          contentType: 'article',
          content: article.content,
          metadata: {
            articleId: article.id,
            title: article.title,
          },
        },
      },
      sessionUpdate: {
        currentArticleId: article.id,
      },
    };
  } catch (error) {
    console.error('[create] Error generating article:', error);
    return {
      response: {
        responseMode: 'template',
        agentData: { template: 'error' },
      },
    };
  }
}
