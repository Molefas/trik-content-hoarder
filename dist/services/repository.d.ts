import { Inspiration, Content, Article, VoiceProfile } from '../types.js';
interface Storage {
    get: (key: string) => Promise<string | null>;
    set: (key: string, value: string) => Promise<void>;
}
export declare class Repository {
    private storage;
    constructor(storage: Storage);
    private getInspirations;
    private setInspirations;
    saveInspiration(inspiration: Inspiration): Promise<void>;
    getInspiration(id: string): Promise<Inspiration | null>;
    listInspirations(): Promise<Inspiration[]>;
    listFeedInspirations(): Promise<Inspiration[]>;
    private getAllContent;
    private setAllContent;
    saveContent(content: Content): Promise<void>;
    getContent(id: string): Promise<Content | null>;
    getContentByUrl(url: string): Promise<Content | null>;
    searchContent(query: string, limit?: number): Promise<Content[]>;
    listContent(opts?: {
        tags?: string[];
        limit?: number;
        offset?: number;
    }): Promise<Content[]>;
    countContent(): Promise<number>;
    getVoiceSamples(): Promise<Content[]>;
    getContentByIds(ids: string[]): Promise<Content[]>;
    private getAllArticles;
    private setAllArticles;
    saveArticle(article: Article): Promise<void>;
    getArticle(id: string): Promise<Article | null>;
    listArticles(opts?: {
        status?: 'draft' | 'published' | 'all';
        limit?: number;
    }): Promise<Article[]>;
    getVoiceProfile(): Promise<VoiceProfile | null>;
    saveVoiceProfile(profile: VoiceProfile): Promise<void>;
}
export {};
