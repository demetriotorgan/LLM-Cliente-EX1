export class ParameterPanel {
    constructor(config, containerElement) {
        this.config = config;
        this.container=containerElement;
        this.render();
        this.bindEvents();
        this.updateUI();
    }

    render(){
        this.container.innerHTML = `
        <h3>Parâmetros de Geração</h3>
            <div class="param-group">
                <label for="temperature">Temperatura: <span id="tempValue">${this.config.temperature}</span></label>    
                <input type="range" id="temperature" name="temperature" min="0" max="1" step="0.1" value="${this.config.temperature}">
                <small>Controla a aleatoriedade da resposta. Valores mais altos resultam em respostas mais criativas.</small>
            </div>

            <div class="param-group">
                <label for="topk">Top-K: <span id="topKValue">${this.config.topK}</span></label>
                <input type="range" id="topk" name="temperature" min="0" max="100" step="1" value="${this.config.topK}">
                <small>Considera apenas os K tokens mais prováveis</small>
            </div>

            <div class="param-group">
                <label for="topP">Top-P: <span id="topPValue">${this.config.topP}</span></label>
                <input type="range" id="topP" name="topP" min="0" max="1" step="0.1" value="${this.config.topP}">
                <small>Considera tokens até somar P% de probabilidade</small>
            </div>

            <div class="param-group">
                <label for="maxTokens">Max-Tokens: <span id="maxTokensValue">${this.config.maxTokens}</span></label>
                <input type="range" id="maxTokens" min="0" max=${this.config.maxTokens} step="10" value="${this.config.maxTokens}">
                <small>   Define o número máximo de tokens que o modelo pode gerar.</small>
            </div>


            <div class="param-group">
                <label for="systemPrompt">System Prompt</label>
                <textarea id="systemPrompt" rows="3">${this.config.systemPrompt}</textarea>
            </div>

        `;
    }

    bindEvents() {
        const tempSlider = this.container.querySelector('#temperature');        
        const topKSlider = this.container.querySelector('#topk');
        const topPSlider = this.container.querySelector('#topP');
        const promptArea = this.container.querySelector('#systemPrompt')
        const maxTokensSlider = this.container.querySelector('#maxTokens')

        //Slider Temperature
        tempSlider.addEventListener('input', (e) => {
            this.config.temperature = parseFloat(e.target.value);
            this.container.querySelector('#tempValue').textContent = e.target.value;
        });        

        //Slider TopK
        topKSlider.addEventListener('input', (e) =>{
            this.config.topK = parseInt(e.target.value);
            this.container.querySelector('#topKValue').textContent = e.target.value;
        });

        //Slider TopP
        topPSlider.addEventListener('input', (e) =>{
            this.config.topP = parseFloat(e.target.value);
            this.container.querySelector('#topPValue').textContent = e.target.value;
        });

        //Slider MaxTokens
        maxTokensSlider.addEventListener('input', (e)=>{
            this.config.maxTokens = parseInt(e.target.value);
            this.container.querySelector('#maxTokensValue').textContent = e.target.value;
        })

        promptArea.addEventListener('change', (e)=>{
            this.config.systemPrompt = e.target.value;
        })


    }

    //Se a config mudar por codigo a UI atualiza
    updateUI() {
        this.container.querySelector('#temperature').value = this.config.temperature;
    }
}