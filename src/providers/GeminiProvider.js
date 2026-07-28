import { LLMProvider } from "./LLMProvider.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

export class GeminiProvider extends LLMProvider {
    constructor(apiKey) {
        super();
        this.apiKey = apiKey;
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({
            model: "gemini-flash-latest"
        });
    }

    async sendMessage(message) {
        try {
            const result = await this.model.generateContent(message);
            return result.response.text();
        } catch (error) {
            console.error(error);
            console.error(error.message);
            console.error(error.stack);
            throw error;
        }
    };

    async *streamMessage(message){
        const result =
            await this.model.generateContentStream(message);
            for await (const chunk of result.stream){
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