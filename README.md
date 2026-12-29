# Cliente Universal para LLMs

Projeto de estudo do início da pós-graduação em Engenharia de IA: um cliente
de chat capaz de conversar com diferentes LLMs por trás de uma mesma
interface, trocando apenas o provider.

## Estado: baseline JavaScript congelada

Esta é a versão original, em JavaScript puro com Vite, congelada em
2026-12-28 na tag `v0.1.0-js-baseline`, sobre o commit `9c10226`
(`historicoProvider`) mais este README. O código não foi alterado no
congelamento: ele foi apenas diagnosticado, sincronizado com este
repositório independente e provado rodando.

O próximo passo do projeto é a reescrita e ampliação em TypeScript, em
branch própria, sem tocar nesta baseline.

## Como rodar

Requer Node.js e uma chave de API do Gemini.

```bash
npm ci
```

Crie um arquivo `.env` na raiz do projeto, com a variável exatamente
assim, sem espaços ao redor do `=`:

```env
VITE_GEMINI_API_KEY=sua_chave_aqui
```

Depois:

```bash
npm run dev
```

Abra o endereço que o Vite imprimir (por padrão `http://localhost:5173`).
Se corrigir o `.env`, reinicie o Vite: variáveis de ambiente só são lidas
na subida do servidor.

## Arquitetura

- `src/providers/LLMProvider.js` — contrato base dos providers.
- `src/providers/GeminiProvider.js` — primeiro provider real, via SDK
  `@google/generative-ai`, modelo padrão `gemini-3-flash-preview`, com
  resposta em streaming e listagem de modelos.
- `src/providers/MockProvider.js` — provider simulado para estudo.
- `src/providers/adapters/` — conversão do histórico, da configuração de
  geração e do system prompt para o formato do Gemini.
- `src/core/` — `ChatSession`, `ChatHistory` e `Message`: a sessão guarda
  o histórico e delega a geração ao provider.
- `src/config/` — `ChatConfig` (temperatura, topK, topP, maxTokens e
  system prompt) e a leitura da chave via `import.meta.env`.
- `src/ui/` e `src/utils/` — painel de parâmetros e ligação com o DOM.

## O que está provado nesta baseline

- A aplicação sobe com Vite e o painel de parâmetros responde.
- `listModels` retorna os modelos disponíveis da conta.
- O envio em streaming responde e o histórico registra usuário e
  assistente.
- Nova sessão reinicia histórico e configuração.

## Limites conhecidos

- O SDK `@google/generative-ai` é o legado; o atual é `@google/genai`.
  A migração entra na reescrita em TypeScript.
- O modelo padrão é um modelo *preview*, sujeito a aposentadoria.
- A chave fica exposta no navegador por causa do prefixo `VITE_`: aceitável
  para estudo local, nunca para produção.
- O contrato entre providers é só convenção e já diverge: o
  `LLMProvider` declara `sendMessage(message, config)`, o Gemini recebe
  `(history, config)` e o Mock espera uma string. A reescrita em TypeScript
  deve transformar essa divergência em erro de compilação.
- O `listModels` é aguardado no topo do `app.js`, antes de ligar os
  botões; se ele rejeitar, a interface não responde.
