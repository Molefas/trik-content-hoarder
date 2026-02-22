// src/actions/revise.ts
import { Repository } from '../services/repository.js';
import { ArticleGenerator } from '../services/articleGenerator.js';
import type { LLMClient } from '../services/llm.js';
import type { ReviseInput, ActionResponse, SessionState } from '../types.js';

export interface ReviseResult {
  response: ActionResponse;
  sessionUpdate?: Partial<SessionState>;
}

export async function revise(
  input: ReviseInput,
  repo: Repository,
  llm: LLMClient,
  session?: SessionState
): Promise<ReviseResult> {
  const { feedback, articleId: inputArticleId } = input;

  // Get article ID from input or session
  const articleId = inputArticleId || session?.currentArticleId;

  if (!articleId) {
    return {
      response: {
        responseMode: 'template',
        agentData: { template: 'no_article' },
      },
    };
  }

  // Get article
  const article = await repo.getArticle(articleId);
  if (!article) {
    return {
      response: {
        responseMode: 'template',
        agentData: { template: 'not_found' },
      },
    };
  }

  // Get voice profile
  const voiceProfile = await repo.getVoiceProfile();
  if (!voiceProfile) {
    // Use empty profile if none exists
    return {
      response: {
        responseMode: 'template',
        agentData: { template: 'error' },
      },
    };
  }

  try {
    // Revise article
    const generator = new ArticleGenerator(llm);
    const revised = await generator.revise(article, feedback, voiceProfile);

    // Save updated article
    await repo.saveArticle(revised);

    return {
      response: {
        responseMode: 'passthrough',
        userContent: {
          contentType: 'article',
          content: revised.content,
          metadata: {
            articleId: revised.id,
            title: revised.title,
          },
        },
      },
      sessionUpdate: {
        currentArticleId: revised.id,
      },
    };
  } catch (error) {
    console.error('[revise] Error revising article:', error);
    return {
      response: {
        responseMode: 'template',
        agentData: { template: 'error' },
      },
    };
  }
}
