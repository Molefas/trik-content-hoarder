// src/services/repository.ts
import {
  Inspiration,
  Content,
  Article,
  VoiceProfile,
  STORAGE_KEYS,
} from '../types.js';

interface Storage {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string) => Promise<void>;
}

export class Repository {
  constructor(private storage: Storage) {}

  // --- Inspirations ---

  private async getInspirations(): Promise<Inspiration[]> {
    const data = await this.storage.get(STORAGE_KEYS.INSPIRATIONS);
    return data ? JSON.parse(data) : [];
  }

  private async setInspirations(inspirations: Inspiration[]): Promise<void> {
    await this.storage.set(STORAGE_KEYS.INSPIRATIONS, JSON.stringify(inspirations));
  }

  async saveInspiration(inspiration: Inspiration): Promise<void> {
    const all = await this.getInspirations();
    const idx = all.findIndex(i => i.id === inspiration.id);
    if (idx >= 0) {
      all[idx] = inspiration;
    } else {
      all.push(inspiration);
    }
    await this.setInspirations(all);
  }

  async getInspiration(id: string): Promise<Inspiration | null> {
    const all = await this.getInspirations();
    return all.find(i => i.id === id) ?? null;
  }

  async listInspirations(): Promise<Inspiration[]> {
    return this.getInspirations();
  }

  async listFeedInspirations(): Promise<Inspiration[]> {
    const all = await this.getInspirations();
    return all.filter(i => i.type === 'feed');
  }

  // --- Content ---

  private async getAllContent(): Promise<Content[]> {
    const data = await this.storage.get(STORAGE_KEYS.CONTENT);
    return data ? JSON.parse(data) : [];
  }

  private async setAllContent(content: Content[]): Promise<void> {
    await this.storage.set(STORAGE_KEYS.CONTENT, JSON.stringify(content));
  }

  async saveContent(content: Content): Promise<void> {
    const all = await this.getAllContent();
    const idx = all.findIndex(c => c.id === content.id);
    if (idx >= 0) {
      all[idx] = content;
    } else {
      all.push(content);
    }
    await this.setAllContent(all);
  }

  async getContent(id: string): Promise<Content | null> {
    const all = await this.getAllContent();
    return all.find(c => c.id === id) ?? null;
  }

  async getContentByUrl(url: string): Promise<Content | null> {
    const all = await this.getAllContent();
    return all.find(c => c.url === url) ?? null;
  }

  async searchContent(query: string, limit = 10): Promise<Content[]> {
    const all = await this.getAllContent();
    const q = query.toLowerCase();
    return all
      .filter(c => !c.isVoiceSample)
      .filter(c =>
        c.title.toLowerCase().includes(q) ||
        c.content.toLowerCase().includes(q) ||
        c.tags.some(t => t.toLowerCase().includes(q))
      )
      .slice(0, limit);
  }

  async listContent(opts: { tags?: string[]; limit?: number; offset?: number } = {}): Promise<Content[]> {
    const { tags, limit = 20, offset = 0 } = opts;
    let all = await this.getAllContent();
    all = all.filter(c => !c.isVoiceSample);

    if (tags && tags.length > 0) {
      all = all.filter(c => tags.some(t => c.tags.includes(t)));
    }

    return all.slice(offset, offset + limit);
  }

  async countContent(): Promise<number> {
    const all = await this.getAllContent();
    return all.filter(c => !c.isVoiceSample).length;
  }

  async getVoiceSamples(): Promise<Content[]> {
    const all = await this.getAllContent();
    return all.filter(c => c.isVoiceSample);
  }

  async getContentByIds(ids: string[]): Promise<Content[]> {
    const all = await this.getAllContent();
    return all.filter(c => ids.includes(c.id));
  }

  // --- Articles ---

  private async getAllArticles(): Promise<Article[]> {
    const data = await this.storage.get(STORAGE_KEYS.ARTICLES);
    return data ? JSON.parse(data) : [];
  }

  private async setAllArticles(articles: Article[]): Promise<void> {
    await this.storage.set(STORAGE_KEYS.ARTICLES, JSON.stringify(articles));
  }

  async saveArticle(article: Article): Promise<void> {
    const all = await this.getAllArticles();
    const idx = all.findIndex(a => a.id === article.id);
    if (idx >= 0) {
      all[idx] = article;
    } else {
      all.push(article);
    }
    await this.setAllArticles(all);
  }

  async getArticle(id: string): Promise<Article | null> {
    const all = await this.getAllArticles();
    return all.find(a => a.id === id) ?? null;
  }

  async listArticles(opts: { status?: 'draft' | 'published' | 'all'; limit?: number } = {}): Promise<Article[]> {
    const { status = 'all', limit = 20 } = opts;
    let all = await this.getAllArticles();

    if (status !== 'all') {
      all = all.filter(a => a.status === status);
    }

    return all.slice(0, limit);
  }

  // --- Voice Profile ---

  async getVoiceProfile(): Promise<VoiceProfile | null> {
    const data = await this.storage.get(STORAGE_KEYS.VOICE_PROFILE);
    return data ? JSON.parse(data) : null;
  }

  async saveVoiceProfile(profile: VoiceProfile): Promise<void> {
    await this.storage.set(STORAGE_KEYS.VOICE_PROFILE, JSON.stringify(profile));
  }
}
