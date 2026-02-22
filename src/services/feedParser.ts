// src/services/feedParser.ts
import Parser from 'rss-parser';

export interface FeedItem {
  title: string;
  link: string;
  description?: string;
  pubDate?: string;
  author?: string;
}

export interface ParsedFeed {
  title: string;
  items: FeedItem[];
}

export class FeedParser {
  private parser: Parser;

  constructor() {
    this.parser = new Parser();
  }

  async parseFromUrl(url: string): Promise<ParsedFeed> {
    const feed = await this.parser.parseURL(url);
    return this.mapFeed(feed);
  }

  async parseFromXml(xml: string): Promise<ParsedFeed> {
    const feed = await this.parser.parseString(xml);
    return this.mapFeed(feed);
  }

  private mapFeed(feed: Parser.Output<Record<string, unknown>>): ParsedFeed {
    return {
      title: feed.title || 'Untitled Feed',
      items: (feed.items || []).map(item => ({
        title: item.title || 'Untitled',
        link: item.link || '',
        description: item.contentSnippet || item.content || undefined,
        pubDate: item.pubDate || item.isoDate || undefined,
        author: item.creator || item.author || undefined,
      })),
    };
  }
}
