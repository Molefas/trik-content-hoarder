// src/actions/addVoiceSample.ts
import { v4 as uuid } from 'uuid';
import { Repository } from '../services/repository.js';
import { ContentExtractor } from '../services/contentExtractor.js';
import { Tagger } from '../services/tagger.js';
import { VoiceProfileGenerator } from '../services/voiceProfileGenerator.js';
import type { LLMClient } from '../services/llm.js';
import type { AddVoiceSampleInput, ActionResponse, Content } from '../types.js';

export async function addVoiceSample(
  input: AddVoiceSampleInput,
  repo: Repository,
  llm: LLMClient
): Promise<ActionResponse> {
  const extractor = new ContentExtractor();
  const tagger = new Tagger(llm);
  const voiceGen = new VoiceProfileGenerator(llm);

  // Check if already exists as a voice sample
  const existing = await repo.getContentByUrl(input.url);
  if (existing?.isVoiceSample) {
    const samples = await repo.getVoiceSamples();
    return {
      responseMode: 'template',
      agentData: {
        template: 'success',
        title: existing.title,
        sampleCount: samples.length,
      },
    };
  }

  // Extract content from URL
  let extracted;
  try {
    extracted = await extractor.extractFromUrl(input.url);
  } catch (error) {
    console.error('[addVoiceSample] Fetch error:', error);
    return {
      responseMode: 'template',
      agentData: { template: 'fetch_error' },
    };
  }

  if (!extracted) {
    return {
      responseMode: 'template',
      agentData: { template: 'extraction_error' },
    };
  }

  // Generate tags
  const tags = await tagger.generateTags(extracted.title, extracted.content);

  // Save as voice sample
  const content: Content = {
    id: uuid(),
    inspirationId: 'voice-sample',
    url: input.url,
    title: extracted.title,
    content: extracted.content,
    author: extracted.author,
    publishedAt: extracted.publishedAt,
    tags,
    isVoiceSample: true,
    createdAt: Date.now(),
  };
  await repo.saveContent(content);

  // Regenerate voice profile with all samples
  const samples = await repo.getVoiceSamples();
  const profile = await voiceGen.generate(samples);
  await repo.saveVoiceProfile(profile);

  return {
    responseMode: 'template',
    agentData: {
      template: 'success',
      title: content.title,
      sampleCount: samples.length,
    },
  };
}
