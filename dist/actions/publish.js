// src/actions/publish.ts
import { v4 as uuid } from 'uuid';
import { VoiceProfileGenerator } from '../services/voiceProfileGenerator.js';
export async function publish(input, repo, llm, session) {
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
            status: 'published',
            publishedAt: Date.now(),
            updatedAt: Date.now(),
        };
        await repo.saveArticle(publishedArticle);
        // Add article content as a voice sample
        const voiceSample = {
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
    }
    catch (error) {
        console.error('[publish] Error publishing article:', error);
        return {
            responseMode: 'template',
            agentData: { template: 'error' },
        };
    }
}
