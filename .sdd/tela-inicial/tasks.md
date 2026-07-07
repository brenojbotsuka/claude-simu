# Tasks — Tela inicial

> Derivado de `.sdd/tela-inicial/design.md`. Ordem: domínio puro + testes → repositório/mocks → componentes + stories → fiação na tela → E2E.

**Pré-requisito assumido, fora desta lista:** scaffold do projeto (Vite + React + TS + Tailwind + shadcn/ui + RetroUI + ESLint/Prettier + Vitest), conforme item 2 da ordem de trabalho do CLAUDE.md. Se ainda não existir, é bloqueador para começar a tarefa 1.

---

## Domínio puro + testes

- [x] 1. Adicionar tipo `ThemeSummary` (`theme`, `questionCount`, `selectable`) em `src/domain/types.ts`.
- [x] 2. Implementar `deriveThemeSummaries(questions: Question[]): ThemeSummary[]` em `src/domain/theme.ts`. Testes (Vitest): 6 domínios balanceados; domínio com <15 questões marcado `selectable=false`; lista de questões vazia.
- [x] 3. Implementar (ou confirmar existência de) `generateExam(config: ExamConfig, questions: Question[]): ExamSession` em `src/domain/exam.ts`. Testes: 60 questões no total, 15 por tema selecionado, embaralhamento não altera contagem/distribuição, `status` inicial `in_progress`, deadline = agora + 2h.
- [x] 4. Implementar `isSelectionValid(themeIds: ThemeId[], summaries: ThemeSummary[]): boolean` em `src/domain/theme.ts`. Testes: 3, 4 e 5 seleções; id duplicado; id de tema não selecionável.

## Repositório / mocks

- [x] 5. Definir/confirmar `QuestionBankRepository.getQuestions(): Promise<Question[]>` e implementação `JsonQuestionBankRepository` (carrega + valida via Zod). Testes: JSON válido; `resposta_correta` fora do intervalo (erro); domínio com <15 questões (carrega normalmente, apenas não é `selectable`).
- [x] 6. Criar fixture de questões (`src/test/fixtures/questions.mock.ts`) cobrindo os 6 temas, incluindo um tema com <15 questões, para uso em testes e Storybook.
- [x] 7. Definir interface `ExamHistoryRepository` (`listRecent(limit: number): Promise<ExamResult[]>`) e implementação `LocalExamHistoryRepository` (localStorage). Testes: lista vazia; N resultados respeitando `limit`; ordenação por data decrescente.

## Componentes + stories

- [x] 8. Componente `ThemeCard` (`src/features/home/components/ThemeCard.tsx`): props `theme`, `questionCount`, `selected`, `disabledReason?`, `onToggle`. Estados: default, selected, disabled-limite, disabled-insuficiente. Story com os 4 estados + verificação `@storybook/addon-a11y`.
- [x] 9. Componente `ThemeSelectionGrid` (`src/features/home/components/ThemeSelectionGrid.tsx`): orquestra os `ThemeCard`, aplica bloqueio ao atingir 4 selecionados, expõe contador. Story com 0, 2 e 4 selecionados.
- [x] 10. Componente `ExamSummaryCard` (`src/features/home/components/ExamSummaryCard.tsx`): badges fixos (60 questões, 4 de 6 temas, 2 horas) + botão "Iniciar simulado" (disabled até seleção completa). Story habilitado/desabilitado.
- [x] 11. Componente `RecentExamsPreview` (`src/features/home/components/RecentExamsPreview.tsx`): tabela dos 3 mais recentes + estado vazio + link "Ver histórico completo". Story com dados, vazio e erro.
- [x] 12. Componentes `QuestionBankErrorState` e `QuestionBankLoadingSkeleton` (`src/features/home/components/`). Stories para cada.

## Fiação na tela

- [x] 13. Criar `HomePage` (`src/features/home/HomePage.tsx`) compondo cabeçalho, `ExamSummaryCard`, `ThemeSelectionGrid`, `RecentExamsPreview`, orquestrando loading/erro do `QuestionBankRepository` e do `ExamHistoryRepository`.
- [x] 14. Conectar seleção de temas a um store Zustand local à tela, sem persistência entre navegações (decisão assumida na seção 7 do design.md).
- [x] 15. Conectar "Iniciar simulado" a `generateExam` + navegação (React Router) para a rota da tela de prova, passando a `ExamSession` gerada.
- [x] 16. Aplicar anotações de acessibilidade do design (`role="group"`, `aria-checked`, `aria-describedby`, `aria-live`, ordem de foco, foco visível) na `HomePage` e nos componentes.
- [x] 17. Ajustar comportamento responsivo (grid 1/2/3 colunas; tabela → lista empilhada em mobile) via breakpoints Tailwind.

## Testes E2E (Playwright)

- [x] 18. Fluxo feliz: carregar tela, selecionar 4 temas, iniciar simulado, verificar navegação para a tela de prova.
- [x] 19. Bloqueio do 5º tema e liberação da seleção ao desmarcar um dos 4.
- [x] 20. Estado de erro no carregamento do banco de questões + retry bem-sucedido.
- [x] 21. Prévia de recentes exibida corretamente (com dados e vazio) e navegação do link "Ver histórico completo".
