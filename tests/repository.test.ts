// tests/repository.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Repository } from '../src/services/repository.js';
import type { Content, Inspiration, Article, VoiceProfile } from '../src/types.js';

describe('Repository', () => {
  let repo: Repository;
  let mockStorage: Map<string, string>;

  beforeEach(() => {
    mockStorage = new Map();
    const storage = {
      get: async (key: string) => mockStorage.get(key) ?? null,
      set: async (key: string, value: string) => { mockStorage.set(key, value); },
    };
    repo = new Repository(storage);
  });

  describe('inspirations', () => {
    it('should save and retrieve inspiration', async () => {
      const inspiration: Inspiration = {
        id: 'insp-1',
        url: 'https://example.com/feed.xml',
        type: 'feed',
        title: 'Example Feed',
        lastFetchedAt: Date.now(),
        createdAt: Date.now(),
      };

      await repo.saveInspiration(inspiration);
      const result = await repo.getInspiration('insp-1');

      expect(result).toEqual(inspiration);
    });

    it('should list all inspirations', async () => {
      const insp1: Inspiration = { id: 'insp-1', url: 'https://a.com', type: 'feed', lastFetchedAt: 0, createdAt: 0 };
      const insp2: Inspiration = { id: 'insp-2', url: 'https://b.com', type: 'single', lastFetchedAt: 0, createdAt: 0 };

      await repo.saveInspiration(insp1);
      await repo.saveInspiration(insp2);

      const all = await repo.listInspirations();
      expect(all).toHaveLength(2);
    });
  });

  describe('content', () => {
    it('should save and search content', async () => {
      const content: Content = {
        id: 'cnt-1',
        inspirationId: 'insp-1',
        url: 'https://example.com/article',
        title: 'AI Revolution',
        content: 'Artificial intelligence is changing everything.',
        tags: ['ai', 'technology'],
        isVoiceSample: false,
        createdAt: Date.now(),
      };

      await repo.saveContent(content);
      const results = await repo.searchContent('artificial intelligence');

      expect(results).toHaveLength(1);
      expect(results[0].id).toBe('cnt-1');
    });

    it('should filter by tags', async () => {
      const content1: Content = {
        id: 'cnt-1', inspirationId: 'i1', url: 'u1', title: 'AI Article',
        content: 'AI content', tags: ['ai'], isVoiceSample: false, createdAt: 0,
      };
      const content2: Content = {
        id: 'cnt-2', inspirationId: 'i2', url: 'u2', title: 'Web Article',
        content: 'Web content', tags: ['web'], isVoiceSample: false, createdAt: 0,
      };

      await repo.saveContent(content1);
      await repo.saveContent(content2);

      const results = await repo.listContent({ tags: ['ai'] });
      expect(results).toHaveLength(1);
      expect(results[0].id).toBe('cnt-1');
    });

    it('should list voice samples', async () => {
      const sample: Content = {
        id: 'cnt-1', inspirationId: 'i1', url: 'u1', title: 'My Post',
        content: 'My writing', tags: [], isVoiceSample: true, createdAt: 0,
      };
      const other: Content = {
        id: 'cnt-2', inspirationId: 'i2', url: 'u2', title: 'Other',
        content: 'Other content', tags: [], isVoiceSample: false, createdAt: 0,
      };

      await repo.saveContent(sample);
      await repo.saveContent(other);

      const samples = await repo.getVoiceSamples();
      expect(samples).toHaveLength(1);
      expect(samples[0].id).toBe('cnt-1');
    });
  });

  describe('articles', () => {
    it('should save and retrieve article', async () => {
      const article: Article = {
        id: 'art-1',
        title: 'My Article',
        content: '# My Article\n\nContent here.',
        status: 'draft',
        sourceContentIds: ['cnt-1'],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await repo.saveArticle(article);
      const result = await repo.getArticle('art-1');

      expect(result).toEqual(article);
    });

    it('should list articles by status', async () => {
      const draft: Article = {
        id: 'art-1', title: 'Draft', content: 'c', status: 'draft',
        sourceContentIds: [], createdAt: 0, updatedAt: 0,
      };
      const published: Article = {
        id: 'art-2', title: 'Published', content: 'c', status: 'published',
        sourceContentIds: [], createdAt: 0, updatedAt: 0, publishedAt: 0,
      };

      await repo.saveArticle(draft);
      await repo.saveArticle(published);

      const drafts = await repo.listArticles({ status: 'draft' });
      expect(drafts).toHaveLength(1);
      expect(drafts[0].id).toBe('art-1');
    });
  });

  describe('voiceProfile', () => {
    it('should save and retrieve voice profile', async () => {
      const profile: VoiceProfile = {
        analysis: 'Casual, technical tone...',
        sampleCount: 5,
        lastUpdatedAt: Date.now(),
      };

      await repo.saveVoiceProfile(profile);
      const result = await repo.getVoiceProfile();

      expect(result).toEqual(profile);
    });
  });
});
