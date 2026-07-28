import { LLMProvider } from "./LLMProvider.js"

export class MockProvider extends LLMProvider{
    constructor(){
        super();
    }

    async sendMessage(message){
        console.log('MockProvider recebeu', message);
        await this.simulateDelay();
        return `Esta é uma resposta simulada. Você perguntou: ${message} o modelo real será conectado posteriormente`
    }

    async simulateDelay(){
        return new Promise(
            resolve =>{
                setTimeout(resolve,1000);
            }
        )
    }

    async *streamMessage(message) {

    const resposta =
        `Resposta simulada para: ${message}`;

    const palavras =
        resposta.split(" ");

    for (const palavra of palavras) {

        await new Promise(resolve =>
            setTimeout(resolve, 250)
        );

        yield palavra + " ";

    }

}
}