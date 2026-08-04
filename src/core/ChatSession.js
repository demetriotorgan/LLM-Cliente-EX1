export class ChatSession {
    constructor(provider) {
        console.log('Nova sessão criada');
        this.provider = provider;
    }

    // async sendMessage(message){        
    //     return await this.provider.sendMessage(message);
    // }

    async *streamMessage(message) {

        yield* this.provider.streamMessage(message);

    }
}