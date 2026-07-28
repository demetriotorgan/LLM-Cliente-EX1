export class LLMProvider{
    async sendMessage(message){
        throw new Error(
            'Metodo sendMessage deve ser implementado'
        );
    }

    async *streamMessage(message){
        throw new Error('Not implemented');
    }
};