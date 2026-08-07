
import { toGeminiGenerationConfig } from "./adapters/generateConfig.js";
import { toGeminiSystemInstruction } from "./adapters/generateSystemInstruction.js";
import { toGeminiContents } from "./adapters/toGeminiContents.js";
import { LLMProvider } from "./LLMProvider.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

export class GeminiProvider extends LLMProvider {
    constructor(apiKey) {
        super();
        this.apiKey = apiKey;
        this.genAI = new GoogleGenerativeAI(apiKey);
    }

    async sendMessage(message, config) {
        try {
            const systemInstruction = toGeminiSystemInstruction(config);
            const model = this.genAI.getGenerativeModel({
                model: "gemini-flash-latest",
                systemInstruction
            });
            const generationConfig = toGeminiGenerationConfig(config);
            const contents = toGeminiContents(message);

            const result = await model.generateContent({
                contents,
                generationConfig
            });
            
            return result.response.text();
        } catch (error) {
            console.error(error);
            console.error(error.message);
            console.error(error.stack);
            throw error;
        }
    };

    async *streamMessage(message, config) {
        const systemInstruction = toGeminiSystemInstruction(config);
        const model = this.genAI.getGenerativeModel({
            model: "gemini-flash-latest",
            systemInstruction
        });
        const generationConfig = toGeminiGenerationConfig(config);
        const contents = toGeminiContents(message);

        console.log('Configuração recebida no GeminiProvider:', config);
        const result =
            await model.generateContentStream({
                contents,
                generationConfig
            });
        for await (const chunk of result.stream) {
            yield chunk.text();
        }
    }

    async listModels() {
        const response =
            await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models?key=${this.apiKey}`
            );
        const data =
            await response.json();
        console.log(data);
    };
}