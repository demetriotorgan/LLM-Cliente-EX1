import { ChatConfig } from "../config/ChatConfig.js";
import { ChatHistory } from "./ChatHistory.js";
import { Message } from "./Message.js";

export class ChatSession {
    constructor(provider) {
        console.log('Nova sessão criada');
        this.provider = provider;
        this.config = new ChatConfig();
        this.history = new ChatHistory();
    }

    getConfig(){
        return this.config;
    }

    getHistory(){
        return this.history;
    }

    // async sendMessage(message){        
    //     return await this.provider.sendMessage(message);
    // }

    async sendMessage(message) {
        const userMessage = new Message(
            "user",
            message
        );

        this.history.addMessage(userMessage);

        const response = await this.provider.sendMessage(this.history, this.config);

        const assistantMessage = new Message("assistant", response);
        this.history.addMessage(assistantMessage);
        return response;
    }

    async *streamMessage(message) {
        const userMessage = new Message(
            "user",
            message
        );
        this.history.addMessage(userMessage);
        
        let response = "";

        for await(
            const chunck of this.provider.streamMessage(this.history, this.config)
        ){
            response += chunck;
            yield chunck
        }

        const assistantMessage = new Message(
            "assistant",
            response
        );
        this.history.addMessage(assistantMessage);

    }
}