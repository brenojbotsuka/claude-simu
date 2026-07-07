# Design — Tela inicial

> Feature: `tela-inicial`. Fase: PLAN. Baseado em `.sdd/tela-inicial/requirements.md` e na referência visual compartilhada.
> Este documento cobre **apenas a área de conteúdo principal** da tela. Barra lateral, busca global, notificações e perfil de usuário aparecem na referência visual, mas não têm requisito aprovado nesta feature (pergunta em aberto #8) — são tratados aqui como um *app shell* externo, fora deste desenho.

---

## 1. Wireframe (ASCII, low-fidelity)

```
┌─────────────────────────────────────────────────────────────────────┐
│ CERTIFICAÇÃO ANTHROPIC                                               │
│ Monte seu simulado                                                    │
│ Escolha 4 dos 6 temas para gerar uma prova no formato oficial:        │
│ 60 questões, 2 horas de duração.                                      │
├─────────────────────────────────────────────────────────────────────┤
│ ┌───────────────────────────────────────────────────────────────┐   │
│ │ Novo simulado                               [ Iniciar simulado ]│  │
│ │ (60 questões) (4 de 6 temas) (2 horas)                          │   │
│ └───────────────────────────────────────────────────────────────┘   │
│                                                                       │
│ Escolha os temas                                    ( N de 4 sel. ) │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                     │
│ │ [x] Tema A  │ │ [ ] Tema B  │ │ [ ] Tema C  │                     │
│ │ N questões  │ │ N questões  │ │ N questões  │                     │
│ └─────────────┘ └─────────────┘ └─────────────┘                     │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                     │
│ │ [ ] Tema D  │ │ [ ] Tema E  │ │ [ ] Tema F  │                     │
│ │ N questões  │ │ N questões  │ │ N questões  │                     │
│ └─────────────┘ └─────────────┘ └─────────────┘                     │
│                                                                       │
│ Simulados recentes                            [ Ver histórico → ]   │
│ ┌───────────────────────────────────────────────────────────────┐   │
│ │ DATA    TEMAS               PONTUAÇÃO   TEMPO   RESULTADO       │  │
│ │ ...     ...                 ...         ...     (Aprovado)      │  │
│ │ ...     ...                 ...         ...     (Reprovado)     │  │
│ └───────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

Observação: os cards de tema **não** exibem nível de dificuldade (básico/intermediário/avançado) — o contrato de dados atual não tem esse campo (pergunta em aberto #7). Mostram apenas nome do tema e contagem de questões.

---

## 2. Mapa de componentes

| Elemento da tela | Componente RetroUI/shadcn | Variante/props |
|---|---|---|
| Eyebrow "CERTIFICAÇÃO ANTHROPIC" | `<span>` mono, não é componente de biblioteca | `text-xs font-mono uppercase tracking-wide text-orange-600` |
| Título "Monte seu simulado" | `<h1>` (Space Grotesk) | `text-3xl md:text-4xl font-bold` |
| Descrição | `<p>` | `text-muted-foreground` |
| Card "Novo simulado" | shadcn `Card` (skin RetroUI: borda 2px, sombra `4px 4px 0`) | `CardHeader` + `CardContent` |
| Badges resumo (60 questões / 4 de 6 temas / 2 horas) | shadcn `Badge` | `variant="outline"`, fonte mono |
| Botão "Iniciar simulado" | shadcn `Button` | `variant="default"` (laranja, texto escuro), `disabled` até seleção = 4 |
| Título "Escolha os temas" | `<h2>` | — |
| Contador de seleção | shadcn `Badge` | `variant="secondary"` (incompleto) → `variant="success"` (completo, 4/4) |
| Card de tema selecionável | shadcn `Card` + Radix `Checkbox` customizado (skin RetroUI) | `role="checkbox" aria-checked`; variantes: default, selected, disabled-limite, disabled-insuficiente |
| Contagem de questões do tema | `<span>` mono | `text-sm font-mono text-muted-foreground` |
| Motivo de indisponibilidade | `<span>` associado via `aria-describedby` | `text-xs text-muted-foreground` |
| Skeleton de temas (loading) | shadcn `Skeleton` | grade de 6 placeholders no formato do `ThemeCard` |
| Alerta de erro (banco de questões) | shadcn `Alert` | `variant="destructive"` + `Button variant="outline"` "Tentar novamente" |
| Título "Simulados recentes" + link | `<h2>` + shadcn `Button` | `variant="link"` — "Ver histórico completo →" |
| Tabela de recentes | shadcn `Table` | colunas Data / Temas / Pontuação / Tempo / Resultado |
| Badge de resultado | shadcn `Badge` | `variant="success"` (Aprovado) / `variant="destructive"` (Reprovado) — sempre texto escuro |
| Estado vazio de recentes | Componente custom `EmptyState` | ícone + texto + `Button` "Fazer meu primeiro simulado" (rola/foca a seleção de temas) |

---

## 3. Inventário de estados

**Banco de questões / seleção de temas**

| Estado | Descrição |
|---|---|
| loading | Skeleton no lugar dos 6 `ThemeCard`; botão "Iniciar simulado" desabilitado; contador oculto ou "— de 4". |
| erro | `Alert` destructive substitui a grade de temas; nenhum tema selecionável; botão "Tentar novamente" recarrega. |
| dado inconsistente (menos de 6 domínios distintos no JSON) | Tratado como variação do estado de erro — o contrato espera 6 temas derivados de `dominio`; menos que isso é falha de dado, não estado normal de produto. |
| default (0 selecionados) | 6 `ThemeCard` habilitados (exceto os com <15 questões); contador "0 de 4 selecionados"; botão desabilitado. |
| seleção parcial (1–3) | Contador atualizado; botão ainda desabilitado; todos os temas elegíveis continuam clicáveis. |
| seleção completa (4) | Contador "4 de 4 selecionados" (badge muda para `success`); botão habilitado; os 2 temas não selecionados entram em variante disabled-limite. |
| tentativa de 5º (validação) | No-op sobre o clique; anúncio via `aria-live="polite"` ("Você já selecionou 4 temas..."); nenhuma mudança visual além do já aplicado no estado completo. |
| tema indisponível (<15 questões) | Variante disabled-insuficiente permanente, independente da contagem de selecionados; nunca conta para o total. |

**Prévia de simulados recentes**

| Estado | Descrição |
|---|---|
| loading (opcional) | Skeleton de linhas de tabela, se a busca dos recentes for assíncrona e separada do banco de questões. |
| vazio | `EmptyState` — usuário nunca fez um simulado. |
| com dados | `Table` com até N linhas (assumido N=3, ver seção 7). |
| erro | Mensagem curta inline na seção (não bloqueia o resto da tela) + tentar novamente, escopo local à seção. |

---

## 4. Acessibilidade

- **Ordem de foco:** segue a ordem visual — botão "Iniciar simulado" (no card resumo, ainda que desabilitado até seleção completa) → os 6 `ThemeCard` em ordem de leitura → link "Ver histórico completo". Eyebrow/título/descrição não são focáveis.
- **Semântica do grupo de temas:** contêiner com `role="group"` e `aria-label="Escolha os temas"`; cada `ThemeCard` com `role="checkbox"`, `aria-checked`, e `aria-describedby` apontando para a contagem de questões e, quando aplicável, para o motivo de indisponibilidade.
- **Teclado:** cada `ThemeCard` alcançável via Tab, ativável com Enter/Espaço; cards desabilitados (limite ou insuficiência) são pulados pelo Tab ou anunciados como indisponíveis, nunca ativáveis.
- **Live regions:** mudança de contagem ("N de 4 selecionados") e tentativa bloqueada de 5º tema anunciadas em `aria-live="polite"`; erro de carregamento do banco usa `role="alert"` (implicitamente assertivo).
- **Landmarks:** todo o conteúdo desta feature dentro de `<main>`; `<section aria-labelledby="...">` para "Escolha os temas" e para "Simulados recentes".
- **Contraste (AA 4,5:1):** badge "Aprovado" (verde) e "Reprovado" (vermelho) com texto escuro; botão "Iniciar simulado" laranja com texto escuro; validar par de cores do contador quando muda para `success`.
- **Foco visível:** anel de foco 2px com offset, cor distinta da borda de repouso (preta 2px) dos `ThemeCard` e do botão.
- **`prefers-reduced-motion`:** efeito de "afundar" do botão ao clicar e qualquer destaque de seleção caem para transição instantânea.

---

## 5. Comportamento responsivo

| Breakpoint | Mudanças |
|---|---|
| Mobile (`<640px`) | Grade de temas em 1 coluna; card resumo empilha badges acima do botão (full width); tabela de recentes vira lista de cards empilhados (rótulo: valor por linha) para evitar scroll horizontal. |
| Tablet (`640–1024px`) | Grade de temas em 2 colunas; tabela de recentes mantém formato compacto (pode ocultar coluna "Temas" ou truncar). |
| Desktop (`>1024px`) | Grade de temas em 3 colunas (igual à referência visual); tabela de recentes completa com todas as colunas. |

---

## 6. Toques de domínio

- **Tipos** (`src/domain`): `Theme`, `Question`, `ExamConfig`, `ExamSession`, `ExamResult`, e um tipo novo `ThemeSummary` (`theme`, `questionCount`, `selectable`).
- **Funções puras:**
  - `deriveThemeSummaries(questions: Question[]): ThemeSummary[]` — agrupa por `dominio`, conta questões, marca `selectable = questionCount >= 15`. *(novo, proposto nesta fase)*
  - `generateExam(config: ExamConfig, questions: Question[]): ExamSession` — 15 questões aleatórias por tema selecionado, embaralhadas, deadline = agora + 2h, status inicial `in_progress`.
  - `isSelectionValid(themeIds: ThemeId[]): boolean` — exatamente 4 ids distintos, todos `selectable`.
- **`QuestionBankRepository`:** método `getQuestions(): Promise<Question[]>` (carrega e valida o JSON via Zod); a tela deriva os `ThemeSummary` a partir do retorno, sem lógica de agregação na UI.
- **Repositório novo necessário — `ExamHistoryRepository`:** não existe decisão registrada no projeto para isso ainda. Proposto: `listRecent(limit: number): Promise<ExamResult[]>`, com implementação inicial em `localStorage` (substituível pela API Python depois, mesmo padrão do `QuestionBankRepository`). **Marcar para ratificação** — pode merecer um ADR próprio dado que introduz um segundo repositório no projeto.

---

## 7. Decisões assumidas nesta fase (pendentes de confirmação)

Para poder desenhar sem bloquear no `/plan`, assumi defaults nas perguntas em aberto do requirements.md que afetam este desenho. Todas continuam abertas para sua decisão final:

- **Q2 (persistência de seleção):** não persiste entre navegações — reinicia ao entrar na tela. Mais simples; pode revisar depois.
- **Q3 (retomada de sessão `in_progress`):** fora do escopo deste desenho; não há "continuar simulado" nesta tela nesta iteração.
- **Q5 (mensagem de erro):** mensagem genérica única ("Não foi possível carregar as questões. Tente novamente."), sem diferenciar causa técnica.
- **Q6 (quantidade de recentes):** mostrar os 3 mais recentes (consistente com a referência visual), com o link "Ver histórico completo" separado para a lista completa.
- **Q7 (nível de dificuldade):** não incluído nos `ThemeCard` — contrato de dados atual não suporta.
- **Q8 (navegação global/perfil):** fora do escopo — este desenho cobre só a área de conteúdo principal.
