export async function search(input, repo) {
    const { query, tags, limit = 10 } = input;
    // Search content by query
    let results = await repo.searchContent(query, limit);
    // Filter by tags if provided
    if (tags && tags.length > 0) {
        results = results.filter(content => tags.some(tag => content.tags.includes(tag.toLowerCase())));
    }
    if (results.length === 0) {
        return {
            response: {
                responseMode: 'template',
                agentData: { template: 'empty' },
            },
        };
    }
    const contentIds = results.map(c => c.id);
    return {
        response: {
            responseMode: 'template',
            agentData: {
                template: 'found',
                count: results.length,
                contentIds,
            },
        },
        sessionUpdate: {
            currentSearchResults: contentIds,
        },
    };
}
