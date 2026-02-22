// src/services/contentExtractor.ts
import { extract, extractFromHtml as extractHtml } from '@extractus/article-extractor';

export interface ExtractedContent {
  title: string;
  content: string;
  author?: string;
  publishedAt?: number;
}

export class ContentExtractor {
  async extractFromUrl(url: string): Promise<ExtractedContent | null> {
    try {
      const article = await extract(url);
      if (!article || !article.content) return null;

      return {
        title: article.title || 'Untitled',
        content: this.cleanContent(article.content),
        author: article.author || undefined,
        publishedAt: article.published ? new Date(article.published).getTime() : undefined,
      };
    } catch (error) {
      console.error('[ContentExtractor] Extract error:', error);
      return null;
    }
  }

  async extractFromHtml(html: string, url: string): Promise<ExtractedContent | null> {
    try {
      const article = await extractHtml(html, url);
      if (!article || !article.content) return null;

      return {
        title: article.title || 'Untitled',
        content: this.cleanContent(article.content),
        author: article.author || undefined,
        publishedAt: article.published ? new Date(article.published).getTime() : undefined,
      };
    } catch (error) {
      console.error('[ContentExtractor] Extract from HTML error:', error);
      return null;
    }
  }

  isFeedUrl(url: string): boolean {
    const u = url.toLowerCase();
    return (
      u.includes('/feed') ||
      u.includes('/rss') ||
      u.includes('/atom') ||
      u.endsWith('.xml') ||
      u.endsWith('.rss')
    );
  }

  async detectFeed(url: string): Promise<boolean> {
    if (this.isFeedUrl(url)) return true;

    try {
      const response = await fetch(url, {
        headers: { 'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
      });
      const contentType = response.headers.get('content-type') || '';
      const text = await response.text();

      return (
        contentType.includes('xml') ||
        contentType.includes('rss') ||
        contentType.includes('atom') ||
        text.trimStart().startsWith('<?xml') ||
        text.includes('<rss') ||
        text.includes('<feed')
      );
    } catch {
      return false;
    }
  }

  private cleanContent(html: string): string {
    // Remove HTML tags and clean up whitespace
    return html
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ')
      .trim();
  }
}
