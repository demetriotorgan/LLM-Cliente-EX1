export function updateUI(button,isGenerating) {

    button.disabled = isGenerating;

    if (isGenerating) {

        button.textContent = "Gerando...";

    } else {

        button.textContent = "Enviar";

    }

};

export function setGenerating(response,active) {

    response.classList.toggle("generating", active);

}