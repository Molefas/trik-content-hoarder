// src/actions/syncFeeds.ts
import { v4 as uuid } from 'uuid';
import { ContentExtractor } from '../services/contentExtractor.js';
import { FeedParser } from '../services/feedParser.js';
import { Tagger } from '../services/tagger.js';
export async function syncFeeds(repo, llm) {
    const extractor = new ContentExtractor();
    const feedParser = new FeedParser();
    const tagger = new Tagger(llm);
    // Get all feed inspirations
    const feeds = await repo.listFeedInspirations();
    if (feeds.length === 0) {
        return {
            responseMode: 'template',
            agentData: { template: 'no_feeds' },
        };
    }
    let totalNewContent = 0;
    let errorOccurred = false;
    for (const inspiration of feeds) {
        try {
            // Parse the feed
            const feed = await feedParser.parseFromUrl(inspiration.url);
            // Process each item
            for (const item of feed.items) {
                if (!item.link)
                    continue;
                // Skip if content already exists
                const existing = await repo.getContentByUrl(item.link);
                if (existing)
                    continue;
                // Extract full content
                const extracted = await extractor.extractFromUrl(item.link);
                if (!extracted)
                    continue;
                // Generate tags
                const tags = await tagger.generateTags(extracted.title, extracted.content);
                // Save content
                const content = {
                    id: uuid(),
                    inspirationId: inspiration.id,
                    url: item.link,
                    title: extracted.title,
                    content: extracted.content,
                    author: extracted.author || item.author,
                    publishedAt: extracted.publishedAt || (item.pubDate ? new Date(item.pubDate).getTime() : undefined),
                    tags,
                    isVoiceSample: false,
                    createdAt: Date.now(),
                };
                await repo.saveContent(content);
                totalNewContent++;
            }
            // Update inspiration's lastFetchedAt
            await repo.saveInspiration({
                ...inspiration,
                lastFetchedAt: Date.now(),
            });
        }
        catch (error) {
            console.error(`[syncFeeds] Error syncing feed ${inspiration.url}:`, error);
            errorOccurred = true;
        }
    }
    if (errorOccurred && totalNewContent === 0) {
        return {
            responseMode: 'template',
            agentData: { template: 'error' },
        };
    }
    return {
        responseMode: 'template',
        agentData: {
            template: 'synced',
            feedCount: feeds.length,
            newContentCount: totalNewContent,
        },
    };
}
