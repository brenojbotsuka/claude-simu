# Design — Ajuste: Realizar Simulado

> Feature: `ajuste-realizar-simu`. Fase: PLAN. Baseado em `.sdd/ajuste-realizar-simu/requirements.md`.
> Três ajustes sobre a tela `/prova/:sessionId` já implementada (`realizar-simulado`): (1) ocultar a navegação global nessa rota, (2) confirmar o feedback verde/vermelho por alternativa (já existe, sem mudança de código), (3) corrigir a ordem interna das questões do simulado para ser determinística por domínio.

---

## 1. Wireframe (ASCII, low-fidelity)

**Fora da rota de prova (sem mudança) — TopBar com hambúrguer + aside de navegação:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ ☰  SIMULADOS (link p/ Início)     [busca...]              🔔  Ana Prado   │
├────────────────┬───────────────────────────────────────────────────────────┤
│ Início         │                                                             │
│ Banco de Q.    │                    (conteúdo da rota)                      │
│ Histórico      │                                                             │
│ Configurações  │                                                             │
└────────────────┴───────────────────────────────────────────────────────────┘
```

**Na rota `/prova/:sessionId` (ajustado) — sem hambúrguer, sem aside de navegação; o espaço liberado vai para o conteúdo, que já tinha seu próprio painel de progresso:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ SIMULADOS (link p/ Início)        [busca...]               🔔  Ana Prado   │
├──────────────────────────────────────────────────────────────────────────┤
│ SIMULADO ANTHROPIC                    Questão 23/60       ⏱ 01:42:18       │
├────────────────────────────────┬───────────────────────────────────────────┤
│ Progresso                      │ Domínio atual: Prompt Engineering          │
│ ▼ Fundamentos (15)              │           ENUNCIADO DA QUESTÃO             │
│  ✔ ✖ ✔ ✔ ✔                      │  (o próximo domínio só começa depois       │
│  ✔ ✔ ✔ ✔ ✔                      │   das 15 questões de Fundamentos)          │
│  ✔ ✔ ✖ ✔ ✔                      │                                             │
│ ▼ Prompt Engineering (15)       │  ( ) Alternativa A                         │
│  ✔ ✔ ✖ ►◐ □                     │  ( ) Alternativa B   ← nenhuma marcada      │
│  □ □ □ □ □                      │  ( ) Alternativa C                         │
│  □ □ □ □ □                      │  ( ) Alternativa D                         │
│ ▶ Segurança (15)                │                                             │
│ ▶ APIs (15)                     │ [ Próxima questão não respondida > ]       │
│ Legenda: □ ◐ ✔ ✖                │                                             │
└────────────────────────────────┴───────────────────────────────────────────┘
```

Observação: o painel "Progresso" não muda de estrutura — o que muda é que ele passa a refletir fielmente a ordem real de navegação (a próxima questão sempre pertence ao domínio atual, até esgotá-lo, só então avança ao próximo domínio da sequência sorteada).

---

## 2. Mapa de componentes

| Elemento da tela | Componente RetroUI/shadcn | Variante/props |
|---|---|---|
| Brand "SIMULADOS" no TopBar | Passa a ser `<Link to="/">` (react-router) em vez de `<span>` | Único ponto de saída universal de qualquer tela, inclusive da prova (resolve pergunta em aberto #1) |
| Botão hambúrguer (mobile) | `Button` existente em `TopBar.tsx` | Novo prop `showNavToggle?: boolean` (default `true`); `AppShell` passa `false` na rota `/prova/:sessionId` |
| `<aside>` de navegação global (desktop) + overlay off-canvas (mobile) | `AppShell.tsx`, já existentes | Não renderizados quando a rota atual é `/prova/:sessionId` (checado via `useLocation()`) |
| Painel de progresso da prova | `ExamProgressSidebar` (já existe) | Sem mudança de props/estrutura — só passa a ocupar o espaço horizontal liberado pela ausência do `<aside>` global |
| Alternativas com feedback verde/vermelho | `AnswerOptionsList` (já existe) | **Sem mudança** — `border-success bg-success/20` (correta) e `border-fail bg-fail/20` (incorreta selecionada) já implementam exatamente o requisito |
| Geração da ordem do simulado | `generateExam` (`src/domain/exam.ts`) | Passa a sortear a ordem dos 4 domínios uma vez e a ordem das alternativas de cada questão uma vez, sem re-embaralhar o array final de questões (ver §6) |

---

## 3. Inventário de estados

**Navegação global (AppShell)**

| Estado | Descrição |
|---|---|
| Rota comum (`/`, `/banco-de-questoes`, etc.) | `<aside>` de navegação visível em desktop; botão hambúrguer visível em mobile — comportamento atual, sem mudança. |
| Rota de prova (`/prova/:sessionId`) | `<aside>` de navegação ausente; botão hambúrguer ausente; único meio de navegação para fora é o brand "SIMULADOS" (link para `/`). |

**Questão atual (sem mudança de comportamento, só confirmado pelo requirements.md)**

| Estado | Descrição |
|---|---|
| Não respondida | Nenhuma alternativa marcada, todas clicáveis. |
| Respondida corretamente | Alternativa correta com `border-success bg-success/20`; demais desabilitadas. |
| Respondida incorretamente | Alternativa escolhida com `border-fail bg-fail/20`; alternativa correta com `border-success bg-success/20` ao mesmo tempo; demais desabilitadas. |

**Ordem do simulado**

| Estado | Descrição |
|---|---|
| Geração (`generateExam`) | Sorteia a ordem dos 4 domínios uma vez; para cada domínio (nessa ordem), amostra 15 questões (ordem de amostragem já é aleatória e passa a ser definitiva); sorteia a ordem das `options` de cada questão uma vez. |
| Durante a prova / após reload | A ordem de domínios, a ordem das questões dentro de cada domínio, e a ordem das alternativas de cada questão não mudam mais — persistidas como parte de `session.questions` (que já sobrevive a reload). |

---

## 4. Acessibilidade

- **Landmarks:** na rota de prova, o único `<nav>`/`<aside>` de navegação da árvore passa a ser inexistente (o global some); o `<aside aria-label="Progresso do simulado">` já existente continua sendo o único landmark lateral. Fora da prova, nada muda.
- **Ordem de foco:** o link "SIMULADOS" no `TopBar` é a primeira parada de Tab em qualquer tela (inclusive na prova), servindo como saída acessível por teclado sem depender do botão hambúrguer/aside ausentes.
- **Foco visível:** o brand vira um `<Link>` focável — precisa do mesmo anel de foco 2px já padrão (herdado do `:focus-visible` global, nenhum CSS extra necessário).
- **Contraste (AA 4,5:1):** inalterado — `border-success`/`bg-success/20` e `border-fail`/`bg-fail/20` já validados pelo addon-a11y na feature anterior.
- **Anúncio de mudança de layout:** não é necessário `aria-live` extra — a navegação global sumir é uma diferença estrutural entre rotas (como já ocorre, por exemplo, com o cronômetro que só existe na prova), não uma mudança dinâmica dentro da mesma tela.

---

## 5. Comportamento responsivo

| Breakpoint | Mudança nesta feature |
|---|---|
| Mobile / Tablet (`<1024px`) | O botão hambúrguer (que abriria o off-canvas de navegação global) some na rota de prova — não há painel para abrir. O comportamento já existente de colapsar/expandir o painel de progresso da prova (`Progresso ▾`) continua igual, sem mudança. |
| Desktop (`>1024px`) | O `<aside>` de navegação global (256px) deixa de ser renderizado na prova, entregando essa largura para o layout de duas colunas already existente (`ExamProgressSidebar` + questão atual). |

---

## 6. Toques de domínio

**`generateExam` (`src/domain/exam.ts`) — única função de domínio alterada:**

Comportamento atual (bug): amostra 15 questões por domínio (`pickRandom`, já embaralha internamente), concatena os 4 grupos de domínio na ordem de `config.themeIds`, e então aplica um **segundo embaralhamento global** (`shuffle(selectedQuestions)`) sobre as 60 questões juntas — isso intercala os domínios de forma imprevisível, fazendo "próxima questão não respondida" parecer pular aleatoriamente entre domínios.

Comportamento novo:
1. Sorteia a **ordem dos 4 domínios** uma vez: `const domainOrder = shuffle(config.themeIds)`.
2. Para cada domínio, nessa ordem, amostra as 15 questões (`pickRandom` já embaralha e corta — essa amostragem em si já é aleatória e passa a ser a ordem definitiva dentro do domínio, sem um segundo sorteio; ver requirements.md Pergunta 2).
3. Para cada questão amostrada, sorteia a ordem das suas `options` uma vez: `{ ...question, options: shuffle(question.options) }` — como `correctOptionId` referencia o `id` da opção (não a posição), a resposta correta continua válida após reordenar.
4. Concatena os 4 grupos **na ordem sorteada dos domínios, sem re-embaralhar o resultado** — `session.questions` fica com as 60 questões agrupadas por domínio, sem intercalação.
5. `currentQuestionId`/`visitedQuestionIds` continuam apontando para a primeira questão do array resultante (mesma lógica já existente).

**Funções de domínio que já funcionam corretamente sem mudança** (o bug estava só na ordem gerada, não na navegação):
- `findNextUnansweredQuestionId` (`src/domain/examSession.ts`) — já anda em ordem de array; ao corrigir a ordem gerada por `generateExam`, o avanço passa a seguir a sequência por domínio automaticamente.
- `groupQuestionsByTheme` — já agrupa por `theme` independente da ordem física do array; a diferença é que agora a ordem dos grupos exibidos no painel finalmente bate com a ordem real de navegação.
- `getQuestionStatus`, `answerQuestion`, `visitQuestion`, `isAnswerCorrect` — inalteradas.

**`QuestionBankRepository`:** nenhum método novo; `getQuestions()` continua sendo a única leitura de dados usada (via `generateExam`, chamado a partir de `HomePage`).

---

## 7. Decisões assumidas nesta fase (pendentes de confirmação)

- **Pergunta 1 (como sair da prova):** o brand "SIMULADOS" no `TopBar` vira um link para `/`, sempre visível (em qualquer rota, não só na prova) — vira a saída universal por teclado/clique, sem precisar de um botão "Sair" específico da tela de prova.
- **Pergunta 2 (ordem das 15 questões dentro de um domínio):** mantida a ordem que já sai da amostragem aleatória (`pickRandom`) — não se adiciona um segundo sorteio só para isso; ela já nasce aleatória e passa a ser estável dali em diante.
- **Pergunta 3 (vale em mobile também):** sim — a navegação global (incluindo o botão hambúrguer que abre o off-canvas) some na rota de prova em todos os breakpoints, não só desktop.
- **Pergunta 4 (reabrir clique direto no painel de progresso):** mantida fora de escopo nesta ajuste — os indicadores continuam não interativos; fica registrada como pergunta em aberto para uma iteração futura.
