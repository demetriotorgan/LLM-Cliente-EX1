
import { toGeminiGenerationConfig } from "./adapters/generateConfig.js";
import { toGeminiSystemInstruction } from "./adapters/generateSystemInstruction.js";
import { toGeminiContents } from "./adapters/toGeminiContents.js";
import { LLMProvider } from "./LLMProvider.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

export class GeminiProvider extends LLMProvider {
    constructor(apiKey, defaultModel = "gemini-3-flash-preview") {
        super();
        this.apiKey = apiKey;
        this.defaultModel = defaultModel;
        this.genAI = new GoogleGenerativeAI(apiKey);
    }

    //Método auxiliar para evitar duplicação de inicialização do modelo
    privateGetModel(config) {
        const systemInstruction = toGeminiSystemInstruction(config);
        const modelName = config?.model || this.defaultModel;

        return this.genAI.getGenerativeModel({
            model: modelName,
            systemInstruction
        });
    }

    async sendMessage(message, config) {
        try {
            const model = this.privateGetModel(config);
            const generationConfig = toGeminiGenerationConfig(config);
            const contents = toGeminiContents(message);

            const result = await model.generateContent({
                contents,
                generationConfig
            });

            return result.response.text();
        } catch (error) {
            console.error("Erro em GeminiProvider.sendMessage:", error);
            console.error(error.message);
            console.error(error.stack);
            throw error;
        }
    };

    async *streamMessage(message, config) {
        try {
            const model = this.privateGetModel(config);
            const generationConfig = toGeminiGenerationConfig(config);
            const contents = toGeminiContents(message);

            console.log('Configuração recebida no GeminiProvider:', config);

            const result = await model.generateContentStream({
                contents,
                generationConfig
            });

            for await (const chunk of result.stream) {
                yield chunk.text();
            }
        } catch (error) {
            console.error("Erro em GeminiProvider.streamMessage:", error);
            console.error(error.message);
            console.error(error.stack);
            throw error;
        }
    }

    async listModels() {
        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models?key=${this.apiKey}`
            );
            return await response.json();
        } catch (error) {
            console.error("Erro ao listar modelos:", error);
            throw error;
        }
    };
}