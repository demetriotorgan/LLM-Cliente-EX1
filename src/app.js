import { CONFIG } from "./config/config.js";
import { ChatSession } from "./core/ChatSession.js";
import { GeminiProvider } from "./providers/GeminiProvider.js";
import { MockProvider } from "./providers/MockProvider.js";
import { ChatUI } from "./ui/ChatUI.js";
import { setGenerating, updateUI } from "./utils/updateUI.js";
import { painelContainer,button, buttonNewSection, input, response } from "./ui/DomHelpers.js";
import { createParameterPanel } from "./utils/createParameterPanel.js";

let isGenerating = false;

// const provider = new MockProvider();
const provider = new GeminiProvider(CONFIG.GEMINI_API_KEY);
const listModels = await provider.listModels();
console.log(listModels);

let session = new ChatSession(provider);
console.log("Sessão inicial:", session);
console.log(
    "Histórico inicial:",
    session.getHistory().getMessages()
);
createParameterPanel(session);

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
        console.log(
        "Histórico:",
        session.getHistory().getMessages()
    );
        isGenerating = false;
        ui.update(isGenerating);
        ui.setGenerating(false);
    }
});

buttonNewSection.addEventListener('click', () => {    
    session = new ChatSession(provider);
    createParameterPanel(session);
})