// src/actions/addInspiration.ts
import { v4 as uuid } from 'uuid';
import { ContentExtractor } from '../services/contentExtractor.js';
import { FeedParser } from '../services/feedParser.js';
import { Tagger } from '../services/tagger.js';
export async function addInspiration(input, repo, llm) {
    const extractor = new ContentExtractor();
    const feedParser = new FeedParser();
    const tagger = new Tagger(llm);
    // Detect if URL is a feed
    let isFeed = false;
    try {
        isFeed = await extractor.detectFeed(input.url);
    }
    catch (error) {
        console.error('[addInspiration] Error detecting feed:', error);
        return {
            responseMode: 'template',
            agentData: { template: 'fetch_error' },
        };
    }
    if (isFeed) {
        // Handle RSS/Atom feed
        return await handleFeed(input.url, repo, extractor, feedParser, tagger);
    }
    else {
        // Handle single article
        return await handleSingleArticle(input.url, repo, extractor, tagger);
    }
}
async function handleFeed(url, repo, extractor, feedParser, tagger) {
    // Parse the feed
    let feed;
    try {
        feed = await feedParser.parseFromUrl(url);
    }
    catch (error) {
        console.error('[addInspiration] Feed parse error:', error);
        return {
            responseMode: 'template',
            agentData: { template: 'fetch_error' },
        };
    }
    // Create inspiration record
    const inspiration = {
        id: uuid(),
        url,
        type: 'feed',
        title: feed.title,
        lastFetchedAt: Date.now(),
        createdAt: Date.now(),
    };
    await repo.saveInspiration(inspiration);
    // Fetch and save each feed item
    let savedCount = 0;
    for (const item of feed.items) {
        if (!item.link)
            continue;
        // Skip if content already exists
        const existing = await repo.getContentByUrl(item.link);
        if (existing)
            continue;
        // Extract full content from item URL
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
        savedCount++;
    }
    return {
        responseMode: 'template',
        agentData: {
            template: 'feed_added',
            type: 'feed',
            title: feed.title,
            count: savedCount,
        },
    };
}
async function handleSingleArticle(url, repo, extractor, tagger) {
    // Check if already exists
    const existing = await repo.getContentByUrl(url);
    if (existing) {
        return {
            responseMode: 'template',
            agentData: {
                template: 'content_added',
                type: 'single',
                title: existing.title,
                count: 1,
            },
        };
    }
    // Extract content
    let extracted;
    try {
        extracted = await extractor.extractFromUrl(url);
    }
    catch (error) {
        console.error('[addInspiration] Fetch error:', error);
        return {
            responseMode: 'template',
            agentData: { template: 'fetch_error' },
        };
    }
    if (!extracted) {
        return {
            responseMode: 'template',
            agentData: { template: 'extraction_error' },
        };
    }
    // Create inspiration record
    const inspiration = {
        id: uuid(),
        url,
        type: 'single',
        title: extracted.title,
        lastFetchedAt: Date.now(),
        createdAt: Date.now(),
    };
    await repo.saveInspiration(inspiration);
    // Generate tags
    const tags = await tagger.generateTags(extracted.title, extracted.content);
    // Save content
    const content = {
        id: uuid(),
        inspirationId: inspiration.id,
        url,
        title: extracted.title,
        content: extracted.content,
        author: extracted.author,
        publishedAt: extracted.publishedAt,
        tags,
        isVoiceSample: false,
        createdAt: Date.now(),
    };
    await repo.saveContent(content);
    return {
        responseMode: 'template',
        agentData: {
            template: 'content_added',
            type: 'single',
            title: content.title,
        },
    };
}
