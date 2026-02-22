export class VoiceProfileGenerator {
    llm;
    constructor(llm) {
        this.llm = llm;
    }
    async generate(samples) {
        if (samples.length === 0) {
            return {
                analysis: '',
                sampleCount: 0,
                lastUpdatedAt: Date.now(),
            };
        }
        const samplesText = samples
            .slice(0, 10) // Limit to 10 samples
            .map((s, i) => `--- Sample ${i + 1}: "${s.title}" ---\n${s.content.slice(0, 2000)}`)
            .join('\n\n');
        const prompt = `Analyze these writing samples and create a detailed style guide:

${samplesText}

Create a comprehensive style guide covering:
1. Overall tone and voice (formal/casual, technical/accessible, etc.)
2. Sentence structure preferences (short/long, simple/complex)
3. Vocabulary and word choice patterns
4. How ideas are introduced and concluded
5. Use of examples, analogies, or humor
6. Paragraph structure and flow
7. Any distinctive stylistic patterns or quirks

Write the style guide as clear, actionable guidance that could be used to write new content in this voice.`;
        try {
            const analysis = await this.llm.complete(prompt, 2000);
            return {
                analysis: analysis.trim(),
                sampleCount: samples.length,
                lastUpdatedAt: Date.now(),
            };
        }
        catch (error) {
            console.error('[VoiceProfileGenerator] Error:', error);
            return {
                analysis: '',
                sampleCount: samples.length,
                lastUpdatedAt: Date.now(),
            };
        }
    }
}
