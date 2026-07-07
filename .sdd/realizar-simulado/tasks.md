# Tasks — Realizar Simulado

> Derivado de `.sdd/realizar-simulado/design.md`. Ordem: domínio puro + testes → repositório/mocks → componentes + stories → fiação na tela → E2E.

---

## Domínio puro + testes

- [x] 1. Adicionar campos `currentQuestionId: string` e `visitedQuestionIds: string[]` a `ExamSession` em `src/domain/types.ts`; atualizar `generateExam` (`src/domain/exam.ts`) para inicializá-los (`currentQuestionId` = id da primeira questão embaralhada, `visitedQuestionIds: []`); ajustar `exam.test.ts` existente para os novos campos.
- [x] 2. Criar `src/domain/examSession.ts` com `visitQuestion(session, questionId): ExamSession`. Testes: marca questão como visitada e atualiza `currentQuestionId`; idempotente se já visitada.
- [x] 3. Implementar `answerQuestion(session, questionId, optionId): ExamSession` em `src/domain/examSession.ts`. Testes: registra resposta em questão não respondida (e marca como visitada); no-op (sessão inalterada) se a questão já tinha resposta registrada.
- [x] 4. Implementar `isAnswerCorrect(question: Question, optionId: string): boolean` em `src/domain/examSession.ts`. Testes: opção correta, opção incorreta, id de opção inexistente.
- [x] 5. Implementar `getQuestionStatus(session, questionId): 'unread' | 'visited' | 'correct' | 'incorrect'` em `src/domain/examSession.ts`. Testes: cobre as 4 combinações possíveis de `answers`/`visitedQuestionIds`.
- [x] 6. Implementar `findNextUnansweredQuestionId(session, fromQuestionId): string | null` em `src/domain/examSession.ts`. Testes: próxima não respondida em ordem simples; dá a volta ao início (wrap-around); retorna `null` quando todas estão respondidas.
- [x] 7. Implementar `groupQuestionsByTheme(session): Array<{ theme: ThemeId; questions: Question[] }>` em `src/domain/examSession.ts`. Testes: agrupa preservando ordem de primeira aparição do tema; 4 grupos de 15 questões.
- [x] 8. Criar `src/domain/timer.ts` com `getRemainingMs(deadline: string, now?: Date): number` e `getTimeAnnouncementThreshold(remainingMs: number): 30 | 10 | 5 | 1 | null`. Testes: valores acima/abaixo de cada limiar; limiar cruzado exatamente uma vez; tempo já expirado (`remainingMs <= 0`).

## Repositório / mocks

- [x] 9. Definir interface `ExamSessionRepository` (`get(sessionId): Promise<ExamSession | null>`, `save(session): Promise<void>`) em `src/repositories/ExamSessionRepository.ts`.
- [x] 10. Implementar `LocalExamSessionRepository` (`src/repositories/LocalExamSessionRepository.ts`), localStorage, chave `claude-simu:exam-session:${sessionId}`. Testes: `get` retorna `null` se não existe; `save` seguido de `get` faz round-trip da sessão; `save` sobrescreve a versão anterior da mesma sessão.
- [x] 11. Adicionar `createExamSessionRepository()` em `src/repositories/instances.ts`.
- [x] 12. Criar fixture `src/test/fixtures/examSession.mock.ts` com uma `ExamSession` de exemplo (60 questões, 4 temas, algumas respondidas/visitadas) para uso em testes e Storybook.

## Componentes + stories

- [x] 13. Componente `ExamTimer` (`src/features/exam-session/components/ExamTimer.tsx`): recebe `deadline`, recalcula a cada render/intervalo, exibe `HH:MM:SS`, região `aria-live` oculta que só atualiza nos limiares 30/10/5/1 min (escalando para `assertive` no último). Stories: tempo normal, <5min, <1min, expirado (00:00:00).
- [x] 14. Componente `QuestionLegend` (`.../components/QuestionLegend.tsx`): lista os 4 estados (□ Não lida, ◐ Visitada, ✔ Correta, ✖ Incorreta) com símbolo + texto. Story única.
- [x] 15. Componente `QuestionStatusIndicator` (`.../components/QuestionStatusIndicator.tsx`): renderiza o símbolo de um estado, não interativo, `aria-label` descritivo (domínio + número + estado), `aria-current="true"` quando é a questão atual. Story com os 4 estados × atual/não atual.
- [x] 16. Componente `ExamProgressSidebar` (`.../components/ExamProgressSidebar.tsx`): grupos por domínio usando `<details>/<summary>`, cada questão via `QuestionStatusIndicator`, inclui `QuestionLegend`. Stories: parcialmente respondido, tudo respondido, domínio colapsado.
- [x] 17. Adicionar `radio-group.tsx` ao kit shadcn (`src/components/ui/`) — gerar via `npx shadcn add radio-group` e aplicar skin RetroUI (borda 2px, foco visível), consistente com os demais primitivos já no kit.
- [x] 18. Componente `AnswerOptionsList` (`.../components/AnswerOptionsList.tsx`): usa `RadioGroup`/`RadioGroupItem`, bloqueia alteração após resposta registrada, destaca visualmente a opção correta/incorreta após responder. Stories: não respondida, respondida corretamente, respondida incorretamente.
- [x] 19. Componente `AnswerFeedback` (`.../components/AnswerFeedback.tsx`): exibe resultado (correta/incorreta) + justificativa, região `aria-live="polite"`. Stories: correta, incorreta.
- [x] 20. Componente `QuestionPanel` (`.../components/QuestionPanel.tsx`): compõe enunciado, `AnswerOptionsList`, `AnswerFeedback` condicional, e o controle de avançar (texto/estado muda quando não há próxima não respondida). Stories: não respondida, respondida, última pendente (controle desabilitado).
- [x] 21. Componente `ExamSessionNotFoundState` (`.../components/ExamSessionNotFoundState.tsx`): estado de erro quando a sessão não é encontrada (mirror de `QuestionBankErrorState`), com orientação para voltar à tela inicial. Story única.

## Fiação na tela

- [x] 22. Criar store Zustand `useExamSessionStore` (`src/features/exam-session/store/useExamSessionStore.ts`): estado `{ session: ExamSession | null; status: 'loading' | 'error' | 'ready' }`, ações `hydrate(sessionId, incomingSession?)`, `answer(questionId, optionId)`, `advanceToNextUnanswered()`, cada mutação persistindo via `ExamSessionRepository.save` (write-through).
- [x] 23. Criar `ExamSessionPage` (`src/features/exam-session/ExamSessionPage.tsx`): lê `:sessionId` da URL e `location.state?.session`; hidrata a store (repositório primeiro, senão `location.state`, senão erro); compõe cabeçalho (contador "Questão X/60" + `ExamTimer`), `ExamProgressSidebar`, `QuestionPanel`.
- [x] 24. Registrar rota `/prova/:sessionId` em `src/App.tsx` apontando para `ExamSessionPage`.
- [x] 25. Ajustar `HomePage.handleStart()` (`src/features/home/HomePage.tsx`) para persistir a sessão recém-gerada via `ExamSessionRepository.save()` antes/durante a navegação, mantendo `location.state` como fallback de primeira renderização.
- [x] 26. Aplicar anotações de acessibilidade (landmarks `aside`/`main`, ordem de foco ao trocar de questão, `aria-current`, `aria-live` do timer e do feedback) na composição final da `ExamSessionPage`. Nota: sem `<main>` próprio — `AppShell` já fornece um único `<main>` por página roteada (ver design.md §4 atualizado).
- [x] 27. Ajustar comportamento responsivo (sidebar fixa em desktop, colapsável/off-canvas em tablet/mobile) via breakpoints Tailwind.

## Testes E2E (Playwright)

- [x] 28. Fluxo feliz: iniciar simulado na tela inicial, responder uma questão, ver feedback correto/incorreto, avançar para a próxima não respondida.
- [x] 29. Reload no meio da prova: responder algumas questões, recarregar a página na mesma URL, verificar que respostas e questão atual persistem.
- [x] 30. Acesso a `/prova/:sessionId` inexistente: verificar exibição do estado de erro.
- [x] 31. Todas as questões respondidas: verificar que o controle de avançar reflete o estado "sem próxima não respondida".
