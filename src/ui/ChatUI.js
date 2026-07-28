export class ChatUI{
    constructor(button, response){
        this.button = button;
        this.response = response;
    }

    update(isGenerating){
        this.button.disabled = isGenerating;
        this.button.textContent = isGenerating ? 'Gerando' : 'Enviar';
    }

    setGenerating(active){
        this.response.classList.toggle("generating", active);
    }
}