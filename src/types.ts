// Data Models

export interface Inspiration {
  id: string;
  url: string;
  type: 'feed' | 'single';
  title?: string;
  lastFetchedAt: number;
  createdAt: number;
}

export interface Content {
  id: string;
  inspirationId: string;
  url: string;
  title: string;
  content: string;
  author?: string;
  publishedAt?: number;
  tags: string[];
  isVoiceSample: boolean;
  createdAt: number;
}

export interface Article {
  id: string;
  title: string;
  content: string;
  status: 'draft' | 'published';
  sourceContentIds: string[];
  instructions?: string;
  createdAt: number;
  updatedAt: number;
  publishedAt?: number;
}

export interface VoiceProfile {
  analysis: string;
  sampleCount: number;
  lastUpdatedAt: number;
}

// Storage Keys
export const STORAGE_KEYS = {
  INSPIRATIONS: 'inspirations',
  CONTENT: 'content',
  ARTICLES: 'articles',
  VOICE_PROFILE: 'voiceProfile',
} as const;

// Session State
export interface SessionState {
  currentSearchResults?: string[];
  currentArticleId?: string;
}

// Action Input Types
export interface AddVoiceSampleInput {
  url: string;
}

export interface AddInspirationInput {
  url: string;
}

export interface SearchInput {
  query: string;
  tags?: string[];
  limit?: number;
}

export interface ListContentInput {
  tags?: string[];
  limit?: number;
  offset?: number;
}

export interface CreateInput {
  instructions: string;
  contentIds?: string[];
}

export interface ReviseInput {
  feedback: string;
  articleId?: string;
}

export interface PublishInput {
  articleId?: string;
}

export interface ListArticlesInput {
  status?: 'draft' | 'published' | 'all';
  limit?: number;
}

// Trik Context (passed to actions)
export interface TrikContext {
  storage: {
    get: (key: string) => Promise<string | null>;
    set: (key: string, value: string) => Promise<void>;
  };
  config: Record<string, string>;
}

// Response Types
export interface TemplateResponse {
  responseMode: 'template';
  agentData: Record<string, unknown>;
}

export interface PassthroughResponse {
  responseMode: 'passthrough';
  userContent: {
    contentType: string;
    content: string;
    metadata?: Record<string, unknown>;
  };
}

export type ActionResponse = TemplateResponse | PassthroughResponse;
