# Design — Realizar Simulado

> Feature: `realizar-simulado`. Fase: PLAN. Baseado em `.sdd/realizar-simulado/requirements.md`.
> Cobre apenas a tela de execução do simulado (`/prova/:sessionId`): responder questões, painel de progresso, cronômetro. Finalizar/resultado ficam fora (ver requirements.md §2).

---

## 1. Wireframe (ASCII, low-fidelity)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ SIMULADO ANTHROPIC                    Questão 23/60       ⏱ 01:42:18       │
├────────────────────────────────┬───────────────────────────────────────────┤
│ Progresso                      │ Domínio atual: Prompt Engineering          │
│                                 │─────────────────────────────────────────────│
│ ▼ Fundamentos (15)              │                                             │
│  □ □ ✔ □ □                      │           ENUNCIADO DA QUESTÃO              │
│  □ □ □ □ □                      │     (largura ~75% da área de conteúdo)      │
│  □ □ □ □ □                      │                                             │
│                                 │─────────────────────────────────────────────│
│ ▼ Prompt Engineering (15)       │                                             │
│  □ □ □ ✔ □                      │  ( ) Alternativa A                         │
│  □ ►◐ □ □ □                     │  ( ) Alternativa B                         │
│  □ □ □ □ □                      │  ( ) Alternativa C                         │
│                                 │  ( ) Alternativa D                         │
│ ▶ Segurança (15)                │                                             │
│ ▶ APIs (15)                     │─────────────────────────────────────────────│
│                                 │ (Resultado + justificativa, após responder) │
│ Legenda                         │                                             │
│ □ Não lida                      │                     [ Próxima não          │
│ ◐ Visitada                      │                       respondida > ]        │
│ ✔ Correta    ✖ Incorreta        │                                             │
└────────────────────────────────┴───────────────────────────────────────────┘
```

Observação: a referência visual original incluía um botão "[Finalizar]" no cabeçalho. Ele foi **omitido de propósito** — finalizar o simulado está fora do escopo desta feature (requirements.md §2); volta em uma feature futura.

---

## 2. Mapa de componentes

| Elemento da tela | Componente RetroUI/shadcn | Variante/props |
|---|---|---|
| Cabeçalho (título + contador + timer) | `<header>` custom, sem componente de biblioteca | flex, mono para contador/timer |
| Contador "Questão X/60" | `<span>` mono | `text-sm font-mono` |
| Cronômetro | Componente novo `ExamTimer` | recalcula a cada render a partir de `deadline`; região `aria-live` oculta (visually-hidden) para os limiares |
| Painel de progresso (aside) | `<aside>` custom | landmark `aria-label="Progresso do simulado"` |
| Grupo de domínio (expansível) | `<details>/<summary>` nativos, estilizados com skin RetroUI | evita depender de um Accordion shadcn ainda não existente no kit |
| Indicador de questão (□ ◐ ✔ ✖) | Componente novo `QuestionStatusIndicator` | não interativo (`role="img"`/texto visualmente oculto), `aria-current="true"` quando é a questão atual |
| Legenda | Componente novo `QuestionLegend` | lista os 4 estados com símbolo + texto |
| Enunciado da questão | `<h2>` (Space Grotesk) + `<p>` | — |
| Alternativas | shadcn `RadioGroup`/`RadioGroupItem` (**novo primitivo, precisa ser adicionado ao kit** — hoje `src/components/ui/` não tem `radio-group.tsx`) | skin RetroUI: borda 2px, foco visível; trava após resposta registrada (`disabled` nas demais opções) |
| Feedback (correta/incorreta + justificativa) | Componente novo `AnswerFeedback` | `aria-live="polite"`; ícone/cor + texto (nunca só cor) |
| Controle de avançar | shadcn `Button` | `variant="default"`; texto muda para refletir "sem próxima não respondida" e fica `disabled` nesse estado |
| Estado de erro (sessão não encontrada) | Componente novo `ExamSessionNotFoundState` (mirror de `QuestionBankErrorState`) | shadcn `Alert variant="destructive"` + orientação para voltar à tela inicial |

---

## 3. Inventário de estados

**Carregamento da sessão**

| Estado | Descrição |
|---|---|
| loading | Instantâneo na prática (leitura de `localStorage`/`location.state`), mas a tela reserva um estado de carregamento para o hidratar da store. |
| erro (sessão não encontrada) | Nem `location.state.session` nem `ExamSessionRepository.get(sessionId)` retornam algo — `ExamSessionNotFoundState` substitui o conteúdo principal. |
| pronto | Sessão hidratada na store; questão atual e painel de progresso renderizados. |

**Questão atual**

| Estado | Descrição |
|---|---|
| não respondida, não é a atual pela primeira vez | Alternativas habilitadas, nenhum feedback exibido. |
| respondida corretamente | Alternativa escolhida destacada como correta; demais desabilitadas; `AnswerFeedback` mostra "Correta" + justificativa. |
| respondida incorretamente | Alternativa escolhida destacada como incorreta, a correta também é indicada; `AnswerFeedback` mostra "Incorreta" + justificativa. |
| desabilitado (controle de avançar) | Quando não existe nenhuma questão não respondida além da atual — texto muda para refletir isso (ver §7, decisão assumida). |

**Painel de progresso — por questão**

| Estado | Símbolo |
|---|---|
| não lida | □ |
| visitada, não respondida | ◐ |
| respondida corretamente | ✔ |
| respondida incorretamente | ✖ |
| questão atual (sobreposto a qualquer um dos 4 acima) | destaque visual (borda/realce) + `aria-current="true"` — não é um 5º símbolo na legenda, é um "você está aqui" |

---

## 4. Acessibilidade

- **Landmarks:** `<aside aria-label="Progresso do simulado">` para o painel lateral; a questão atual **não** ganha um `<main>` próprio — `AppShell` (`src/app/AppShell.tsx`) já envolve toda página roteada em um único `<main>`, e aninhar outro geraria dois landmarks `main` na mesma árvore (inválido). Cabeçalho fora de landmark de conteúdo (mono, não navegável por leitor de tela como região).
- **Ordem de foco:** ao trocar de questão (avançar), o foco move para o `<h2>` do enunciado (anuncia "nova questão carregada"), depois segue a ordem visual: alternativas → feedback (se houver) → controle de avançar.
- **Grupo de alternativas:** `RadioGroup` nativo do Radix (via shadcn) já dá semântica de `role="radiogroup"` + navegação por setas; selecionar uma alternativa via clique, Enter ou Espaço **registra a resposta imediatamente** — não há um "confirmar" separado, o que é consistente com o requisito de resposta imediata.
- **Indicadores do painel de progresso:** não interativos (não fazem parte da ordem de Tab); cada um tem texto alternativo (`aria-label`, ex. "Fundamentos, questão 3, respondida corretamente") já que símbolo + cor sozinhos não bastam para leitores de tela.
- **Grupos de domínio:** `<details>/<summary>` nativos — expandir/colapsar já vem com semântica e suporte a teclado de fábrica, sem precisar de ARIA extra.
- **Cronômetro:** conta regressiva visual atualizada a cada render; uma região `aria-live` **visualmente oculta** e separada só muda de conteúdo nos limiares 30/10/5/1 min restantes, começando `aria-live="polite"` e escalando para `aria-live="assertive"` no limiar de 1 min — nunca atualiza a cada segundo (CLAUDE.md).
- **Feedback de resposta:** região `aria-live="polite"` própria (distinta da do cronômetro) anuncia "Correta"/"Incorreta" + justificativa assim que a resposta é registrada.
- **Contraste (AA 4,5:1):** indicador "correta" (verde) e "incorreta" (vermelho) sempre com texto escuro, nunca só a cor sinalizando o estado (usar também os símbolos ✔/✖); cronômetro em texto escuro mesmo se o fundo for laranja/amarelo em algum estado de destaque (ex. últimos minutos).
- **Foco visível:** anel de foco 2px com offset, distinto da borda de repouso das alternativas e do controle de avançar — mesmo padrão já usado em `tela-inicial`.
- **`prefers-reduced-motion`:** transição entre questões e destaque de feedback correto/incorreto caem para mudança instantânea (sem slide/fade).

---

## 5. Comportamento responsivo

| Breakpoint | Mudanças |
|---|---|
| Mobile (`<640px`) | Painel de progresso vira um painel colapsável (fechado por padrão, acionado por um botão "Progresso ▾" acima do cabeçalho da questão) para não competir por espaço com a questão atual; cabeçalho compacta contador e timer em duas linhas se necessário. |
| Tablet (`640–1024px`) | Painel de progresso empilha acima da questão atual (não fixo lateralmente) ou vira off-canvas semelhante ao padrão já usado pelo `SidebarNav` do `AppShell`. |
| Desktop (`>1024px`) | Layout de duas colunas como no wireframe: painel de progresso fixo à esquerda (~280px), questão atual ocupando o restante, largura do enunciado limitada a ~75% da área de conteúdo. |

---

## 6. Toques de domínio

**Tipos (`src/domain/types.ts`) — extensão de `ExamSession`:**
- Novos campos: `currentQuestionId: string` (qual questão está em exibição) e `visitedQuestionIds: string[]` (quais já foram vistas, mesmo sem resposta) — necessários para o painel de progresso e para restaurar "exatamente de onde parou" após reload (requisito funcional 11). `generateExam` passa a inicializar `currentQuestionId` com o id da primeira questão embaralhada e `visitedQuestionIds: []`.

**Novas funções puras (`src/domain/examSession.ts`, novo arquivo):**
- `visitQuestion(session, questionId): ExamSession` — marca uma questão como visitada e atualiza `currentQuestionId`; idempotente.
- `answerQuestion(session, questionId, optionId): ExamSession` — registra a resposta; no-op se a questão já tinha resposta (resposta é imutável, requisito funcional 7).
- `isAnswerCorrect(question: Question, optionId: string): boolean` — compara com `correctOptionId`.
- `getQuestionStatus(session, questionId): 'unread' | 'visited' | 'correct' | 'incorrect'` — deriva o estado exibido no painel.
- `findNextUnansweredQuestionId(session, fromQuestionId): string | null` — busca circular a partir da questão atual; `null` se todas respondidas.
- `groupQuestionsByTheme(session): Array<{ theme: ThemeId; questions: Question[] }>` — para renderizar o painel agrupado por domínio.

**Novo arquivo `src/domain/timer.ts`:**
- `getRemainingMs(deadline: string, now?: Date): number` — recalculo a partir do timestamp absoluto (nunca guardar "tempo restante").
- `getTimeAnnouncementThreshold(remainingMs: number): 30 | 10 | 5 | 1 | null` — decide se/quando disparar o anúncio de leitor de tela.

**Repositório novo — `ExamSessionRepository`:**
- Interface (`src/repositories/ExamSessionRepository.ts`): `get(sessionId): Promise<ExamSession | null>`, `save(session): Promise<void>`.
- Implementação `LocalExamSessionRepository` (localStorage), mesmo padrão de `LocalExamHistoryRepository`: chave `claude-simu:exam-session:${sessionId}`.
- `createExamSessionRepository()` em `src/repositories/instances.ts`, ao lado de `createQuestionBankRepository`/`createExamHistoryRepository`.
- `HomePage.handleStart()` passa a persistir a sessão recém-gerada (via este repositório) antes/durante a navegação para `/prova/:sessionId` — o `location.state.session` atual vira só um fallback para a primeira renderização, não a fonte de verdade.

**Store (`src/features/exam-session/store/useExamSessionStore.ts`):**
- Zustand, guarda `{ session: ExamSession | null; status: 'loading' | 'error' | 'ready' }`.
- Ações `hydrate(sessionId, incomingSession?)`, `answer(questionId, optionId)`, `advanceToNextUnanswered()` — cada mutação chama as funções puras de domínio e persiste o resultado via `ExamSessionRepository.save` (write-through), mesmo papel que o `useThemeSelectionStore` cumpre na `tela-inicial`, mas aqui com persistência.

---

## 7. Decisões assumidas nesta fase (pendentes de confirmação)

- **Pergunta 1 (clique direto numa questão do painel):** mantido fora de escopo — indicadores do painel são apenas visuais/não interativos nesta iteração, conforme já registrado em requirements.md §2.
- **Pergunta 2 (cronômetro chega a zero):** o cronômetro simplesmente para em `00:00:00`; nenhuma ação automática ocorre (sem "Finalizar", sem redirecionamento) até a feature de finalização existir.
- **Pergunta 3 (controle de avançar quando tudo respondido):** fica desabilitado e o texto muda para algo como "Todas as questões respondidas" — sem impedir revisão livre das questões já respondidas por outros meios (não há outro meio de navegação nesta feature, ver Pergunta 1).
- **Pergunta 4 (expiração de sessões persistidas):** não implementada nesta feature — sessões ficam indefinidamente em `localStorage` até uma feature futura de limpeza/expiração.
- **Novo campo em `ExamSession`:** `currentQuestionId` e `visitedQuestionIds` são adições ao tipo compartilhado do domínio — como não há hoje um schema Zod para `ExamSession` (só para o JSON bruto de questões), o impacto é só de tipos TS; ainda assim, marco aqui para ratificação já que `ExamSession` é um contrato pensado para sobreviver à troca futura pela API Python.
