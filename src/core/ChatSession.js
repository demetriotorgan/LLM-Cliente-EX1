import { ChatConfig } from "../config/ChatConfig";

export class ChatSession {
    constructor(provider) {
        console.log('Nova sessão criada');
        this.provider = provider;
        this.config = new ChatConfig();
    }

    getConfig(){
        return this.config;
    }

    // async sendMessage(message){        
    //     return await this.provider.sendMessage(message);
    // }

    async sendMessage(message) {
        return await this.provider.sendMessage(message, this.config);
    }

    async *streamMessage(message) {

        yield* this.provider.streamMessage(message, this.config);

    }
}