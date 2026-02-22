export interface ExtractedContent {
    title: string;
    content: string;
    author?: string;
    publishedAt?: number;
}
export declare class ContentExtractor {
    extractFromUrl(url: string): Promise<ExtractedContent | null>;
    extractFromHtml(html: string, url: string): Promise<ExtractedContent | null>;
    isFeedUrl(url: string): boolean;
    detectFeed(url: string): Promise<boolean>;
    private cleanContent;
}
