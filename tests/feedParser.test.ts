// tests/feedParser.test.ts
import { describe, it, expect } from 'vitest';
import { FeedParser } from '../src/services/feedParser.js';

describe('FeedParser', () => {
  const parser = new FeedParser();

  it('should parse RSS feed XML', async () => {
    const rss = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0">
        <channel>
          <title>Test Feed</title>
          <item>
            <title>Article 1</title>
            <link>https://example.com/article1</link>
            <description>Description 1</description>
          </item>
          <item>
            <title>Article 2</title>
            <link>https://example.com/article2</link>
            <description>Description 2</description>
          </item>
        </channel>
      </rss>
    `;

    const result = await parser.parseFromXml(rss);

    expect(result.title).toBe('Test Feed');
    expect(result.items).toHaveLength(2);
    expect(result.items[0].title).toBe('Article 1');
    expect(result.items[0].link).toBe('https://example.com/article1');
  });

  it('should parse Atom feed XML', async () => {
    const atom = `
      <?xml version="1.0" encoding="UTF-8"?>
      <feed xmlns="http://www.w3.org/2005/Atom">
        <title>Atom Feed</title>
        <entry>
          <title>Entry 1</title>
          <link href="https://example.com/entry1"/>
          <summary>Summary 1</summary>
          <author><name>John Doe</name></author>
        </entry>
      </feed>
    `;

    const result = await parser.parseFromXml(atom);

    expect(result.title).toBe('Atom Feed');
    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toBe('Entry 1');
  });

  it('should handle feed with missing optional fields', async () => {
    const rss = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0">
        <channel>
          <item>
            <link>https://example.com/minimal</link>
          </item>
        </channel>
      </rss>
    `;

    const result = await parser.parseFromXml(rss);

    expect(result.title).toBe('Untitled Feed');
    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toBe('Untitled');
    expect(result.items[0].link).toBe('https://example.com/minimal');
  });

  it('should handle empty feed', async () => {
    const rss = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0">
        <channel>
          <title>Empty Feed</title>
        </channel>
      </rss>
    `;

    const result = await parser.parseFromXml(rss);

    expect(result.title).toBe('Empty Feed');
    expect(result.items).toHaveLength(0);
  });
});
