# Design — Gerar Relatório do Simulado

> Feature: `gerar-relatorio`. Fase: PLAN. Baseado em `.sdd/gerar-relatorio/requirements.md`.
> Cobre: finalização da `ExamSession` (manual/automática), cálculo e persistência do `ExamResult` estendido, tela de relatório (`/relatorio/:resultId`) e tela de histórico completa (`/historico`), substituindo `RecentExamsPreview` na Home.

---

## 1. Wireframes (ASCII, low-fidelity)

### 1.1 Tela de prova — controle "Finalizar Simulado" (ajuste em `ExamSessionPage`)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ SIMULADO ANTHROPIC          Questão 23/60   ⏱ 01:42:18   [ Finalizar ]     │
├────────────────────────────────┬───────────────────────────────────────────┤
│  ... painel de progresso ...    │            ... questão atual ...          │
└────────────────────────────────┴───────────────────────────────────────────┘
```

Diálogo de confirmação (só aparece se houver questões sem resposta):

```
┌──────────────────────────────────────────┐
│  Finalizar simulado?                      │
│                                            │
│  Você ainda tem 7 questões sem resposta.  │
│  Elas serão contadas como erradas.        │
│                                            │
│               [ Cancelar ]  [ Finalizar ] │
└──────────────────────────────────────────┘
```

### 1.2 Tela de relatório (`/relatorio/:resultId`)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ ← Voltar ao Histórico                                                       │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │  ✔ APROVADO             46/60 acertos (76,7%)     encerrado: manual │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐                  │
│  │ Tempo total    │  │ Tempo médio/q │  │ Acertos/Erros │                  │
│  │ 1h37min        │  │ 1min37s       │  │ 46 / 14       │                  │
│  └───────────────┘  └───────────────┘  └───────────────┘                  │
│                                                                              │
│  Desempenho por domínio                                                    │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │ Domínio              Acertos  Erros  %                              │   │
│  │ Fundamentos           13       2    86,7%                           │   │
│  │ Prompt Engineering    11       4    73,3%                           │   │
│  │ Segurança             12       3    80,0%                           │   │
│  │ APIs                  10       5    66,7%                           │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  Revisão das questões incorretas                                           │
│  ▶ Fundamentos (2 incorretas)                                              │
│  ▶ Prompt Engineering (4 incorretas)                                       │
│  ▶ Segurança (3 incorretas)                                                │
│  ▼ APIs (5 incorretas)                                                     │
│    ┌────────────────────────────────────────────────────────────────┐    │
│    │ 42. Enunciado da questão...                                     │    │
│    │ Sua resposta: Alternativa C   ✖                                 │    │
│    │ Resposta correta: Alternativa A ✔                               │    │
│    │ Justificativa: ...                                              │    │
│    └────────────────────────────────────────────────────────────────┘    │
│    (... demais questões incorretas do domínio ...)                        │
│                                                                              │
│              [ Novo Simulado ]        [ Voltar ao Histórico ]             │
└────────────────────────────────────────────────────────────────────────────┘
```

Domínio sem erros, expandido:

```
│  ▼ Segurança (0 incorretas)                                                │
│    🎉 Você acertou todas as questões deste domínio!                       │
```

### 1.3 Tela de histórico (`/historico`)

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Histórico de Simulados                                                    │
│                                                                              │
│  Data      Domínios                          Pontuação  Tempo    Status    │
│  07/07     Fund., Prompt Eng., Seg., APIs     46/60      1h37min  ✔ Aprov. │
│  05/07     Fund., Uso Resp., Seg., Multim.    38/60      2h00min  ✖ Reprov.│
│  ...                                                                        │
└────────────────────────────────────────────────────────────────────────────┘
```

Cada linha abre `/relatorio/:resultId` ao ser ativada (clique ou Enter/Espaço com foco). Estado vazio:

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Histórico de Simulados                                                    │
│                                                                              │
│           Você ainda não concluiu nenhum simulado.                         │
│                    [ Fazer meu primeiro simulado ]                         │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Mapa de componentes

### 2.1 Ajustes em `realizar-simulado`

| Elemento | Componente | Variante/props |
|---|---|---|
| Botão "Finalizar Simulado" | shadcn `Button` | `variant="outline"`, no cabeçalho de `ExamSessionPage`, ao lado do timer |
| Diálogo de confirmação | Componente novo `FinalizeExamDialog`, sobre `Dialog`/`DialogContent`/`DialogFooter` shadcn (**novo primitivo**, ver §6.1) | mostra `unansweredCount`; botões "Cancelar" (`variant="outline"`) e "Finalizar" (`variant="default"`) |
| `ExamTimer` | ajuste no componente existente | novo prop opcional `onExpire?: () => void`, chamado uma única vez quando `remainingMs` chega a 0 |

### 2.2 Tela de relatório (`ExamReportPage`, `/relatorio/:resultId`)

| Elemento da tela | Componente | Variante/props |
|---|---|---|
| Resumo geral (aprovado/reprovado + acertos + %) | Componente novo `ReportSummaryBanner` | `Badge` `success`/`fail` grande + texto; sempre visível sem rolagem (topo da página, fora de qualquer scroll interno) |
| Indicação submitted/expired | `Badge variant="outline"` dentro de `ReportSummaryBanner` | texto "Encerrado manualmente" / "Encerrado por tempo esgotado" |
| Cards de estatística (tempo total, tempo médio, acertos/erros) | Componente novo `ReportStatsCards`, usando `Card`/`CardContent` | grid responsivo (1 col mobile → 3 cols desktop) |
| Tabela de desempenho por domínio | Componente novo `ThemeScoreTable`, usando `Table` | 1 linha por domínio: acertos, erros, % (formatado pt-BR) |
| Acordeão de questões incorretas | Componente novo `IncorrectQuestionsReview`, sobre `Accordion`/`AccordionItem`/`AccordionTrigger`/`AccordionContent` shadcn (**novo primitivo**, ver §6.2) | 1 `AccordionItem` por domínio; `type="multiple"` (expansão independente); todos recolhidos por padrão |
| Questão incorreta individual | Componente novo `IncorrectQuestionCard` | número, enunciado, resposta escolhida (✖), resposta correta (✔), justificativa |
| Domínio sem erros (dentro do acordeão) | Componente novo `NoMistakesMessage` | mensagem de parabéns, `role="status"` |
| Botões finais | shadcn `Button` | "Novo Simulado" (`variant="default"`, navega para `/`) + "Voltar ao Histórico" (`variant="outline"`, navega para `/historico`) |
| Estado de erro (sessão inexistente/ainda em andamento) | Componente novo `ExamReportNotFoundState` (mirror de `ExamSessionNotFoundState`) | `Alert variant="destructive"` + orientação para voltar à Home/Histórico |
| Loading | shadcn `Skeleton` | blocos para banner/cards/tabela enquanto `examHistoryRepository.get(resultId)` resolve |

### 2.3 Tela de histórico (`ExamHistoryPage`, `/historico`)

| Elemento da tela | Componente | Variante/props |
|---|---|---|
| Lista de simulados | Componente novo `ExamHistoryList` | reaproveita o padrão mobile-cards/desktop-table já usado em `RecentExamsPreview` (`Card` empilhados < `sm`; `Table` ≥ `sm`), mas **sem** o link truncado "Ver histórico completo" (já é a tela completa) |
| Linha/card clicável | `<button>`/`<TableRow>` com `onClick` + `tabIndex=0`/`role="button"` | navega para `/relatorio/${result.id}`; foco visível distinto |
| Indicação submitted/expired por item | `Badge variant="outline"` | mesmo texto usado no relatório |
| Estado vazio | Componente novo `ExamHistoryEmptyState` (reaproveita o padrão do estado vazio de `RecentExamsPreview`) | `Card` + `Button` "Fazer meu primeiro simulado" → volta para `/` e rola até a seleção de temas |
| Estado de erro | `Alert variant="destructive"` + botão "Tentar novamente" | mesmo padrão de `RecentExamsPreview`/`QuestionBankErrorState` |
| Loading | shadcn `Skeleton` | lista de esqueletos |

### 2.4 Componentes/telas removidos

- `src/features/home/components/RecentExamsPreview.tsx` (+ `.stories.tsx`) — substituído pela navegação direta a `/historico`. `HomePage` já chama `handleViewHistory()` para `/historico`; só falta remover o `<RecentExamsPreview>` renderizado e a query `recentExamsQuery` associada.
- `SidebarNav`: item "Histórico" deixa de ser `DisabledNavItem` e passa a ser um `FUNCTIONAL_ITEMS` normal apontando para `/historico`.

---

## 3. Inventário de estados

**Finalização (`ExamSessionPage`)**

| Estado | Descrição |
|---|---|
| todas respondidas, clique em "Finalizar" | finaliza direto, sem diálogo, transição para `submitted` |
| alguma sem resposta, clique em "Finalizar" | abre `FinalizeExamDialog` com a contagem |
| diálogo aberto, confirma | finaliza (`submitted`), navega para `/relatorio/:resultId` |
| diálogo aberto, cancela | fecha o diálogo, sessão intacta, permanece na prova |
| cronômetro chega a zero | finaliza automaticamente (`expired`), sem diálogo, navega para `/relatorio/:resultId` |
| sessão já finalizada (dupla chamada) | `store.finalize()` é no-op se `session.status !== 'in_progress'` — protege contra o `onExpire` disparar após finalização manual já ter ocorrido |

**Tela de relatório**

| Estado | Descrição |
|---|---|
| loading | busca do resultado em andamento (`examHistoryRepository.get(resultId)`) |
| erro / não encontrado | `resultId` não existe no repositório |
| pronto | resultado carregado, seções renderizadas |
| acordeão de domínio recolhido (default) | conteúdo não renderizado/oculto |
| acordeão de domínio expandido, com erros | lista de `IncorrectQuestionCard` |
| acordeão de domínio expandido, sem erros | `NoMistakesMessage` |

**Tela de histórico**

| Estado | Descrição |
|---|---|
| loading | esqueletos |
| erro | alerta + "Tentar novamente" |
| vazio | nenhum resultado persistido ainda |
| carregado, com itens | lista mobile/desktop, mais recente primeiro |

---

## 4. Acessibilidade

- **`FinalizeExamDialog`**: foco movido para o diálogo ao abrir (padrão Radix `Dialog`), foco retorna ao botão "Finalizar Simulado" ao fechar; `Esc` fecha (equivalente a cancelar); landmark `role="alertdialog"` (`AlertDialog` do radix-ui, semanticamente mais correto que `Dialog` genérico para uma confirmação destrutiva-adjacente).
- **Acordeão de questões incorretas**: cabeçalho de cada `AccordionItem` é um `<button>` nativo (via Radix `AccordionTrigger`) — operável por Enter/Espaço, `aria-expanded` refletido automaticamente pelo primitivo, ordem de foco sequencial pelos 4 domínios.
- **Resumo geral**: aprovado/reprovado nunca comunicado só por cor — sempre texto "Aprovado"/"Reprovado" ao lado do ícone/badge (`Badge success`/`fail` já usa texto escuro sobre fundo claro, ver tokens no CLAUDE.md).
- **Indicação submitted/expired**: texto explícito ("Encerrado manualmente"/"Encerrado por tempo esgotado"), não só um ícone.
- **`IncorrectQuestionCard`**: resposta escolhida (✖) e resposta correta (✔) marcadas com ícone + texto ("Sua resposta", "Resposta correta"), nunca só cor; contraste AA nos badges de acerto/erro reaproveitando `--success`/`--fail` já validados no projeto.
- **`ExamHistoryList`**: cada linha/card é meta de foco única (`tabIndex=0` quando não é elemento nativamente focável), `aria-label` descritivo ("Ver relatório do simulado de 07/07, aprovado, 46 de 60"), foco visível distinto da borda de repouso.
- **Landmarks**: `ExamReportPage` e `ExamHistoryPage` não criam `<main>` próprio — `AppShell` já fornece um único `<main>` por página roteada (mesmo padrão de `realizar-simulado`, design.md §4 daquela feature).
- **`prefers-reduced-motion`**: animação de abrir/fechar do `Dialog` e do `Accordion` (gerada pelo Radix + classes Tailwind `data-[state=...]`) deve respeitar a media query já tratada globalmente em `src/index.css`.
- **Botão "Finalizar Simulado"**: alcançável por teclado (ordem de foco no cabeçalho: contador → timer → Finalizar), rótulo claro, nunca finaliza sem diálogo quando há pendências (evita finalização acidental).

---

## 5. Comportamento responsivo

| Elemento | Mobile (`< sm`) | Tablet/Desktop (`≥ sm`) |
|---|---|---|
| `ReportStatsCards` | 1 coluna, cards empilhados | grid de 3 colunas |
| `ThemeScoreTable` | mantém `<Table>` com scroll horizontal se necessário (mesmo padrão herdado do kit) — 4 linhas cabem sem problema mesmo em telas estreitas | tabela normal |
| `IncorrectQuestionsReview` | acordeões full-width, `IncorrectQuestionCard` empilhado (label acima do valor) | mesma estrutura, mais respiro horizontal |
| `ExamHistoryList` | cards empilhados (mesmo padrão de `RecentExamsPreview`) | `Table` completa |
| `ReportSummaryBanner` | banner ocupa a largura total, quebra em duas linhas se necessário, mas nunca exige rolagem para aparecer | banner em uma linha |
| `FinalizeExamDialog` | ocupa quase a largura da tela (padrão `DialogContent` shadcn responsivo) | largura fixa centralizada |

---

## 6. Novos primitivos shadcn/Radix necessários

O kit hoje (`src/components/ui/`) tem `alert`, `badge`, `button`, `card`, `checkbox`, `input`, `radio-group`, `skeleton`, `table` — nenhum diálogo ou acordeão. `radix-ui` (pacote monolítico) já está instalado; adicionar os dois primitivos abaixo segue o mesmo padrão usado para `radio-group` (`realizar-simulado`, tasks.md #17): gerar via `npx shadcn add <nome>` e aplicar a skin RetroUI (borda 2px, sombra dura, cantos 8–12px, foco visível).

### 6.1 `alert-dialog` (para `FinalizeExamDialog`)
`npx shadcn add alert-dialog` → `src/components/ui/alert-dialog.tsx`. Usado só para a confirmação de finalizar com questões em branco.

### 6.2 `accordion` (para `IncorrectQuestionsReview`)
`npx shadcn add accordion` → `src/components/ui/accordion.tsx`. `type="multiple"` para permitir expansão independente de múltiplos domínios simultaneamente (requisito: "expandir um não afeta os demais").

---

## 7. Toques de domínio

### 7.1 Tipos (`src/domain/types.ts`) — extensão de `ExamResult`

```ts
export type ExamEndReason = 'submitted' | 'expired'

/** Snapshot congelado de uma questão respondida incorretamente — nunca depende do banco de questões atual. */
export interface IncorrectQuestionRecord {
  questionId: string
  theme: ThemeId
  /** Número sequencial de exibição durante a prova (1-based), preservando a ordem original. */
  order: number
  prompt: string
  chosenOptionText: string
  correctOptionText: string
  justification: string
}

export interface ExamResult {
  id: string
  sessionId: string
  completedAt: string
  totalCorrect: number
  totalQuestions: number
  passed: boolean
  themeScores: ThemeScore[]
  durationMs: number
  /** Como a sessão foi encerrada — distingue finalização manual de expiração do cronômetro. */
  endReason: ExamEndReason
  /** Snapshot das questões incorretas, agrupável por `theme`, na ordem original de exibição. */
  incorrectQuestions: IncorrectQuestionRecord[]
}
```

`themeScores` ganha uso de leitura adicional (percentual), mas o tipo `ThemeScore` (`{ theme, correct, total }`) não muda — o percentual é derivado na apresentação (`src/lib/format.ts`, §7.3), não persistido.

Justificativa de "questão sem resposta" ao computar `IncorrectQuestionRecord`: `chosenOptionText` é uma string vazia/placeholder tratada na formatação (`"(sem resposta)"`) — não é um novo estado de domínio, é apresentação (ver §7.3).

### 7.2 Funções de domínio novas (`src/domain/examSession.ts` ou novo `src/domain/examReport.ts`)

- `countUnanswered(session: ExamSession): number` — quantas questões de `session.questions` não têm entrada em `session.answers`.
- `finalizeSession(session: ExamSession, reason: ExamEndReason): ExamSession` — retorna a sessão com `status` igual a `reason` (`'submitted'` ou `'expired'`); no-op se `session.status !== 'in_progress'` (idempotência frente a corrida diálogo-confirma vs. cronômetro-expira).
- `scoreExam(session: ExamSession): ExamResult` (novo módulo `src/domain/examReport.ts`) — pré-condição: `session.status !== 'in_progress'` (lança se violada, é um erro de uso interno, não um estado de UI a tratar). Calcula:
  - `totalCorrect`/`totalQuestions`/`passed` (`totalCorrect >= 46`).
  - `themeScores`: agrupa `session.questions` por tema (reaproveita `groupQuestionsByTheme`), conta acertos/erros por grupo.
  - `durationMs`: `new Date(session.deadline... `→ na verdade `completedAt - startedAt`, onde `completedAt = new Date().toISOString()` no momento do cálculo (não o `deadline`, que é só o teto).
  - `incorrectQuestions`: itera `session.questions` em ordem, filtra `!isAnswerCorrect(question, session.answers[question.id])` (questão sem resposta conta como incorreta), monta o snapshot com `chosenOptionText` a partir de `question.options.find(o => o.id === session.answers[question.id])?.text ?? ''`.

### 7.3 Formatação pt-BR (`src/lib/format.ts`, novo — não é lógica de domínio, é apresentação, mas é pura/testável sem UI)

- `formatPercentage(ratio: number): string` — `81,7%` (vírgula decimal, 1 casa).
- `formatDurationHm(durationMs: number): string` — `1h37min`.
- `formatAverageTimeMs(durationMs: number): string` — `1min37s`.
- `formatChosenAnswer(text: string): string` — retorna `"(sem resposta)"` quando `text === ''`.

### 7.4 Repositório (`ExamHistoryRepository`, `LocalExamHistoryRepository`)

```ts
export interface ExamHistoryRepository {
  listRecent(limit: number): Promise<ExamResult[]>
  /** O resultado com este id, ou `null` se não existir. */
  get(resultId: string): Promise<ExamResult | null>
  /** Persiste permanentemente um novo resultado (append — resultados nunca são sobrescritos). */
  save(result: ExamResult): Promise<void>
}
```

`LocalExamHistoryRepository`: `get` lê o mesmo array armazenado sob `EXAM_HISTORY_STORAGE_KEY` e busca por `id`; `save` lê o array atual, adiciona o novo resultado, regrava. `listRecent` já existente não muda de comportamento (só passa a incluir os novos campos, transparentes por serem apenas mais chaves no objeto serializado).

`ExamSessionRepository` não muda — a sessão finalizada (`submitted`/`expired`) continua sendo salva nela também (histórico de sessão bruta), independente do `ExamResult` no histórico.

### 7.5 Store (`useExamSessionStore`)

Nova ação:

```ts
finalize: (
  sessionRepository: ExamSessionRepository,
  historyRepository: ExamHistoryRepository,
  reason: ExamEndReason,
) => Promise<ExamResult | null>
```

Implementação: lê `session` atual; se `null` ou `status !== 'in_progress'`, retorna `null` (idempotente). Caso contrário: `finalizeSession` → `scoreExam` → `Promise.all([sessionRepository.save(finalized), historyRepository.save(result)])` → `set({ session: finalized })` → retorna `result`. `ExamSessionPage` usa o retorno para navegar (`navigate(`/relatorio/${result.id}`)`).

---

## 8. Rotas e navegação

Novas rotas em `src/App.tsx`:

```tsx
<Route path="/relatorio/:resultId" element={<ExamReportPage />} />
<Route path="/historico" element={<ExamHistoryPage />} />
```

Ambas dentro do `<Route element={<AppShell />}>` existente (navegação global visível — diferente de `/prova/:sessionId`, que a esconde).

`SidebarNav`: mover "Histórico" de `DisabledNavItem` para `FUNCTIONAL_ITEMS`, apontando para `/historico`.

`HomePage`: remover `recentExamsQuery`, `RecentExamsPreview`, e o import de `RecentExamsPreview`; `handleViewHistory` (já existente, já aponta para `/historico`) passa a ser usado pelo link "Ver histórico" perto de `ExamSummaryCard` — decisão assumida (ver §9): reaproveitar o botão-link que hoje mora dentro de `RecentExamsPreview`, movendo-o para logo abaixo de `ExamSummaryCard`, como `<Button variant="link" onClick={handleViewHistory}>Ver histórico completo →</Button>` solto na Home (sem prévia de itens).

---

## 9. Decisões assumidas nesta fase (sem pergunta em aberto nos requirements)

1. **Onde fica o link para `/historico` na Home** (requirements não especifica, só que a prévia some): mantém um `Button variant="link"` simples abaixo de `ExamSummaryCard`, apontando para `/historico` — preserva a descoberta da tela sem reintroduzir uma lista.
2. **`AlertDialog` vs `Dialog` genérico** para a confirmação de finalizar: `AlertDialog` (Radix) é semanticamente mais apropriado para uma ação com contagem regressiva de consequência ("N questões viram erradas") — `role="alertdialog"` nativo do primitivo.
3. **Onde vive `scoreExam`**: novo módulo `src/domain/examReport.ts` (não em `exam.ts`, que é sobre *gerar* a prova, nem em `examSession.ts`, que é sobre *navegar/responder* a prova em andamento) — separa geração, execução e apuração como três responsabilidades de domínio distintas.
4. **Onde vive a formatação pt-BR**: `src/lib/format.ts`, não em `src/domain/`, porque é responsabilidade de apresentação (interpolação de string, não regra de negócio) — mas ainda pura/testável sem framework, testes cobrem só essas funções.
5. **Questão sem resposta na revisão**: entra na lista de incorretas (o requisito 9 já implica isso: "questões respondidas incorretamente" inclui as não respondidas para fins de contagem de erro, já que o critério de aprovação usa `totalCorrect`, não distingue "errou" de "não respondeu"); exibida com `chosenOptionText` vazio, formatado como "(sem resposta)".
