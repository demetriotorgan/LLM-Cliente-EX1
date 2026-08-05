export class LLMProvider{
    async sendMessage(message, config){
        throw new Error(
            'Metodo sendMessage deve ser implementado'
        );
    }

    async *streamMessage(message, config){
        console.log(config);
        throw new Error('Not implemented');
    }
};