// src/services/articleGenerator.ts
import type { LLMClient } from './llm.js';
import type { Content, VoiceProfile, Article } from '../types.js';
import { v4 as uuid } from 'uuid';

export class ArticleGenerator {
  constructor(private llm: LLMClient) {}

  async generate(
    sourceContent: Content[],
    voiceProfile: VoiceProfile,
    instructions: string
  ): Promise<Article> {
    const sourcesText = sourceContent
      .map((c, i) => `--- Source ${i + 1}: "${c.title}" ---\n${c.content.slice(0, 3000)}`)
      .join('\n\n');

    const prompt = `You are writing an article based on the following source material and instructions.

## Voice/Style Guide
${voiceProfile.analysis || 'Write in a clear, engaging style.'}

## Source Material
${sourcesText}

## Instructions
${instructions}

## Task
Write a well-structured article in Markdown format based on the source material and instructions.
Follow the voice/style guide closely.
Include a title as an H1 heading at the start.
Be original - synthesize and transform the source material, don't just summarize.`;

    const content = await this.llm.complete(prompt, 4000);
    const title = this.extractTitle(content);

    return {
      id: uuid(),
      title,
      content: content.trim(),
      status: 'draft',
      sourceContentIds: sourceContent.map(c => c.id),
      instructions,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
  }

  async revise(article: Article, feedback: string, voiceProfile: VoiceProfile): Promise<Article> {
    const prompt = `You are revising an article based on feedback.

## Voice/Style Guide
${voiceProfile.analysis || 'Write in a clear, engaging style.'}

## Current Article
${article.content}

## Feedback
${feedback}

## Task
Revise the article according to the feedback.
Maintain the voice/style guide.
Return the complete revised article in Markdown format.`;

    const content = await this.llm.complete(prompt, 4000);
    const title = this.extractTitle(content);

    return {
      ...article,
      title: title || article.title,
      content: content.trim(),
      updatedAt: Date.now(),
    };
  }

  private extractTitle(content: string): string {
    const match = content.match(/^#\s+(.+)$/m);
    return match ? match[1].trim() : 'Untitled';
  }
}
