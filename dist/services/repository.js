// src/services/repository.ts
import { STORAGE_KEYS, } from '../types.js';
export class Repository {
    storage;
    constructor(storage) {
        this.storage = storage;
    }
    // --- Inspirations ---
    async getInspirations() {
        const data = await this.storage.get(STORAGE_KEYS.INSPIRATIONS);
        return data ? JSON.parse(data) : [];
    }
    async setInspirations(inspirations) {
        await this.storage.set(STORAGE_KEYS.INSPIRATIONS, JSON.stringify(inspirations));
    }
    async saveInspiration(inspiration) {
        const all = await this.getInspirations();
        const idx = all.findIndex(i => i.id === inspiration.id);
        if (idx >= 0) {
            all[idx] = inspiration;
        }
        else {
            all.push(inspiration);
        }
        await this.setInspirations(all);
    }
    async getInspiration(id) {
        const all = await this.getInspirations();
        return all.find(i => i.id === id) ?? null;
    }
    async listInspirations() {
        return this.getInspirations();
    }
    async listFeedInspirations() {
        const all = await this.getInspirations();
        return all.filter(i => i.type === 'feed');
    }
    // --- Content ---
    async getAllContent() {
        const data = await this.storage.get(STORAGE_KEYS.CONTENT);
        return data ? JSON.parse(data) : [];
    }
    async setAllContent(content) {
        await this.storage.set(STORAGE_KEYS.CONTENT, JSON.stringify(content));
    }
    async saveContent(content) {
        const all = await this.getAllContent();
        const idx = all.findIndex(c => c.id === content.id);
        if (idx >= 0) {
            all[idx] = content;
        }
        else {
            all.push(content);
        }
        await this.setAllContent(all);
    }
    async getContent(id) {
        const all = await this.getAllContent();
        return all.find(c => c.id === id) ?? null;
    }
    async getContentByUrl(url) {
        const all = await this.getAllContent();
        return all.find(c => c.url === url) ?? null;
    }
    async searchContent(query, limit = 10) {
        const all = await this.getAllContent();
        const q = query.toLowerCase();
        return all
            .filter(c => !c.isVoiceSample)
            .filter(c => c.title.toLowerCase().includes(q) ||
            c.content.toLowerCase().includes(q) ||
            c.tags.some(t => t.toLowerCase().includes(q)))
            .slice(0, limit);
    }
    async listContent(opts = {}) {
        const { tags, limit = 20, offset = 0 } = opts;
        let all = await this.getAllContent();
        all = all.filter(c => !c.isVoiceSample);
        if (tags && tags.length > 0) {
            all = all.filter(c => tags.some(t => c.tags.includes(t)));
        }
        return all.slice(offset, offset + limit);
    }
    async countContent() {
        const all = await this.getAllContent();
        return all.filter(c => !c.isVoiceSample).length;
    }
    async getVoiceSamples() {
        const all = await this.getAllContent();
        return all.filter(c => c.isVoiceSample);
    }
    async getContentByIds(ids) {
        const all = await this.getAllContent();
        return all.filter(c => ids.includes(c.id));
    }
    // --- Articles ---
    async getAllArticles() {
        const data = await this.storage.get(STORAGE_KEYS.ARTICLES);
        return data ? JSON.parse(data) : [];
    }
    async setAllArticles(articles) {
        await this.storage.set(STORAGE_KEYS.ARTICLES, JSON.stringify(articles));
    }
    async saveArticle(article) {
        const all = await this.getAllArticles();
        const idx = all.findIndex(a => a.id === article.id);
        if (idx >= 0) {
            all[idx] = article;
        }
        else {
            all.push(article);
        }
        await this.setAllArticles(all);
    }
    async getArticle(id) {
        const all = await this.getAllArticles();
        return all.find(a => a.id === id) ?? null;
    }
    async listArticles(opts = {}) {
        const { status = 'all', limit = 20 } = opts;
        let all = await this.getAllArticles();
        if (status !== 'all') {
            all = all.filter(a => a.status === status);
        }
        return all.slice(0, limit);
    }
    // --- Voice Profile ---
    async getVoiceProfile() {
        const data = await this.storage.get(STORAGE_KEYS.VOICE_PROFILE);
        return data ? JSON.parse(data) : null;
    }
    async saveVoiceProfile(profile) {
        await this.storage.set(STORAGE_KEYS.VOICE_PROFILE, JSON.stringify(profile));
    }
}
