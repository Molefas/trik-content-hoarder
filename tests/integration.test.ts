// tests/integration.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import graph from '../src/graph.js';

describe('Content Hoarder Integration', () => {
  let mockStorage: Map<string, string>;
  let storage: {
    get: (k: string) => Promise<string | null>;
    set: (k: string, v: string) => Promise<void>;
  };

  beforeEach(() => {
    mockStorage = new Map();
    storage = {
      get: async (key: string) => mockStorage.get(key) ?? null,
      set: async (key: string, value: string) => {
        mockStorage.set(key, value);
      },
    };
  });

  describe('listContent', () => {
    it('should handle listContent with empty storage', async () => {
      const result = await graph.invoke({
        action: 'listContent',
        input: {},
        storage,
        config: { ANTHROPIC_API_KEY: 'test-key' },
      });

      expect(result.responseMode).toBe('template');
      expect((result as any).agentData.template).toBe('empty');
    });
  });

  describe('listArticles', () => {
    it('should handle listArticles with empty storage', async () => {
      const result = await graph.invoke({
        action: 'listArticles',
        input: {},
        storage,
        config: { ANTHROPIC_API_KEY: 'test-key' },
      });

      expect(result.responseMode).toBe('template');
      expect((result as any).agentData.template).toBe('empty');
    });
  });

  describe('syncFeeds', () => {
    it('should handle syncFeeds with no feeds', async () => {
      const result = await graph.invoke({
        action: 'syncFeeds',
        input: {},
        storage,
        config: { ANTHROPIC_API_KEY: 'test-key' },
      });

      expect(result.responseMode).toBe('template');
      expect((result as any).agentData.template).toBe('no_feeds');
    });
  });

  describe('create', () => {
    it('should handle create with no content selected', async () => {
      const result = await graph.invoke({
        action: 'create',
        input: { instructions: 'Write something' },
        storage,
        config: { ANTHROPIC_API_KEY: 'test-key' },
      });

      expect(result.responseMode).toBe('template');
      expect((result as any).agentData.template).toBe('no_content');
    });
  });

  describe('revise', () => {
    it('should handle revise with no article in session', async () => {
      const result = await graph.invoke({
        action: 'revise',
        input: { feedback: 'Make it better' },
        storage,
        config: { ANTHROPIC_API_KEY: 'test-key' },
      });

      expect(result.responseMode).toBe('template');
      expect((result as any).agentData.template).toBe('no_article');
    });
  });

  describe('publish', () => {
    it('should handle publish with no article in session', async () => {
      const result = await graph.invoke({
        action: 'publish',
        input: {},
        storage,
        config: { ANTHROPIC_API_KEY: 'test-key' },
      });

      expect(result.responseMode).toBe('template');
      expect((result as any).agentData.template).toBe('not_found');
    });
  });

  describe('search', () => {
    it('should handle search with no matching content', async () => {
      const result = await graph.invoke({
        action: 'search',
        input: { query: 'nonexistent' },
        storage,
        config: { ANTHROPIC_API_KEY: 'test-key' },
      });

      expect(result.responseMode).toBe('template');
      expect((result as any).agentData.template).toBe('empty');
    });
  });

  describe('error handling', () => {
    it('should handle unknown action', async () => {
      const result = await graph.invoke({
        action: 'unknownAction',
        input: {},
        storage,
        config: { ANTHROPIC_API_KEY: 'test-key' },
      });

      expect(result.responseMode).toBe('template');
      expect((result as any).agentData.template).toBe('error');
    });

    it('should handle missing API key for actions requiring LLM', async () => {
      const result = await graph.invoke({
        action: 'create',
        input: { instructions: 'Write something' },
        storage,
        config: {},
      });

      expect(result.responseMode).toBe('template');
      expect((result as any).agentData.template).toBe('error');
    });

    it('should allow actions not requiring LLM without API key', async () => {
      const result = await graph.invoke({
        action: 'listContent',
        input: {},
        storage,
        config: {},
      });

      // Should work without API key - returns empty since no content
      expect(result.responseMode).toBe('template');
      expect((result as any).agentData.template).toBe('empty');
    });
  });

  describe('session state extraction', () => {
    it('should extract currentArticleId from create action in history', async () => {
      // First, we need to set up storage with content to simulate a full workflow
      // For this test, we just verify revise uses session state
      const result = await graph.invoke({
        action: 'revise',
        input: { feedback: 'Make it better' },
        session: {
          history: [
            {
              action: 'create',
              userContent: {
                metadata: { articleId: 'art-123' },
              },
            },
          ],
        },
        storage,
        config: { ANTHROPIC_API_KEY: 'test-key' },
      });

      // Should try to find article (not_found because article doesn't exist in storage)
      expect(result.responseMode).toBe('template');
      expect((result as any).agentData.template).toBe('not_found');
    });

    it('should extract currentSearchResults from search action in history', async () => {
      // Create action should look for content IDs from session
      const result = await graph.invoke({
        action: 'create',
        input: { instructions: 'Write something' },
        session: {
          history: [
            {
              action: 'search',
              agentData: {
                template: 'found',
                contentIds: ['cnt-1', 'cnt-2'],
              },
            },
          ],
        },
        storage,
        config: { ANTHROPIC_API_KEY: 'test-key' },
      });

      // Should fail because voice profile is missing (we got past the no_content check)
      expect(result.responseMode).toBe('template');
      // It will fail with no_voice because voice profile doesn't exist
      expect((result as any).agentData.template).toBe('no_voice');
    });
  });
});
