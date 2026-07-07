# Tasks — Padding de domínio

> Baseado em `.sdd/padding-domain/design.md`. Ordem: domínio puro + testes → UI (ThemeCard/ThemeSelectionGrid) → docs.

---

## Domínio

- [x] Adicionar campo opcional `sourceTheme?: ThemeId` à interface `Question` em `src/domain/types.ts`, com TSDoc explicando que só é preenchido em cópias dentro de uma `ExamSession` quando a questão foi emprestada de outro domínio.
- [x] Em `src/domain/theme.ts`, alterar `MIN_QUESTIONS_PER_THEME` de `15` para `1` (mantendo o nome da constante e seu uso em `deriveThemeSummaries`).
- [x] Em `src/domain/theme.test.ts`, atualizar/adicionar casos: domínio com 1 questão é `selectable: true`; domínio com 0 questões é `selectable: false`.
- [x] Em `src/domain/exam.ts`, extrair o helper privado `buildThemeSection(themeId, config, poolByTheme)` que hoje é o corpo do `flatMap` em `generateExam`, sem mudar comportamento (refactor puro, seção ≥ 15 questões próprias).
- [x] Implementar a lógica de padding dentro de `buildThemeSection`: quando `ownPool.length < QUESTIONS_PER_THEME`, sortear doador entre os outros `config.themeIds`, com re-sorteio se o doador não tiver `borrowCount` questões disponíveis, e marcar as questões emprestadas com `sourceTheme`.
- [x] Lançar `Error` explícito em `buildThemeSection` quando nenhum doador entre os selecionados tem questões suficientes (caso patológico documentado no design.md §3).
- [x] Em `src/domain/exam.test.ts`, adicionar os casos previstos no design.md §7: seção sem padding permanece sem `sourceTheme`; seção com padding tem exatamente `15 - ownCount` questões com `sourceTheme` de um domínio selecionado; simulado completo continua com 60 questões; doador insuficiente aciona re-sorteio; doador varia entre gerações; erro quando nenhum doador serve.

## UI (tela inicial)

- [x] Em `src/features/home/components/ThemeCard.tsx`, adicionar prop opcional `paddingNote?: string`, renderizada junto da contagem de questões dentro do mesmo elemento associado a `aria-describedby` (sem criar novo id).
- [x] Atualizar `ThemeCard.stories.tsx` com uma variante mostrando `paddingNote` (ex. "8 questões (+7 de outro tema)").
- [x] Em `src/features/home/components/ThemeSelectionGrid.tsx`:
  - Trocar a mensagem de indisponibilidade: só bloquear (via `disabledReason`) quando `summary.questionCount === 0`, com texto "Nenhuma questão disponível para este tema" (sem mencionar "mínimo 15").
  - Calcular `paddingNote` quando `0 < summary.questionCount < QUESTIONS_PER_THEME` (importar `QUESTIONS_PER_THEME` de `@/domain/exam`), passando para `ThemeCard` como `"+ N de outro tema"` (`N = QUESTIONS_PER_THEME - summary.questionCount`).
  - Ajustar o TSDoc do componente, que hoje cita `MIN_QUESTIONS_PER_THEME` como o limite de bloqueio.
- [x] Atualizar/adicionar teste (Testing Library, se existir suíte para `ThemeSelectionGrid`/`ThemeCard`) cobrindo: domínio com 8 questões aparece habilitado e clicável com a nota de complemento; domínio com 0 questões continua bloqueado.

## Documentação

- [x] Atualizar `.sdd/tela-inicial/requirements.md` (item 5) para refletir a nova regra de disponibilidade (0 questões bloqueia; 1–14 completa com padding).
- [x] Atualizar `docs/decisoes-do-projeto.md` — seção 9 (padding, `sourceTheme`, novo piso mínimo) e registrar as decisões desta feature na seção de itens fechados, com a data da revisão.

## Validação

- [ ] Rodar `npm run test` (unit + a11y stories) e `npm run lint` antes de considerar a feature concluída.
- [ ] Rodar `npm run build` para garantir que o novo campo `sourceTheme` não quebra nenhuma checagem de tipo em consumidores existentes (`examReport.ts`, `examSession.ts`, componentes de `exam-session`).
