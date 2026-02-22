// src/services/feedParser.ts
import Parser from 'rss-parser';
export class FeedParser {
    parser;
    constructor() {
        this.parser = new Parser();
    }
    async parseFromUrl(url) {
        const feed = await this.parser.parseURL(url);
        return this.mapFeed(feed);
    }
    async parseFromXml(xml) {
        const feed = await this.parser.parseString(xml);
        return this.mapFeed(feed);
    }
    mapFeed(feed) {
        return {
            title: feed.title || 'Untitled Feed',
            items: (feed.items || []).map(item => ({
                title: item.title || 'Untitled',
                link: item.link || '',
                description: item.contentSnippet || item.content || undefined,
                pubDate: item.pubDate || item.isoDate || undefined,
                author: this.extractAuthor(item.creator || item.author),
            })),
        };
    }
    extractAuthor(author) {
        if (typeof author === 'string') {
            return author;
        }
        if (author && typeof author === 'object' && 'name' in author && typeof author.name === 'string') {
            return author.name;
        }
        return undefined;
    }
}
