export function toGeminiGenerationConfig(config) {
    return {
        temperature: config.temperature,
        topK: config.topK,
        topP: config.topP,
        maxOutputTokens: config.maxTokens        
    };
};
