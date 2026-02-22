// tests/contentExtractor.test.ts
import { describe, it, expect, vi } from 'vitest';
import { ContentExtractor } from '../src/services/contentExtractor.js';

describe('ContentExtractor', () => {
  const extractor = new ContentExtractor();

  it('should extract article content from HTML', async () => {
    // More realistic HTML that the article extractor can parse
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Test Article - Example Site</title>
          <meta property="og:title" content="Test Article Title" />
          <meta name="author" content="John Doe" />
        </head>
        <body>
          <header>
            <nav>Navigation here</nav>
          </header>
          <main>
            <article>
              <h1>Test Article Title</h1>
              <p class="byline">By John Doe</p>
              <p>This is the main content of the article. It contains important information that readers want to see.</p>
              <p>The article continues with more paragraphs of text. Each paragraph adds value and context to the story being told.</p>
              <p>Finally, the article concludes with some final thoughts on the topic at hand.</p>
            </article>
          </main>
          <footer>Footer content</footer>
        </body>
      </html>
    `;

    const result = await extractor.extractFromHtml(html, 'https://example.com/article');

    expect(result).not.toBeNull();
    expect(result?.title).toContain('Test');
    expect(result?.content).toContain('main content');
  });

  it('should detect if URL is a feed', () => {
    expect(extractor.isFeedUrl('https://example.com/feed.xml')).toBe(true);
    expect(extractor.isFeedUrl('https://example.com/rss')).toBe(true);
    expect(extractor.isFeedUrl('https://example.com/atom.xml')).toBe(true);
    expect(extractor.isFeedUrl('https://example.com/feed')).toBe(true);
    expect(extractor.isFeedUrl('https://example.com/article')).toBe(false);
  });
});
