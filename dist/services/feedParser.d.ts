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
export declare class FeedParser {
    private parser;
    constructor();
    parseFromUrl(url: string): Promise<ParsedFeed>;
    parseFromXml(xml: string): Promise<ParsedFeed>;
    private mapFeed;
    private extractAuthor;
}
