# Diário de desenvolvimento — Cliente Universal para LLMs

Este diário registra cada incremento do projeto: o que foi feito, por quê,
como foi provado e qual é o próximo passo. Um registro por marco, em ordem
cronológica.

---

## Marco Zero — 2026-12-28: diagnóstico, baseline congelada e abertura da reescrita

### De onde o projeto veio

Projeto do início da pós-graduação em Engenharia de IA: um cliente de chat
capaz de conversar com diferentes LLMs por trás de uma mesma interface,
trocando apenas o provider. A primeira implementação, em JavaScript puro com
Vite, usa o Gemini como provider real (SDK legado `@google/generative-ai`
0.24.1, modelo padrão `gemini-3-flash-preview`), com `LLMProvider` como
contrato base, `MockProvider` simulado, adapters de histórico, configuração
e system prompt, e o núcleo `ChatSession`/`ChatHistory`/`Message`. O
histórico original tem sete commits, de 2026-07-28 a 2026-08-19, terminando
em `9c10226` (`historicoProvider`).

Em 2026-12-28 o projeto foi retomado com três objetivos, nesta ordem:
**debugar** por que o Gemini tinha parado de responder, **congelar** a
versão JavaScript como baseline e **reescrever e ampliar em TypeScript**.

### A ideia original: a central telefônica

Nas palavras do Demetrio, registradas em 2026-12-28: imagine várias
cidades, cada uma com uma linha telefônica diferente para se comunicar. Em
vez de construir uma rede telefônica única para cada cidade, cria-se uma
central telefônica onde as cidades se conectam, e dela se puxa uma única
linha, pela qual se pode falar com qualquer cidade sem construir uma rede
individual para cada uma.

É essa a ideia original do projeto, um estudo em modo raiz que simula uma
espécie de OpenRouter: começar pelo Gemini, depois implementar o provider
do Groq, e adaptar todos os providers para falar uma mesma língua. O mapa
da metáfora no código: as cidades são os providers; cada linha diferente é
o dialeto de cada API (formato de histórico, parâmetros, streaming, SDK);
a central é este cliente, com o `LLMProvider` como padrão de tomada e os
adapters como tradutores de cada linha; e a única linha puxada é o
`ChatSession` com a interface, que fala uma língua só sem saber qual
cidade está do outro lado.

O embrião ficou refletido no código da baseline: a central existe, uma
cidade está conectada e funcionando (Gemini) e há um ramal de teste
(`MockProvider`). O que falta para virar central de verdade é o trabalho da
reescrita: o padrão de tomada garantido pelo contrato tipado, a segunda
cidade conectada (Groq) provando que a central aguenta mais de uma linha,
e, mais adiante, as funções de operadora — escolher rota, trocar de
cidade se uma linha cair e registrar custo e duração de cada chamada.

### O diagnóstico: o projeto não estava quebrado

A investigação, feita rodando a aplicação localmente e lendo o erro real do
console, encontrou duas causas, nenhuma delas no código:

1. As dependências não estavam restauradas na cópia local
   (`vite: not found` ao rodar `npm run dev`).
2. O nome da variável da chave no `.env` estava errado, então
   `import.meta.env.VITE_GEMINI_API_KEY` chegava `undefined` e a API
   respondia HTTP 400 `API_KEY_INVALID`.

Corrigidos os dois, sem alterar uma linha de código, a aplicação voltou:
`listModels` retornou 50 modelos, o streaming respondeu e o histórico
registrou usuário e assistente. Conclusão registrada: o SDK legado e o
modelo preview ainda funcionavam nesta data; migrar de SDK e de modelo é
evolução planejada da reescrita, não conserto urgente.

### A casa nova: desfazendo o monorepo local

Antes de congelar, percebeu-se que a cópia local ainda apontava para o
monorepo antigo de backup de formatação
(`demetriotorgan/aprofundamentos`), e não para o repositório independente
deste projeto. Decisão: `aprofundamentos` vira apenas pasta contêiner dos
projetos paralelos, e cada projeto ganha repositório próprio, começando por
este. O repositório online `aprofundamentos` (commit único `9ca50ea`,
`monorepo inicial`, de 2026-10-08) é mantido como cofre congelado.

O desfazimento foi reversível: com a árvore limpa e sincronizada em
`9ca50ea`, o `.git` do monorepo virou `.git-monorepo-backup`, a cópia antiga
virou `llm-client-monorepo`, e este repositório foi clonado como o novo
`llm-client`, recebendo o `.env` corrigido. O `diff -r` entre o clone novo
e a cópia antiga (excluindo `.git`, `node_modules` e `.env`) saiu vazio,
provando código idêntico, e a aplicação foi provada também na cópia nova.
As pastas de backup ficam como rede de segurança até a decisão de apagá-las.
Os projetos irmãos (`llm-client-ex02`, `titanic`, `vision-training`) ganham
repositório próprio um por vez, quando chamados.

### Baseline congelada

Com a aplicação provada no clone novo, o README da baseline foi criado
direto na `main` (commit `64fe3e3`, `docs: readme da baseline javascript`,
sobre `9c10226`), documentando como rodar, a arquitetura e os limites
conhecidos. Após o `git pull` local, a tag **`v0.1.0-js-baseline`** foi
publicada apontando para `64fe3e3` e conferida no GitHub. A baseline
JavaScript está oficialmente congelada: a `main` não recebe mais a
reescrita.

Registro de segurança: durante a conferência, um print expôs o valor da
chave do Gemini aberta no editor. A chave foi tratada como queimada,
rotacionada e a nova foi provada funcionando. Lição que fica: `.env` não
aparece em print, e segredo exposto se troca, não se lamenta.

### Limites conhecidos que a reescrita deve atacar

- SDK `@google/generative-ai` legado; o atual é `@google/genai`.
- Modelo padrão *preview*, sujeito a aposentadoria.
- Chave exposta no navegador pelo prefixo `VITE_`: aceitável para estudo
  local, nunca para produção.
- Contrato entre providers só por convenção, e já divergente:
  `LLMProvider` declara `sendMessage(message, config)`, o Gemini recebe
  `(history, config)` e o Mock espera uma string. A reescrita deve
  transformar essa divergência em erro de compilação — esta é a lição
  central do exercício.
- `listModels` aguardado no topo do `app.js`, antes de ligar os botões: se
  rejeitar, a interface não responde.

### Abertura da reescrita

A branch **`feat/typescript-rewrite`** foi aberta a partir de `64fe3e3`,
exatamente a fotografia da tag. O mapa da reescrita, em ondas pequenas e
prováveis:

1. **Fundação TypeScript** — compilador, `tsconfig` com `strict`, script
   `typecheck` e tipagem da variável de ambiente, sem mudar comportamento.
2. **Contrato único de provider** — interface tipada que Gemini e Mock
   obedecem.
3. **Domínio e core** — `Message`, `ChatHistory`, `ChatSession` e
   `ChatConfig` tipados.
4. **Providers e adapters** — migração para `@google/genai` e modelo
   estável, dentro do contrato novo.
5. **UI e robustez** — fim do `listModels` bloqueante e tratamento de erro
   de configuração ausente.
6. **Fechamento** — testes pequenos por onda, diário atualizado, README da
   v2, merge na `main` e nova tag.

### Próximo passo

`git fetch` e checkout local de `feat/typescript-rewrite`, conferindo
árvore limpa e topo em `64fe3e3`. Confirmada a branch, desenhar a Onda 1
ponto a ponto antes de tocar em código.
