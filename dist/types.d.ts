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
export declare const STORAGE_KEYS: {
    readonly INSPIRATIONS: "inspirations";
    readonly CONTENT: "content";
    readonly ARTICLES: "articles";
    readonly VOICE_PROFILE: "voiceProfile";
};
export interface SessionState {
    currentSearchResults?: string[];
    currentArticleId?: string;
}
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
export interface TrikContext {
    storage: {
        get: (key: string) => Promise<string | null>;
        set: (key: string, value: string) => Promise<void>;
    };
    config: Record<string, string>;
}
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
