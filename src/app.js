import { CONFIG } from "./config/config.js";
import { ChatSession } from "./core/ChatSession.js";
import { GeminiProvider } from "./providers/GeminiProvider.js";
import { MockProvider } from "./providers/MockProvider.js";
import { ChatUI } from "./ui/ChatUI.js";
import { setGenerating, updateUI } from "./utils/updateUI.js";


let isGenerating = false;

// const provider = new MockProvider();
const provider = new GeminiProvider(CONFIG.GEMINI_API_KEY);
// provider.listModels();

const session = new ChatSession(provider);
session.getConfig().temperature = 0.3;
session.getConfig().topK = 10;

const button = document.querySelector('#sendButton');
const input = document.querySelector('#prompt');
const response = document.querySelector('#response');

button.addEventListener('click', async () => {
    const ui = new ChatUI(button, response);
    const message = input.value.trim();
    // const answer = await session.sendMessage(message);
    // response.textContent = answer;

    if (!message || isGenerating) {
        return
    }
    isGenerating = true;
    ui.update(isGenerating)
    ui.setGenerating(true);

    response.textContent = "Pensando...";
    try {
        let firstChunk = true;
        for await (const chunk of session.streamMessage(message)) {
            if (firstChunk) {
                response.textContent = "";
                firstChunk = false;
            }
            response.textContent += chunk;
        }
    } catch (error) {
        response.textContent = "Erro ao gerar resposta.";
        console.error(error);
    } finally {
        isGenerating = false;
        ui.update(isGenerating);
        ui.setGenerating(false);
    }
})