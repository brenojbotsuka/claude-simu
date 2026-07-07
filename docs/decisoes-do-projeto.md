# Decisões do projeto — Gerador de Simulados (Certificação Anthropic)

> Documento de consolidação. Reúne as decisões tomadas até aqui. Itens marcados com **⏳ em aberto** ainda precisam ser confirmados.
> Última atualização: 2026-07-06

---

## 1. Problema

Aplicação para **gerar e realizar simulados** da Certificação Anthropic, permitindo ao usuário praticar no formato oficial da prova.

Formato da prova:
- 60 questões no total
- 4 temas escolhidos entre 6 possíveis
- 15 questões por tema selecionado
- 2 horas de duração

Frontend é construído agora; o backend será implementado depois, em Python.

---

## 2. Requisitos funcionais

- Selecionar **exatamente 4 dos 6 temas** disponíveis.
- Gerar um simulado amostrando **15 questões aleatórias por tema** selecionado (60 no total) e embaralhando o conjunto final.
- Cronômetro de **2 horas** com **encerramento automático** ao expirar.
- Realizar a prova: navegar entre questões e registrar respostas.
- Calcular o resultado: pontuação total, detalhamento por tema e status.
- **Critério de aprovação:** **≥ 46 acertos → Aprovado**; **≤ 45 acertos → Reprovado** (nota de corte: 46/60 ≈ 76,7%).
- Consultar o **histórico** de simulados anteriores.
- Banco de questões organizado por tema (6 temas).

---

## 3. Requisitos não-funcionais

- **Acessibilidade (WCAG) desde o início.** Com a escolha do RetroUI, passa a ser responsabilidade *ativa* do time (ver seção 6 e ADR-0003): texto escuro sobre cores vibrantes, contraste mínimo AA 4.5:1, foco visível distinto da borda de repouso, `prefers-reduced-motion` respeitado, comportamento interativo mantido nos primitivos shadcn/Radix.
- **Responsividade desde o início** (mobile → desktop).
- **Documentação automática:** TSDoc nas funções de domínio e componentes públicos; TypeDoc para gerar o site de documentação; Storybook para os componentes; `@storybook/addon-a11y` para checagem contínua de a11y.
- **Testabilidade:** núcleo de domínio puro e independente de framework.
- **Desacoplamento domínio ↔ UI** como princípio (provou seu valor ao permitir a troca de design system a custo quase zero).
- **Independência do backend:** acesso a dados atrás de uma interface de repositório (contrato-first), permitindo trocar dados locais pela API Python sem tocar a UI.

---

## 4. Stack

| Categoria | Decisão final |
|---|---|
| Base | React + TypeScript + Vite |
| Estilo / UI | **Tailwind CSS + shadcn/ui + RetroUI** |
| Estado | **Zustand** |
| Requisições | TanStack Query |
| Formulários / validação | React Hook Form + Zod |
| Roteamento | React Router |
| Testes | Vitest + Testing Library + Playwright |
| Lint / formatação | ESLint + Prettier |
| Documentação de componentes | Storybook (+ addon-a11y) |
| Documentação de código | TSDoc + TypeDoc |
| Assistente de código | Claude Code |
| Planejamento | Markdown (specs + ADRs) |
| Backend (futuro) | Python |

---

## 5. Casos de uso

Derivados dos requisitos funcionais:

- **UC1 — Configurar simulado:** escolher 4 dos 6 temas (regra dos 4 aplicada na UI).
- **UC2 — Realizar simulado:** iniciar, navegar entre as 60 questões, responder, acompanhar o cronômetro de 2h.
- **UC3 — Encerrar:** submeter manualmente ou por encerramento automático ao expirar o tempo.
- **UC4 — Ver resultado:** pontuação total, detalhamento por tema, status aprovado/reprovado.
- **UC5 — Consultar histórico:** listar simulados anteriores com data, temas, pontuação e tempo.
- **UC6 — Gerenciar banco de questões:** *(futuro / administrativo)*.

---

## 6. Estilo

Direção visual: **RetroUI — neubrutalism quente.** Tokens propostos no mockup aprovado:

- **Paleta:** fundo creme `#fdf3e3`, laranja `#ff5c2b`, amarelo `#ffcc33`, texto e bordas `#1a1a1a`, superfície branca `#ffffff`.
- **Tipografia:** Space Grotesk (display e corpo) + Space Mono (navegação, metadados, dados) — o mono dá o ar de máquina de escrever.
- **Formas:** bordas pretas grossas (2px), sombras duras deslocadas (`4px 4px 0`), cantos arredondados (8–12px), botões que "afundam" ao clicar.
- **Contraste:** sempre texto escuro sobre laranja/amarelo (branco sobre laranja reprova em AA).

---

## 7. Fluxo de desenvolvimento

- **Spec-Driven Development.**
- **Estrutura de specs por feature:** `docs/specs/{feature}/{requirements, design, tasks}.md`. Em features complexas (ex.: sessão de prova), `design.md` vira a pasta `design/`.
- **Ordem de trabalho:**
  1. Documentos de planejamento (REQUIREMENTS, ARCHITECTURE, ADRs).
  2. Scaffold: Vite + React + TS + Tailwind + shadcn/ui + RetroUI + ESLint/Prettier + Vitest.
  3. Núcleo de domínio puro (`generateExam`, `scoreExam`) com testes — sem UI.
  4. Interface `QuestionBankRepository` com dados mockados.
  5. Features com componentes, uma tela por vez, documentadas em Storybook.
  6. Testes E2E do fluxo completo com Playwright.
  7. Trocar a implementação do repositório pela API Python quando ela existir.
- **Geração do simulado client-side por ora** (ADR-0002), migrando para o Python depois.

---

## 8. Artefatos de apoio ao Claude Code

Documentos de planejamento (nível projeto):
- `REQUIREMENTS.md`, `ARCHITECTURE.md`, e os ADRs.

Cada spec de feature deve conter:
- **Wireframe** low-fidelity em ASCII (layout).
- **Mapa de componentes** (elemento da tela → componente RetroUI + variante/props).
- **Inventário de estados** (default, loading, vazio, erro, validação, desabilitado).
- **Critérios de aceite** em Given/When/Then (base para os testes).
- **Anotações de acessibilidade** (ordem de foco, teclado, `aria-live`, landmarks).
- **Comportamento responsivo** (o que muda em cada breakpoint).

Opcionais / de reforço:
- Copy deck (textos reais).
- Diagramas Mermaid (fluxo entre telas; diagrama de estado da sessão: `in_progress → submitted → expired`).
- Mockups Figma — como exploração, **nunca** como fonte da verdade.
- Mockup HTML comparativo Carbon × RetroUI (já produzido).

---

## 9. Outros (decisões transversais)

- **Modelagem de domínio:** tipos `Theme`, `Question`, `Option`, `ExamConfig`, `ExamSession` (status `in_progress | submitted | expired`) e `ExamResult`. Schemas Zod servem como contrato compartilhado entre front e futuro back.
- **Fonte das questões e dos temas:** um arquivo **JSON** com uma lista de questões. Cada questão contém `dominio` (tema), `questao`, `alternativas`, `resposta_correta` e `justificativa`. A **taxonomia dos 6 temas é derivada** dos valores distintos de `dominio` — o JSON é a fonte da verdade (não há blueprint externo separado a conciliar).
- **Contrato do JSON (validado por Zod no carregamento).** Invariantes obrigatórias:
  - `resposta_correta` é o **índice base 0** da alternativa correta; deve satisfazer `0 ≤ resposta_correta < alternativas.length`.
  - Cada `dominio` presente deve ter **≥ 1 questão** para ser selecionável (`MIN_QUESTIONS_PER_THEME = 1`, feature `padding-domain`, 2026-07-07) — só bloqueia com 0 questões próprias.
  - Ao normalizar para o domínio, converter o índice em `correctOptionId` (marcar a opção correta por id), para que embaralhar as alternativas na exibição não quebre a correção.
- **Padding de domínio (feature `padding-domain`, 2026-07-07):** um tema selecionado com menos de `QUESTIONS_PER_THEME` (15) questões próprias tem a seção completada por questões emprestadas de outro tema selecionado, sorteado aleatoriamente (com re-sorteio se o doador não tiver questões suficientes). A questão emprestada carrega `theme` = tema de exibição (onde aparece na prova, usado por `scoreExam`/agrupamento) e `sourceTheme` = tema de origem real no banco — campo presente só em cópias dentro de uma `ExamSession`, nunca no banco de questões. Se nenhum doador entre os temas selecionados tiver questões suficientes, `generateExam` lança erro (caso patológico, não esperado com o banco real). Na tela inicial, um tema com 0 questões continua bloqueado; um tema com 1–14 questões próprias fica selecionável normalmente, com uma nota de complemento (ex. "+ 7 de outro tema").
- **Repositório de questões:** interface `QuestionBankRepository` — hoje carrega e valida o JSON local, amanhã consome a API Python, sem alterar a UI.
- **Cronômetro:** armazenar o **timestamp de expiração** (deadline absoluto), não o tempo restante; recalcular o restante a cada render; encerrar automaticamente ao expirar. Sobrevive a reload.
- **Cronômetro + leitor de tela:** anunciar apenas em limiares (30/10/5/1 min restantes), escalando de `polite` para `assertive` no fim — nunca `aria-live` a cada segundo.

---

### Itens fechados nesta revisão (2026-07-06)
1. ✅ **Critério de aprovação:** ≥ 46 acertos = Aprovado; ≤ 45 = Reprovado.
2. ✅ **Gerenciamento de estado:** Zustand.
3. ✅ **Fonte de dados / temas:** JSON de questões (`dominio`, `questao`, `alternativas`, `resposta_correta` [índice base 0], `justificativa`); os 6 temas derivam do campo `dominio`.

### Itens fechados nesta revisão (2026-07-07) — feature `padding-domain`
1. ✅ **Piso mínimo de seleção:** só bloqueia tema com 0 questões próprias; `MIN_QUESTIONS_PER_THEME` passa de 15 para 1.
2. ✅ **Padding em cascata:** tema com poucas questões próprias sorteia doador entre os demais selecionados; re-sorteia se o doador não tiver questões suficientes.
3. ✅ **Atribuição no resultado:** questão emprestada conta para o tema de exibição (`theme`); origem real fica em `sourceTheme`, sem alterar `scoreExam`/`groupQuestionsByTheme`.
4. ✅ **Doador repetido:** permitido — cada tema pequeno sorteia doador independentemente.
5. ✅ **Contagem na tela inicial:** mantém a contagem real e adiciona nota de complemento (ex. "+ 7 de outro tema") quando `questionCount < QUESTIONS_PER_THEME`.

_Nenhum item em aberto no momento._
