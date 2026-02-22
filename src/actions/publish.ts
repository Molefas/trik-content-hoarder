// src/actions/publish.ts
import { v4 as uuid } from 'uuid';
import { Repository } from '../services/repository.js';
import { VoiceProfileGenerator } from '../services/voiceProfileGenerator.js';
import type { LLMClient } from '../services/llm.js';
import type { PublishInput, ActionResponse, SessionState, Content } from '../types.js';

export async function publish(
  input: PublishInput,
  repo: Repository,
  llm: LLMClient,
  session?: SessionState
): Promise<ActionResponse> {
  const voiceGen = new VoiceProfileGenerator(llm);

  // Get article ID from input or session
  const articleId = input.articleId || session?.currentArticleId;

  if (!articleId) {
    return {
      responseMode: 'template',
      agentData: { template: 'not_found' },
    };
  }

  // Get article
  const article = await repo.getArticle(articleId);
  if (!article) {
    return {
      responseMode: 'template',
      agentData: { template: 'not_found' },
    };
  }

  // Check if already published
  if (article.status === 'published') {
    return {
      responseMode: 'template',
      agentData: { template: 'already_published' },
    };
  }

  try {
    // Mark article as published
    const publishedArticle = {
      ...article,
      status: 'published' as const,
      publishedAt: Date.now(),
      updatedAt: Date.now(),
    };
    await repo.saveArticle(publishedArticle);

    // Add article content as a voice sample
    const voiceSample: Content = {
      id: uuid(),
      inspirationId: 'published-article',
      url: `article://${article.id}`,
      title: article.title,
      content: article.content,
      tags: [],
      isVoiceSample: true,
      createdAt: Date.now(),
    };
    await repo.saveContent(voiceSample);

    // Regenerate voice profile
    const samples = await repo.getVoiceSamples();
    const profile = await voiceGen.generate(samples);
    await repo.saveVoiceProfile(profile);

    return {
      responseMode: 'template',
      agentData: {
        template: 'published',
        title: article.title,
        sampleCount: samples.length,
      },
    };
  } catch (error) {
    console.error('[publish] Error publishing article:', error);
    return {
      responseMode: 'template',
      agentData: { template: 'error' },
    };
  }
}
