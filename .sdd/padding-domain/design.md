# Design — Padding de domínio

> Feature: `padding-domain`. Fase: PLAN. Baseado em `.sdd/padding-domain/requirements.md` (perguntas em aberto resolvidas em 2026-07-07), `CLAUDE.md` e `docs/decisoes-do-projeto.md`.
> Esta feature é majoritariamente de **domínio puro**; o toque de UI é pequeno (card de tema deixa de bloquear por contagem, ganha uma nota de complemento) e não mexe na tela de prova.

---

## 0. Decisões que fecham as perguntas em aberto

| # | Pergunta | Decisão |
|---|---|---|
| 1 | Piso mínimo | Só bloqueia com **0 questões próprias**. `MIN_QUESTIONS_PER_THEME` passa de `15` para `1`. |
| 2 | Padding em cascata | Doador pequeno é elegível; se não tiver questões suficientes, re-sorteia outro doador entre os selecionados restantes (req. funcional 8). |
| 3 | Atribuição no resultado | Conta para o **domínio de exibição** (seção onde a questão apareceu) — `scoreExam`/`groupQuestionsByTheme` continuam agrupando por `question.theme` sem alteração; a origem real vive em campo novo `sourceTheme` (ver §6). |
| 4 | Doador repetido | Permitido — cada domínio pequeno sorteia doador independentemente, podendo repetir. |
| 5 | Contagem na tela inicial | Mantém a contagem real (ex. "8 questões") e adiciona uma nota curta de complemento quando `questionCount < 15` (ex. "+ 7 de outro tema"), sem prever qual será o doador (só se sabe na geração). |

---

## 1. Wireframe (ASCII, low-fidelity)

Único elemento de UI afetado: o `ThemeCard` da tela inicial (`.sdd/tela-inicial`). Deixa de existir a variante "disabled-insuficiente" para domínios com 1–14 questões; passa a existir uma nota de complemento não bloqueante.

```
┌─────────────┐        ┌─────────────┐
│ [ ] Tema A  │        │ [ ] Review Patterns │
│ 32 questões │        │ 8 questões (+7 de outro tema) │
└─────────────┘        └─────────────┘
     ↑ normal                 ↑ novo: nota informativa, card continua clicável
```

Domínio com **0 questões** continua com a variante "disabled-insuficiente" existente (texto ajustado, ver §2).

Nenhuma outra tela (prova, resultado, histórico) muda de layout nesta feature — apenas o dado interno passa a carregar a origem real da questão, para uso futuro por outra feature.

---

## 2. Mapa de componentes

| Elemento da tela | Componente | Mudança |
|---|---|---|
| Card de tema com < 15 questões próprias (e ≥ 1) | `ThemeCard` (existente) | Deixa de receber `disabledReason` por insuficiência; passa a ficar habilitado e clicável normalmente. |
| Nota de complemento no card | `ThemeCard` (existente) — novo prop opcional `paddingNote?: string` | Renderizada junto da contagem, mesmo `<span>` mono, sem afetar semântica de `aria-describedby` (a nota entra na mesma descrição acessível). |
| Card de tema com 0 questões | `ThemeCard` (existente) | Mantém `disabledReason`, texto ajustado para "Nenhuma questão disponível para este tema" (não fala mais de "mínimo 15"). |
| Grade de temas | `ThemeSelectionGrid` (existente) | Calcula `paddingNote` a partir de `ThemeSummary.questionCount < QUESTIONS_PER_THEME` (usa a constante de `exam.ts`, não mais `MIN_QUESTIONS_PER_THEME` para essa mensagem). |

Nenhum componente novo é criado.

---

## 3. Inventário de estados

**Card de tema (`ThemeCard`)**

| Estado | Descrição |
|---|---|
| 0 questões | Igual ao existente "disabled-insuficiente", texto atualizado. Nunca selecionável. |
| 1–14 questões, não selecionado | Habilitado; mostra contagem real + nota de complemento (ex. "+ 7 de outro tema"). |
| 1–14 questões, selecionado | Mesmo visual de "selected" já existente; nota de complemento continua visível. |
| ≥ 15 questões | Comportamento inalterado (sem nota). |
| limite de 4 atingido, card não selecionado (qualquer contagem ≥ 1) | Mesmo comportamento existente (`disabledReason` = "Você já selecionou 4 temas"), a nota de complemento não aparece junto de um `disabledReason` simultâneo — a mensagem de limite tem prioridade na descrição acessível (mesma regra de prioridade já existente entre insuficiência e limite). |

**Geração do simulado (`generateExam`, sem UI)**

| Estado | Descrição |
|---|---|
| domínio com ≥ 15 questões próprias | Seção 100% própria, sem `sourceTheme` (comportamento atual, inalterado). |
| domínio com 1–14 questões próprias, doador sorteado tem questões suficientes | Seção = próprias + complementares do doador sorteado; complementares carregam `sourceTheme` = domínio doador. |
| domínio com 1–14 questões próprias, doador sorteado insuficiente | Re-sorteia entre os doadores restantes (requisito funcional 8) até achar um viável ou esgotar candidatos. |
| domínio com 1–14 questões próprias, nenhum doador entre os selecionados tem questões suficientes (caso patológico, não coberto pelos critérios de aceite) | `generateExam` lança erro explícito — condição que não deveria ocorrer em produção com o banco real, documentada como limitação conhecida em vez de lógica adicional de doadores múltiplos (fora do escopo, requirements §2). |

---

## 4. Acessibilidade

- A nota de complemento (`paddingNote`) entra no mesmo `aria-describedby` que já associa o `ThemeCard` à contagem de questões — não é um elemento novo de leitura, apenas texto adicional na descrição existente. Nenhuma mudança de ordem de foco, landmarks ou live regions em relação ao `tela-inicial/design.md` §4.
- Texto do card com 0 questões deixa de mencionar "mínimo 15" (que não é mais verdade) — passa a ser "Nenhuma questão disponível para este tema", evitando confundir o candidato sobre a regra real.
- Contraste: a nota de complemento usa o mesmo par de cores já validado para a contagem (`text-muted-foreground` sobre a superfície do card) — nenhum par novo a validar.

---

## 5. Comportamento responsivo

Nenhuma mudança em relação a `tela-inicial/design.md` §5 — a nota de complemento é apenas mais uma linha de texto mono dentro do card existente, que já tem largura fluida por breakpoint.

---

## 6. Toques de domínio

### Tipos (`src/domain/types.ts`)

- `Question` ganha campo opcional: `sourceTheme?: ThemeId` — presente **apenas** em cópias de questões dentro de uma `ExamSession` quando a questão foi emprestada de outro domínio para completar a seção; ausente/`undefined` para questões próprias do domínio da seção (`theme`). O banco de questões (`QuestionBankRepository.getQuestions()`) nunca preenche esse campo — ele só existe pós-`generateExam`.
  - `theme` continua sendo o domínio de **exibição** (a seção onde a questão está) — é o que `groupQuestionsByTheme`/`scoreExam` já usam, então a atribuição de pontuação por tema (decisão #3) não exige nenhuma mudança em `examSession.ts` nem `examReport.ts`.
  - `sourceTheme`, quando presente, é o domínio de **origem real** no banco — dado bruto para uma feature futura (`realizar-simulado`) decidir se/como exibir "questão de X" ao candidato.

### `src/domain/theme.ts`

- `MIN_QUESTIONS_PER_THEME`: `15` → `1`. `deriveThemeSummaries` já usa essa constante para `selectable`; nenhuma outra mudança de assinatura.
- `isSelectionValid` inalterado (continua exigindo 4 selecionáveis distintos — só a definição de "selecionável" mudou via `MIN_QUESTIONS_PER_THEME`).

### `src/domain/exam.ts`

- `generateExam(config, questions)` ganha a lógica de padding, mantendo a assinatura pública:
  1. Agrupa `questions` por `theme` uma vez (`Map<ThemeId, Question[]>`), para consulta O(1) por domínio (próprio e potenciais doadores).
  2. Para cada `themeId` em `domainOrder` (shuffle já existente):
     - `ownPool = poolByTheme.get(themeId) ?? []`.
     - Se `ownPool.length >= QUESTIONS_PER_THEME`: amostra 15 de `ownPool`, como hoje (sem `sourceTheme`).
     - Senão: `borrowCount = QUESTIONS_PER_THEME - ownPool.length`. Sorteia um doador entre `config.themeIds` excluindo `themeId`, embaralhados; usa o primeiro cujo `poolByTheme.get(donorId).length >= borrowCount`; se nenhum servir, lança `Error` (caso patológico, §3). Amostra `ownPool` inteiro (todas as próprias) + `borrowCount` questões aleatórias do doador, marcando as do doador com `sourceTheme = donorId` e `theme = themeId` (domínio de exibição).
  3. Resto da função (embaralhar alternativas, montar `ExamSession`) inalterado.
- Extrai um helper privado `buildThemeSection(themeId, config, poolByTheme): Question[]` para isolar a lógica de padding e manter `generateExam` legível — só usado dentro do módulo, sem novo export público.

### `src/repositories/QuestionBankRepository.ts`

- Sem mudanças de interface — o padding acontece inteiramente depois de `getQuestions()`, dentro de `generateExam`.

---

## 7. Testes previstos (norteiam `tasks.md`)

- `theme.test.ts`: `deriveThemeSummaries` marca `selectable = true` para domínio com 1 questão e `false` para domínio com 0.
- `exam.test.ts`:
  - domínio com ≥ 15 questões próprias → seção sem nenhuma questão com `sourceTheme` definido (regressão do comportamento atual).
  - domínio com 8 questões próprias e 3 outros domínios selecionados (15+ cada) → seção final com 15 questões, sem duplicatas, exatamente 7 com `sourceTheme` = 1 dos outros 3 domínios selecionados (nunca um domínio fora da seleção).
  - simulado completo com 1 domínio pequeno entre os 4 → total de 60 questões.
  - doador sorteado tem menos questões que o `borrowCount` necessário → outro doador é usado (mock de `Math.random` para forçar a primeira escolha inviável).
  - execução repetida com o mesmo `config` → doador pode variar entre gerações (não determinístico fixo).
  - nenhum doador entre os selecionados tem questões suficientes → `generateExam` lança erro.
