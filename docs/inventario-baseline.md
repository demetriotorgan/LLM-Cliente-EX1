# Inventário da baseline — Cliente Universal para LLMs

Inventário do estado congelado do projeto, levantado em 2026-12-28 a partir
da tag `v0.1.0-js-baseline`. Este documento descreve o que existe na
baseline, como as peças se ligam, o que está provado e o que ainda não
existe. Ele é a referência de partida da reescrita em TypeScript na branch
`feat/typescript-rewrite`: cada onda da reescrita deve poder ser conferida
contra este inventário.

## Identificação da baseline

- **Repositório:** `demetriotorgan/LLM-Cliente-EX1`
- **Tag:** `v0.1.0-js-baseline`, apontando para o commit `64fe3e3`
  (`docs: readme da baseline javascript`, criado em 2026-12-28 no fuso
  America/Sao_Paulo).
- **Código congelado:** commit `9c10226` (`historicoProvider`,
  2026-08-19). Entre ele e a tag entrou apenas o `README.md`; nenhum código
  foi alterado no congelamento.
- **Histórico original:** sete commits, de 2026-07-28 a 2026-08-19 —
  `c5dbb34` (`commit01`), `6f7912d` (`versao01`), `7209bc1`
  (`chatConfig`), `ba883b5` (`systemInstruction`), `394eb0f`
  (`novaSessao`), `27bbe29` (`historicoSession`) e `9c10226`
  (`historicoProvider`).
- **Natureza:** aplicação 100% frontend, de estudo, sem backend, sem
  persistência e sem testes automatizados.

## Stack e dependências

- **Linguagem:** JavaScript puro, módulos ES (`"type": "module"` no
  `package.json`).
- **Build/dev server:** Vite `^8.1.5` (devDependency). Script único de
  execução: `npm run dev`. Não há script de build nem de preview
  declarados.
- **Dependência de runtime:** apenas `@google/generative-ai` `^0.24.1`, o
  SDK legado do Gemini. O SDK atual é `@google/genai`; a migração está
  planejada para a reescrita.
- **Modelo padrão:** `gemini-3-flash-preview` (modelo *preview*, sujeito a
  aposentadoria), definido como parâmetro padrão do `GeminiProvider` e
  substituível por `config.model`, embora nenhuma tela exponha essa troca.
- **Configuração de ambiente:** variável `VITE_GEMINI_API_KEY` lida de
  `import.meta.env`. Por ter prefixo `VITE_`, a chave é embutida no bundle
  e fica exposta no navegador: aceitável para estudo local, nunca para
  produção.
- **Testes:** nenhum. O script `test` é o placeholder padrão do npm
  (`echo "Error: no test specified" && exit 1`).
- **Metadados do pacote:** nome `llm-client`, versão `1.0.0`, licença ISC,
  descrição e autor vazios, campo `main` apontando para `index.js`
  inexistente (resíduo do `npm init`, sem efeito no Vite).

## Árvore de arquivos da baseline

25 arquivos versionados: 6 na raiz e 19 em `src/` (todos `.js`, dois deles
vazios).

```text
.
├── .gitignore
├── README.md
├── index.html
├── package.json
├── package-lock.json
├── style.css
└── src/
    ├── app.js
    ├── config/
    │   ├── ChatConfig.js
    │   └── config.js
    ├── core/
    │   ├── ChatHistory.js
    │   ├── ChatSession.js
    │   ├── Message.js
    │   └── StreamResponse.js        (vazio)
    ├── providers/
    │   ├── GeminiProvider.js
    │   ├── LLMProvider.js
    │   ├── MockProvider.js
    │   └── adapters/
    │       ├── generateConfig.js
    │       ├── generateSystemInstruction.js
    │       └── toGeminiContents.js
    ├── ui/
    │   ├── ChatUI.js
    │   ├── DomHelpers.js
    │   ├── MarkdownRenderer.js      (vazio)
    │   └── ParameterPanel.js
    └── utils/
        ├── createParameterPanel.js
        └── updateUI.js
```

O `.gitignore` cobre `.env`, `.env.local`, `.env.*.local` e
`node_modules`. Não há `vite.config`, `tsconfig`, lint, formatador nem
CI na baseline.

## Inventário arquivo a arquivo

### Raiz

- **`index.html`** — página única em português: painel lateral
  `#parameterPanel`, título, textarea `#prompt`, botões `#newSection`
  (Nova Sessão) e `#sendButton` (Enviar), área `#response` e o script de
  módulo `src/app.js`. O `<title>` tem o typo “Cliente Univeral para
  LLMs”, preservado na baseline.
- **`style.css`** — estilos da página, do painel lateral e do estado
  `.generating` da área de resposta.
- **`README.md`** — documento da baseline criado no congelamento: como
  rodar, arquitetura, o que está provado e limites conhecidos.
- **`package.json` / `package-lock.json`** — pacote, scripts e versões
  travadas das dependências.

### Entrada da aplicação

- **`src/app.js`** — ponto de entrada e orquestrador. Instancia o
  `GeminiProvider` com a chave de `CONFIG` (a alternativa `MockProvider`
  existe comentada), aguarda `provider.listModels()` no topo do módulo e
  registra o resultado no console, cria a `ChatSession`, monta o painel de
  parâmetros e liga os eventos: Enviar consome
  `session.streamMessage(message)` em streaming, escrevendo cada chunk na
  área de resposta, com guarda `isGenerating` contra envio duplicado e
  mensagem genérica “Erro ao gerar resposta.” em caso de falha; Nova
  Sessão substitui a sessão e remonta o painel. Logs de depuração da
  sessão e do histórico permanecem no console.

### Configuração (`src/config/`)

- **`config.js`** — exporta `CONFIG` com `GEMINI_API_KEY` lida de
  `import.meta.env.VITE_GEMINI_API_KEY`. Sem validação: se a variável
  estiver ausente ou com nome errado, o valor chega `undefined` e o erro
  só aparece na chamada à API (foi exatamente o defeito diagnosticado no
  Marco Zero).
- **`ChatConfig.js`** — classe com os parâmetros de geração padrão:
  `temperature` 0.7, `topK` 40, `topP` 0.9, `maxTokens` 1024 e
  `systemPrompt` “Você é um assistente útil e prestativo.”. Não declara
  campo de modelo, embora o provider leia `config.model` se existir.

### Núcleo (`src/core/`)

- **`Message.js`** — mensagem com `role` validada contra
  `["system", "user", "assistant"]` e `content` obrigatoriamente string;
  getters `getRole()` e `getContent()`.
- **`ChatHistory.js`** — lista de mensagens que só aceita instâncias de
  `Message` (lança erro caso contrário), com `addMessage`,
  `getMessages` (devolve a referência interna, sem cópia), `clear` e
  `getLastMessage`.
- **`ChatSession.js`** — sessão de conversa: guarda provider, `ChatConfig`
  e `ChatHistory` próprios. `sendMessage` registra a mensagem do usuário,
  chama `provider.sendMessage(history, config)`, registra a resposta como
  `assistant` e a devolve. `streamMessage` faz o mesmo em streaming,
  acumulando os chunks e registrando a resposta completa ao final. Se o
  provider falhar no meio, a mensagem do usuário já está no histórico e
  nenhuma resposta parcial é registrada.
- **`StreamResponse.js`** — arquivo vazio: intenção registrada de uma
  abstração de resposta em streaming que nunca foi implementada.

### Providers (`src/providers/`)

- **`LLMProvider.js`** — contrato base por convenção: `sendMessage(message,
  config)` e `streamMessage(message, config)` lançando erro de “não
  implementado”. Nada obriga as subclasses a seguir essa assinatura, e de
  fato elas divergem dela (ver Limites).
- **`GeminiProvider.js`** — único provider real. Recebe a chave e o modelo
  padrão no construtor, cria o cliente `GoogleGenerativeAI` e implementa:
  `sendMessage(history, config)` via `generateContent`, devolvendo o texto
  da resposta; `streamMessage(history, config)` via
  `generateContentStream`, produzindo os chunks de texto; e
  `listModels()`, que chama o endpoint REST de listagem de modelos com a
  chave na query string e devolve o JSON bruto, sem tratar status HTTP.
  Erros são logados com mensagem e stack e relançados.
- **`MockProvider.js`** — provider simulado: `sendMessage(message)` espera
  1 segundo e devolve uma resposta ecoando a pergunta;
  `streamMessage(message)` produz a resposta palavra a palavra a cada
  250 ms. Espera uma string, não o histórico — divergência conhecida do
  contrato.

### Adapters do Gemini (`src/providers/adapters/`)

- **`toGeminiContents.js`** — converte o `ChatHistory` para o formato
  `contents` do Gemini: cada mensagem vira `{ role, parts: [{ text }] }`,
  com `assistant` traduzido para `model` e os demais papéis mantidos.
- **`generateConfig.js`** — `toGeminiGenerationConfig(config)` traduz
  `temperature`, `topK`, `topP` e `maxTokens` para `temperature`, `topK`,
  `topP` e `maxOutputTokens`.
- **`generateSystemInstruction.js`** — `toGeminiSystemInstruction(config)`
  monta o `systemInstruction` a partir de `config.systemPrompt`.

### Interface (`src/ui/` e `src/utils/`)

- **`DomHelpers.js`** — referências aos elementos do DOM capturadas na
  importação: painel, botões, textarea e área de resposta.
- **`ParameterPanel.js`** — maior arquivo da baseline. Renderiza os
  controles de temperatura (0–1, passo 0.1), top-K (0–100), top-P (0–1),
  max-tokens (0 até o valor atual de `maxTokens`, passo 10) e system
  prompt, escrevendo direto no objeto `ChatConfig` da sessão a cada
  evento. O system prompt só atualiza no evento `change` (ao sair do
  campo), e `updateUI()` só reflete a temperatura de volta no slider.
- **`ChatUI.js`** — estado visual do envio: desabilita o botão e troca o
  rótulo para “Gerando”, e alterna a classe `.generating` na resposta.
- **`MarkdownRenderer.js`** — arquivo vazio: a resposta é exibida como
  texto puro, sem renderização de Markdown.
- **`createParameterPanel.js`** — fábrica que liga o `ParameterPanel` à
  configuração da sessão e ao contêiner do DOM.
- **`updateUI.js`** — funções soltas `updateUI` e `setGenerating` que
  duplicam o comportamento do `ChatUI`; o `app.js` importa as duas e usa
  os métodos da classe, deixando as funções importadas sem uso efetivo.

## Fluxo de uma conversa na baseline

1. A página carrega, `app.js` cria o `GeminiProvider`, aguarda
   `listModels()` e só então liga os botões.
2. A sessão nasce com configuração padrão e histórico vazio; o painel de
   parâmetros reflete e edita essa configuração.
3. Ao enviar, a mensagem do usuário entra no histórico e o histórico
   inteiro, com a configuração, vai ao provider.
4. O provider traduz histórico, parâmetros e system prompt pelos adapters
   e chama o Gemini em streaming.
5. Cada chunk é acrescentado à área de resposta; ao final, a resposta
   completa entra no histórico como `assistant`.
6. Nova Sessão descarta histórico e configuração e começa do zero. Nada é
   persistido: recarregar a página perde a conversa.

## O que está provado na baseline

Provado localmente em 2026-12-28, após restaurar dependências e corrigir o
nome da variável da chave, sem alterar código:

- A aplicação sobe com Vite e o painel de parâmetros responde.
- `listModels` retorna os modelos disponíveis da conta (50 na prova).
- O envio em streaming responde e o histórico registra usuário e
  assistente.
- Nova Sessão reinicia histórico e configuração.
- O clone do repositório independente é idêntico, arquivo a arquivo, à
  cópia antiga do monorepo de backup.

## Limites e divergências conhecidos

- **Contrato divergente:** `LLMProvider` declara
  `sendMessage(message, config)`; o Gemini implementa
  `(history, config)`; o Mock espera uma string e receberia o objeto de
  histórico. A língua comum entre providers é convenção, não garantia.
- **Um só provider real:** a abstração nunca foi provada contra um segundo
  dialeto. O provider do Groq, plano original, não existe na baseline;
  também não há registro de providers, seleção de provider/modelo na tela
  nem roteamento/fallback.
- **`listModels` bloqueante:** aguardado no topo do `app.js`, antes de
  ligar os botões; se rejeitar, a interface não responde. A chave vai na
  query string da URL.
- **Segredo no navegador:** chave embutida no bundle pelo prefixo `VITE_`.
- **SDK e modelo datados:** `@google/generative-ai` legado e modelo
  *preview*.
- **Sem tratamento de configuração ausente:** chave faltando vira erro
  genérico na tela e detalhe só no console.
- **Arquivos vazios:** `StreamResponse.js` e `MarkdownRenderer.js` são
  intenções não implementadas; resposta sem Markdown.
- **Duplicação e resíduos:** `updateUI.js` duplica o `ChatUI`; imports e
  código comentado permanecem no `app.js`; typo no título da página;
  logs de depuração no console; slider de max-tokens com teto igual ao
  valor atual; system prompt atualizando só no `change`; Nova Sessão não
  limpa visualmente resposta e campo de entrada.
- **Sem testes, sem persistência, sem backend:** nenhuma rede de segurança
  automatizada protege o comportamento atual.

## Relação com a reescrita

Este inventário é o “antes” oficial. As ondas planejadas atacam, nesta
ordem: fundação TypeScript sem mudar comportamento; contrato único de
provider, transformando a divergência em erro de compilação; domínio e
core tipados; providers e adapters com migração para `@google/genai` e
modelo estável — e o Groq como segunda cidade da central telefônica;
UI e robustez, incluindo o fim do `listModels` bloqueante; e fechamento
com testes, diário, README da v2, merge e nova tag. O que a reescrita
preservar, corrigir ou descartar deve ser conferido contra este documento
e registrado no diário.
