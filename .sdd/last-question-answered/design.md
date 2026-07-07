# Design — Botão "Ver resultado" na última questão respondida

> Feature: `last-question-answered`. Ajuste pontual em `QuestionPanel` (feature `realizar-simulado`, tela `/prova/:sessionId`) e no callback fornecido pelo `ExamSessionPage`.
> Fase: PLAN.

---

## 1. Wireframe (ASCII)

Sem mudança de layout — mesmo espaço, mesmo botão, apenas texto/estado diferentes conforme o estado da sessão.

```
┌──────────────────────────────────────────────┐
│  [Enunciado da questão]                       │
│                                                │
│  ( ) Alternativa A                            │
│  ( ) Alternativa B                            │
│  ( ) Alternativa C                            │
│  ( ) Alternativa D                            │
│                                                │
│  [Feedback: correta/incorreta + justificativa]│  <- só se respondida
│                                                │
│                        ┌────────────────────┐ │
│                        │ Próxima não resp. >│ │  <- ainda há pendentes
│                        └────────────────────┘ │
│                              — ou —           │
│                        ┌────────────────────┐ │
│                        │   Ver resultado    │ │  <- nenhuma pendente
│                        └────────────────────┘ │
└──────────────────────────────────────────────┘
```

---

## 2. Mapa de componentes

| Elemento | Componente | Variante/props |
|---|---|---|
| Botão de avanço/finalização | `Button` (shadcn/RetroUI, já usado) | Mesma variante padrão (`variant` default), sempre `disabled={false}` neste novo comportamento — nunca mais renderiza estado desabilitado "Todas as questões respondidas" |
| `QuestionPanel` | componente existente | Ganha prop nova `onViewResult: () => void`; mantém `hasNextUnanswered`, `onAdvance`, demais props inalteradas |
| `ExamSessionPage` | componente existente | Passa `onViewResult={() => void handleFinalize('submitted')}` para `QuestionPanel`, reaproveitando o `handleFinalize` já existente (idempotente via `hasFinalizedRef`, já navega para `/relatorio/:resultId`) |

Sem novo componente — reuso total do que já existe.

---

## 3. Resolução das perguntas em aberto (requirements §7)

1. **Caminho de código:** chamar `handleFinalize('submitted')` **diretamente**, pulando `handleFinalizeClick`/`countUnanswered`. Já sabemos que não há pendências nesse estado (é exatamente a condição `hasNextUnanswered === false`), então a checagem seria redundante. Evita também abrir o `FinalizeExamDialog` por engano.
2. **Destaque visual:** nenhum — mesma variante do botão de avanço normal. Simples troca de texto/handler, sem introduzir uma nova linguagem visual para uma ação que já é o desfecho natural do fluxo.

---

## 4. Inventário de estados do botão (substitui o estado antigo)

| Estado | Texto | Habilitado | Ação no clique |
|---|---|---|---|
| Há questão(ões) não respondida(s) | "Próxima questão não respondida >" | Sim | `onAdvance` (inalterado) |
| Nenhuma questão não respondida (`hasNextUnanswered === false`) | **"Ver resultado"** | Sim (novo — antes era `disabled`) | `onViewResult` → `handleFinalize('submitted')` → navega para `/relatorio/:resultId` |

Não há mais estado "desabilitado" para este botão. Loading/erro do próprio `handleFinalize` (chamada assíncrona ao repositório) já são tratados pelo fluxo existente (mesmo código usado por "Finalizar" no cabeçalho) — nenhum novo estado de loading/erro visível é necessário na spec, pois o comportamento é idêntico ao já implementado.

---

## 5. Acessibilidade

- Botão passa a ficar **sempre habilitado** neste ramo — antes, ao ficar `disabled`, saía da ordem de tabulação efetiva; agora permanece alcançável e operável por teclado (Tab + Enter/Espaço), como qualquer botão habilitado do design system (herdado do `Button` shadcn/RetroUI, sem customização adicional).
- Nenhuma mudança em foco programático: o `useEffect` que move foco para o `<h2>` ao trocar de questão (`headingRef`, `QuestionPanel.tsx`) continua intacto — o clique em "Ver resultado" sai da tela (navegação), não há questão seguinte para focar.
- Contraste: mesma variante visual já validada (AA 4,5:1) — nenhum novo par de cor introduzido.
- `aria-live` do `AnswerFeedback` (para a última resposta) não muda — o feedback da última questão respondida ainda aparece antes do botão virar "Ver resultado" (mesma renderização síncrona já existente).

---

## 6. Comportamento responsivo

Nenhuma mudança — é troca de texto/estado no mesmo botão, no mesmo lugar do layout, em todos os breakpoints (mobile → desktop). Nenhum novo elemento adicionado à árvore.

---

## 7. Toques de domínio

- Nenhuma mudança em `src/domain`. A feature usa exclusivamente o que já existe:
  - `findNextUnansweredQuestionId` (via `hasNextUnanswered`, já calculado em `ExamSessionPage`) — determina quando não há mais pendências.
  - `finalizeSession` / `scoreExam`, já orquestrados pelo store `finalize()` action chamada dentro de `handleFinalize`.
- Nenhum método novo do `QuestionBankRepository` ou `ExamSessionRepository` é necessário — reuso total do fluxo de finalização já usado pelo botão "Finalizar" do cabeçalho.

---

## 8. Resumo da mudança de código (para orientar as tasks)

1. `QuestionPanel.tsx`: adicionar prop `onViewResult: () => void`; no JSX do botão, quando `!hasNextUnanswered`, renderizar `onClick={onViewResult}` (em vez de `onAdvance`), texto "Ver resultado", sem `disabled`.
2. `ExamSessionPage.tsx`: passar `onViewResult={() => void handleFinalize('submitted')}` ao `QuestionPanel`.
3. Atualizar a story `UltimaPendente`/renomear para refletir novo estado habilitado "Ver resultado" (com `onViewResult: fn()` nos args).
4. Testes unitários de `QuestionPanel` (novo ou existente arquivo de teste) cobrindo os critérios de aceite do requirements.md.
5. Teste E2E (Playwright) cobrindo o caminho: responder a última questão pendente → clicar "Ver resultado" → chegar na tela de relatório.
