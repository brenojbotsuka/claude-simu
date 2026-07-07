# Tasks — Gerar Relatório do Simulado

> Derivado de `.sdd/gerar-relatorio/design.md`. Ordem: domínio puro + testes → repositório/mocks → componentes + stories → fiação nas telas → E2E.

---

## Domínio puro + testes

- [x] 1. Estender `ExamResult` em `src/domain/types.ts`: adicionar `ExamEndReason = 'submitted' | 'expired'`, `IncorrectQuestionRecord` (`questionId`, `theme`, `order`, `prompt`, `chosenOptionText`, `correctOptionText`, `justification`), e os campos `endReason: ExamEndReason` e `incorrectQuestions: IncorrectQuestionRecord[]` em `ExamResult`.
- [x] 2. Implementar `countUnanswered(session: ExamSession): number` em `src/domain/examSession.ts`. Testes: zero sem respostas pendentes, N com N pendentes, todas pendentes (sessão recém-gerada).
- [x] 3. Implementar `finalizeSession(session: ExamSession, reason: ExamEndReason): ExamSession` em `src/domain/examSession.ts`. Testes: transiciona `in_progress` → `submitted`/`expired`; no-op (mesma referência/objeto equivalente) se `status` já não é `in_progress`.
- [x] 4. Criar `src/domain/examReport.ts` com `scoreExam(session: ExamSession): ExamResult`. Testes (`examReport.test.ts`): `totalCorrect`/`totalQuestions`/`passed` (limiar 46 vs 45); `themeScores` corretos para 4 domínios de 15 questões cada; `durationMs` = diferença entre `startedAt` e o momento do cálculo; `incorrectQuestions` inclui questões erradas e questões sem resposta, na ordem original de `session.questions`, com `order` sequencial 1-based; lança erro se `session.status === 'in_progress'`.
- [x] 5. Criar `src/lib/format.ts` com `formatPercentage(ratio: number): string`, `formatDurationHm(durationMs: number): string`, `formatAverageTimeMs(durationMs: number): string`, `formatChosenAnswer(text: string): string`. Testes (`format.test.ts`): `formatPercentage(0.817)` → `"81,7%"`; `formatDurationHm` para durações com e sem minutos residuais (`1h37min`, `2h00min`); `formatAverageTimeMs` para segundos com e sem padding (`1min37s`, `1min05s`); `formatChosenAnswer('')` → `"(sem resposta)"`, texto não vazio retorna inalterado.

## Repositório / mocks

- [x] 6. Estender `ExamHistoryRepository` (`src/repositories/ExamHistoryRepository.ts`) com `get(resultId: string): Promise<ExamResult | null>` e `save(result: ExamResult): Promise<void>`.
- [x] 7. Implementar `get` e `save` em `LocalExamHistoryRepository` (`src/repositories/LocalExamHistoryRepository.ts`), reaproveitando o array serializado sob `EXAM_HISTORY_STORAGE_KEY`. Testes: `save` seguido de `get(id)` faz round-trip; `get` com id inexistente retorna `null`; `save` de dois resultados não sobrescreve o anterior (append); `listRecent` continua ordenando/limitando corretamente com os novos campos presentes.
- [x] 8. Criar fixture `src/test/fixtures/examResult.mock.ts`: `makeMockExamResult(overrides?)` (resultado aprovado, com `incorrectQuestions` não vazio em pelo menos 2 domínios) e uma variante `makeMockExpiredExamResult()` (`endReason: 'expired'`) — para uso em testes e Storybook das telas de relatório/histórico.

## Componentes + stories

- [x] 9. Adicionar primitivo shadcn `alert-dialog` (`npx shadcn add alert-dialog` → `src/components/ui/alert-dialog.tsx`), aplicando a skin RetroUI (borda 2px, sombra dura, cantos 8–12px, foco visível), consistente com `radio-group.tsx` existente.
- [x] 10. Adicionar primitivo shadcn `accordion` (`npx shadcn add accordion` → `src/components/ui/accordion.tsx`), mesma skin RetroUI; confirmar que `Accordion` aceita `type="multiple"` para expansão independente.
- [x] 11. Componente `FinalizeExamDialog` (`src/features/exam-session/components/FinalizeExamDialog.tsx`), sobre `AlertDialog`: props `open`, `unansweredCount`, `onConfirm`, `onCancel`; mensagem informa a quantidade de questões sem resposta. Stories: 1 questão pendente (singular), N questões pendentes.
- [x] 12. Ajustar `ExamTimer` (`src/features/exam-session/components/ExamTimer.tsx`): novo prop opcional `onExpire?: () => void`, chamado exatamente uma vez quando `remainingMs` chega a 0 (guardar com uma ref/flag para não disparar a cada re-render subsequente). Atualizar `ExamTimer.test.tsx`: `onExpire` chamado uma única vez ao cruzar zero; não chamado antes disso.
- [x] 13. Componente `ReportSummaryBanner` (`src/features/exam-report/components/ReportSummaryBanner.tsx`): status aprovado/reprovado (`Badge success`/`fail` + texto), acertos/total, percentual, indicação `endReason`. Stories: aprovado/submitted, reprovado/submitted, reprovado/expired.
- [x] 14. Componente `ReportStatsCards` (`.../components/ReportStatsCards.tsx`): 3 `Card`s (tempo total, tempo médio por questão, acertos/erros), grid responsivo 1→3 colunas. Story única com dados de exemplo.
- [x] 15. Componente `ThemeScoreTable` (`.../components/ThemeScoreTable.tsx`), sobre `Table`: 1 linha por `ThemeScore` com acertos, erros, percentual formatado. Story com 4 domínios.
- [x] 16. Componente `IncorrectQuestionCard` (`.../components/IncorrectQuestionCard.tsx`): número, enunciado, resposta escolhida (✖ + `formatChosenAnswer`), resposta correta (✔), justificativa. Stories: resposta errada normal, questão sem resposta.
- [x] 17. Componente `NoMistakesMessage` (`.../components/NoMistakesMessage.tsx`): mensagem de parabéns, `role="status"`. Story única.
- [x] 18. Componente `IncorrectQuestionsReview` (`.../components/IncorrectQuestionsReview.tsx`), sobre `Accordion type="multiple"`: 1 `AccordionItem` por domínio (agrupando `incorrectQuestions` por `theme`, preservando ordem), header mostra domínio + contagem, conteúdo é lista de `IncorrectQuestionCard` ou `NoMistakesMessage`. Stories: alguns domínios com erros e outros sem, múltiplos expandidos simultaneamente.
- [x] 19. Componente `ExamReportNotFoundState` (`src/features/exam-report/components/ExamReportNotFoundState.tsx`, mirror de `ExamSessionNotFoundState`): `Alert variant="destructive"` + orientação para voltar à Home/Histórico. Story única.
- [x] 20. Componente `ExamHistoryList` (`src/features/exam-history/components/ExamHistoryList.tsx`): reaproveita o padrão mobile-cards/desktop-table de `RecentExamsPreview`, mas para a lista completa, cada item navegável (`onSelect(resultId)`), incluindo indicação `endReason`. Stories: lista com múltiplos itens (mistura `submitted`/`expired`, aprovado/reprovado).
- [x] 21. Componente `ExamHistoryEmptyState` (`.../components/ExamHistoryEmptyState.tsx`): reaproveita o padrão do estado vazio de `RecentExamsPreview` (`Card` + botão "Fazer meu primeiro simulado"). Story única.

## Fiação nas telas

- [x] 22. Adicionar ação `finalize(sessionRepository, historyRepository, reason)` a `useExamSessionStore` (`src/features/exam-session/store/useExamSessionStore.ts`): usa `finalizeSession` + `scoreExam`, persiste sessão e resultado, retorna o `ExamResult` (ou `null` se não aplicável). Testes: finaliza sessão `in_progress` e persiste em ambos os repositórios; retorna `null` e não persiste nada se a sessão já não está `in_progress` (idempotência).
- [x] 23. Ajustar `ExamSessionPage` (`src/features/exam-session/ExamSessionPage.tsx`): adicionar botão "Finalizar Simulado" no cabeçalho; ao clicar, se `countUnanswered(session) > 0` abre `FinalizeExamDialog`, senão finaliza direto; passar `onExpire` para `ExamTimer` chamando `finalize(..., 'expired')`; em ambos os casos, ao obter um `ExamResult`, `navigate(`/relatorio/${result.id}`)`.
- [x] 24. Criar `src/features/exam-report/ExamReportPage.tsx`: lê `:resultId` da URL, busca via `examHistoryRepository.get(resultId)` (TanStack Query), compõe `ReportSummaryBanner`, `ReportStatsCards`, `ThemeScoreTable`, `IncorrectQuestionsReview`, botões "Novo Simulado" (→ `/`) e "Voltar ao Histórico" (→ `/historico`); estados de loading (`Skeleton`) e não encontrado (`ExamReportNotFoundState`).
- [x] 25. Criar `src/features/exam-history/ExamHistoryPage.tsx`: busca todos os resultados via `examHistoryRepository.listRecent(Number.MAX_SAFE_INTEGER)` (ou novo método `listAll` se preferível — decidir na implementação mantendo a interface simples) via TanStack Query, compõe `ExamHistoryList`/`ExamHistoryEmptyState`, navega para `/relatorio/:resultId` ao selecionar um item.
- [x] 26. Registrar rotas `/relatorio/:resultId` → `ExamReportPage` e `/historico` → `ExamHistoryPage` em `src/App.tsx`, dentro do `<Route element={<AppShell />}>` existente.
- [x] 27. Atualizar `SidebarNav` (`src/app/SidebarNav.tsx`): mover "Histórico" de `DisabledNavItem` para `FUNCTIONAL_ITEMS`, apontando para `/historico`.
- [x] 28. Remover `RecentExamsPreview` da `HomePage` (`src/features/home/HomePage.tsx`): apagar `recentExamsQuery`, o uso de `RecentExamsPreview`, e adicionar `<Button variant="link" onClick={handleViewHistory}>Ver histórico completo →</Button>` logo abaixo de `ExamSummaryCard` (design.md §9, decisão 1).
- [x] 29. Apagar `src/features/home/components/RecentExamsPreview.tsx` e `RecentExamsPreview.stories.tsx` (não usados mais em lugar nenhum).
- [x] 30. Aplicar anotações de acessibilidade finais nas duas telas novas (landmarks herdados de `AppShell`, `aria-expanded` do acordeão já vem do primitivo Radix, foco visível nos itens de `ExamHistoryList`, `role="alertdialog"` do `FinalizeExamDialog`) e conferir `prefers-reduced-motion` nas transições do `Accordion`/`AlertDialog`.
- [x] 31. Ajustar comportamento responsivo final das duas telas (grid de `ReportStatsCards`, `ExamHistoryList` mobile/desktop) via breakpoints Tailwind, conferindo que o resumo geral nunca exige rolagem em nenhum breakpoint suportado.

## Testes E2E (Playwright)

- [ ] 32. Fluxo de finalização manual sem pendências: responder todas as 60 questões (ou usar um atalho de teste/seed), clicar "Finalizar Simulado", verificar navegação direta para `/relatorio/:resultId` sem diálogo.
- [ ] 33. Fluxo de finalização manual com pendências: responder parte das questões, clicar "Finalizar Simulado", verificar diálogo com a contagem correta; cancelar mantém na prova; confirmar navega para o relatório.
- [ ] 34. Fluxo de expiração automática: gerar uma sessão com `deadline` já vencido (via fixture/seed), verificar que a tela de prova finaliza sozinha e navega para o relatório com `endReason: 'expired'` indicado.
- [ ] 35. Fluxo de histórico: concluir um simulado, ir para `/historico`, verificar que aparece na lista; selecionar o item e verificar que o relatório aberto tem o mesmo detalhe (incluindo questões incorretas) do relatório visto logo após a conclusão.
- [ ] 36. Acesso a `/relatorio/:resultId` inexistente: verificar exibição do estado de erro (`ExamReportNotFoundState`).
