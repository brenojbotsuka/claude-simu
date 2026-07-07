# Tasks — Botão "Ver resultado" na última questão respondida

> Feature: `last-question-answered`. Deriva de `design.md`. Marcar `[x]` conforme concluído.

- [x] 1. `src/features/exam-session/components/QuestionPanel.tsx`: adicionar prop `onViewResult: () => void` à interface `QuestionPanelProps` (com TSDoc curto) e ao destructuring dos props.
- [x] 2. `src/features/exam-session/components/QuestionPanel.tsx`: no botão de avanço, quando `!hasNextUnanswered`, trocar `onClick` para `onViewResult`, texto para `"Ver resultado"` e remover `disabled` (botão sempre habilitado nesse branch). Quando `hasNextUnanswered`, comportamento inalterado.
- [x] 3. `src/features/exam-session/ExamSessionPage.tsx`: passar `onViewResult={() => void handleFinalize('submitted')}` na renderização de `QuestionPanel`, reaproveitando o `handleFinalize` já existente (sem passar por `handleFinalizeClick`/`countUnanswered`/`FinalizeExamDialog`).
- [x] 4. `src/features/exam-session/components/QuestionPanel.stories.tsx`: adicionar `onViewResult: fn()` aos `args` padrão do meta; renomear/ajustar a story `UltimaPendente` (hoje "Última pendente (controle desabilitado)") para refletir o novo estado habilitado "Ver resultado" — `hasNextUnanswered: false`, botão habilitado com o novo texto.
- [x] 5. Criar `src/features/exam-session/components/QuestionPanel.test.tsx` (Vitest + Testing Library) cobrindo os critérios de aceite do requirements.md:
  - com `hasNextUnanswered: true`, botão mostra "Próxima questão não respondida >", habilitado, clique chama `onAdvance` (não chama `onViewResult`).
  - com `hasNextUnanswered: false`, botão mostra "Ver resultado", habilitado (sem atributo `disabled`), clique chama `onViewResult` (não chama `onAdvance`).
- [x] 6. `e2e/exam-session.spec.ts`: adicionar (ou estender) cenário que responde todas as questões pendentes até a última, clica em "Ver resultado" e verifica navegação para `/relatorio/:resultId` com o conteúdo do relatório visível — cobrindo a regressão de expiração do cronômetro apenas se ainda não houver teste equivalente (checar antes de duplicar).
- [x] 7. Rodar `npm run lint`, `npm run test` (unit + a11y stories) e `npm run test:e2e` para validar a mudança de ponta a ponta.
