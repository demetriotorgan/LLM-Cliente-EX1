export class ChatConfig {
    constructor() {
     this.temperature = 0.7;
     this.topK = 40;
     this.topP= 0.9;
     this.maxTokens = 1024;
     this.systemPrompt = "Você é um assistente útil e prestativo.";
    }
}

