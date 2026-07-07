# Design — Carregar questões

> Feature: `carregar-questoes`. Fase: PLAN. Baseado em `.sdd/carregar-questoes/requirements.md` e no wireframe/anexo fornecidos nesta fase.

---

## 0. Achados sobre o arquivo real (antes do design)

Analisando o JSON anexado (amostra salva em `design/questoes_simulado.sample.json`):

1. **Formato confirmado:** objeto `{ total_questoes: 329, questoes: [...] }` — não uma lista solta. Confirma a correção de contrato já apontada em `requirements.md`.
2. **Problema de qualidade de dado, novo:** o campo `justificativa` de várias questões está com **encoding corrompido** (mojibake) — acentos e caracteres portugueses aparecem trocados (`"é"` → `"Ã©"`, `"ã"` → `"Ã£"`, `"ção"` → `"Ã§Ã£o"`, etc.), sinal de um arquivo UTF-8 que foi lido/salvo como Latin-1/Windows-1252 em algum ponto. **Isso precisa ser corrigido antes do arquivo virar a fonte de dados de produção** — vira tarefa explícita em `tasks.md`, não é um problema para a UI resolver.
3. **6 domínios confirmados:** `Agentic Architecture`, `Claude Code Configuration`, `MCP Integration`, `Prompt Engineering`, `Review Patterns (CI-CD)`, `Tool Design`. Com 329 questões distribuídas em 6 domínios (~55 em média), é extremamente improvável que algum fique abaixo do mínimo de 15 — mas a contagem exata de cada um só é confirmada quando o arquivo completo (corrigido) for carregado; não adianta contar à mão numa amostra.
4. **Nota de processo:** o arquivo completo (329 questões) não foi persistido por extenso neste design — uma tentativa de reproduzi-lo integralmente estourou o limite de saída da conversa. O arquivo completo deve ser reobtido e salvo diretamente na fase `/implement`, já como fonte de produção (não como artefato de design).

---

## 1. Wireframe (ASCII, low-fidelity)

### 1.1 Tela inicial dentro do app shell (referência fornecida nesta fase)

```
+----------------------------------------------------------------------------------------------------------------------+
| [S] SIMULADOS                      [ Buscar temas, questões ou simulados... ]           [🔔] [AP] Ana Prado         |
+---------------------------+------------------------------------------------------------------------------------------+
|                           |                                                                                          |
| > Início                  |  CERTIFICAÇÃO ANTHROPIC                                                                 |
|                           |                                                                                          |
|   Histórico               |  Monte seu simulado                                                                      |
|                           |  Escolha 4 dos 6 temas para gerar uma prova oficial                                      |
|   Banco de Questões       |  • 60 questões • 2 horas • 15 questões por tema                                          |
|                           |                                                                                          |
|                           |  +------------------------------------------------------------------------------------+  |
|                           |  | NOVO SIMULADO                                                                    |  |
|                           |  |                                                                                |  |
|                           |  | [60 questões]   [4 de 6 temas]   [2 horas]      [ INICIAR SIMULADO ]          |  |
|                           |  |                                                                                |  |
|                           |  +--------------------------------------------------------------------------------+  |
|                           |                                                                                          |
|                           |  ESCOLHA OS TEMAS                                           4 de 4 selecionados         |
|                           |                                                                                          |
|                           |  +--------------------------------+  +--------------------------------+                  |
|                           |  | ☑ Fundamentos de LLMs          |  | ☑ Prompt Engineering         |                  |
|                           |  | N  questões • Básico          |  | N  questões • Intermediário  |                  |
|                           |  +--------------------------------+  +--------------------------------+                  |
|                           |                                                                                          |
|                           |  +--------------------------------+  +--------------------------------+                  |
|                           |  | ☑ Segurança e Alinhamento     |  | ☑ APIs e Ferramentas         |                  |
|                           |  | N  questões • Avançado        |  | N  questões • Intermediário  |                  |
|                           |  +--------------------------------+  +--------------------------------+                  |
|                           |                                                                                          |
|                           |  +--------------------------------+  +--------------------------------+                  |
|                           |  | ☐ Agentes                     |  | ☐ Avaliação e Métricas       |                  |
|                           |  | N  questões • Avançado        |  | N  questões • Intermediário  |                  |
|                           |  +--------------------------------+  +--------------------------------+                  |
|                           |                                                                                          |
|                           |  SIMULADOS RECENTES                                                                     |
|                           |                                                                                          |
|                           |  +------------------------------------------------------------------------------------+  |
|                           |  | DATA   | TEMAS                     | PONTUAÇÃO | TEMPO | RESULTADO | AÇÕES        |  |
|                           |  +--------+---------------------------+-----------+-------+-----------+---------------+  |
|                           |  | 28 Jun | Fund., Prompt, API...     | 48/60     | 1h42  | ✔ Aprov.  | Ver           |  |
|                           |  | 21 Jun | Segurança, Avaliação...   | 39/60     | 1h58  | ✖ Reprov. | Ver           |  |
|                           |  | 14 Jun | Fund., Prompt, Agentes    | 52/60     | 1h30  | ✔ Aprov.  | Ver           |  |
|                           |  +------------------------------------------------------------------------------------+  |
|                           |                                                                                          |
|                           |                                                   Ver todos os simulados →              |
|                           |                                                                                          |
+---------------------------+------------------------------------------------------------------------------------------+
| ⚙ Configurações                                                                                                     |
+----------------------------------------------------------------------------------------------------------------------+
```

O conteúdo principal (card de resumo, grade de temas, recentes) já está implementado em `tela-inicial`; o que esta feature acrescenta é a **moldura** ao redor dele: barra lateral + barra superior. **Decisão de escopo (ver seção 7):** dos itens da barra lateral, só `Início` e `Banco de Questões` navegam para algo real nesta feature; `Histórico` e `Configurações` aparecem visualmente (para bater com a referência) mas ficam desabilitados/"em breve", pois construir essas telas não é o objetivo de "carregar questões". A busca, o sino de notificações e o perfil da barra superior também são **apenas visuais** nesta feature.

### 1.2 Banco de Questões — visão geral (nova, não estava na referência)

```
+-------------------------------------------------------------+
| Banco de Questões                                            |
| 329 questões em 6 domínios                                   |
+-------------------------------------------------------------+
| Agentic Architecture                          N questões  >  |
| Claude Code Configuration                      N questões  >  |
| MCP Integration                                N questões  >  |
| Prompt Engineering                             N questões  >  |
| Review Patterns (CI-CD)                        N questões  >  |
| Tool Design                                    N questões  >  |
+-------------------------------------------------------------+
```

### 1.3 Banco de Questões — detalhe de um domínio (nova)

```
+-------------------------------------------------------------+
| ← Banco de Questões  /  Agentic Architecture (N questões)    |
+-------------------------------------------------------------+
| 1. A team has an onboarding process whose sequence...        |
|    A) An agent, because agents always have...                |
|    B) A workflow, because the sequence is predictable...  ✓  |
|    C) An agent, because the predictability...                |
|    D) It does not matter, since workflows...                 |
|    Justificativa: Quando a sequência exata é previsível...   |
+-------------------------------------------------------------+
| 2. An app needs to handle open-ended requests...              |
|    ...                                                        |
+-------------------------------------------------------------+
```

Somente leitura — sem edição, criação ou remoção de questões (fora do escopo, é UC6 "futuro/administrativo").

---

## 2. Mapa de componentes

| Elemento da tela | Componente RetroUI/shadcn | Variante/props |
|---|---|---|
| Moldura da aplicação | `AppShell` (novo, `src/app/AppShell.tsx`) | envolve `<Outlet />` do React Router com sidebar + topbar |
| Barra lateral | `SidebarNav` (novo) | `<nav aria-label="Navegação principal">`; itens com `aria-current="page"` quando ativos |
| Item de navegação (ativo) | `Button`/link customizado | fundo `secondary` (amarelo), texto escuro |
| Item de navegação (desabilitado — Histórico/Configurações) | idem, `disabled`/`aria-disabled` | texto acinzentado, `title="Em breve"` |
| Barra superior | `TopBar` (novo) | busca (`Input` desabilitado), sino (`Button icon` desabilitado), perfil (texto estático) |
| Card de domínio (visão geral) | shadcn `Card` (variação de `ThemeCard` sem checkbox — é link, não seleção) | `role` de link/button, `aria-label="{domínio}, {N} questões"` |
| Lista de questões (detalhe) | `<ol>` com `Card` por questão | cada `<li>` numerada, alternativas em `<ul>` |
| Alternativa correta | `Badge variant="success"` ou ícone + texto "(resposta correta)" | nunca só cor/ícone — texto acessível sempre presente |
| Link "voltar" | `Button variant="link"` | usa o token `text-link` já corrigido em `tela-inicial` |

---

## 3. Inventário de estados

**AppShell / navegação**

| Estado | Descrição |
|---|---|
| item ativo | `aria-current="page"`, destaque visual (fundo secondary) |
| item inativo (Início, Banco de Questões) | clicável, sem destaque |
| item desabilitado (Histórico, Configurações) | `aria-disabled`, sem navegação, indicação textual "em breve" |

**Banco de Questões — visão geral**

| Estado | Descrição |
|---|---|
| loading | skeleton no lugar dos 6 cards de domínio |
| erro | mesma `QuestionBankErrorState` já existente em `tela-inicial`, reaproveitada |
| carregado | 6 cards com nome + contagem real |

**Banco de Questões — detalhe do domínio**

| Estado | Descrição |
|---|---|
| loading | skeleton de lista |
| erro | erro de carregamento do banco (reaproveitado) |
| domínio inexistente (parâmetro de rota inválido) | mensagem "domínio não encontrado" + link de volta — **novo estado, não existia em tela-inicial** |
| carregado | lista de N questões do domínio, cada uma com alternativas e a correta marcada |

---

## 4. Acessibilidade

- `AppShell`: `<nav aria-label="Navegação principal">` para a sidebar; `<main>` para o conteúdo roteado — landmarks distintas.
- Item ativo da sidebar comunicado via `aria-current="page"`, não só cor.
- Itens desabilitados (Histórico/Configurações) não são focáveis via Tab (`tabIndex={-1}`) e têm texto explicando "em breve" associado via `aria-describedby`.
- Busca/notificações/perfil da topbar, sendo apenas visuais nesta feature, devem ser marcados `aria-disabled`/`disabled` reais (não simular interatividade que não funciona — isso seria pior para acessibilidade do que simplesmente desabilitar).
- Lista de questões no detalhe do domínio: usar `<ol>` (ordem importa) com heading por questão (`<h3>` "Questão N") para navegação por leitor de tela; alternativa correta anunciada com texto, não só ícone (`<span class="sr-only">(resposta correta)</span>` além do ícone visual).
- Link "← Banco de Questões / {domínio}" funciona como breadcrumb; usar `<nav aria-label="Breadcrumb">`.
- Foco visível herdado do token global já definido (`--ring`), consistente com `tela-inicial`.

---

## 5. Comportamento responsivo

| Breakpoint | Mudanças |
|---|---|
| Mobile (`<1024px`, abaixo do `lg`) | Sidebar vira menu off-canvas acionado por um botão hambúrguer na topbar; busca da topbar colapsa para um ícone que abre um campo. |
| Desktop (`≥1024px`) | Sidebar fixa à esquerda (como na referência), topbar com busca expandida. |
| Banco de Questões — visão geral | Grade de domínios: 1 coluna mobile, 2 colunas tablet, 1 coluna desktop (lista, já que o conteúdo é mais textual que os cards de tema) — a decidir na implementação com base no espaço disponível. |
| Banco de Questões — detalhe | Lista de questões sempre em coluna única, independente do breakpoint (conteúdo é sequencial/textual). |

---

## 6. Toques de domínio

- **Tipos reaproveitados:** `Question`, `ThemeId`, `ThemeSummary` — nenhum tipo novo necessário.
- **Função reaproveitada:** `deriveThemeSummaries(questions)` — usada tanto pela tela inicial quanto pela visão geral do Banco de Questões (mesma fonte de verdade, sem duplicar lógica de agregação).
- **Nenhuma nova função pura de domínio é necessária** — filtrar questões por `theme` para o detalhe do domínio é uma operação trivial (`questions.filter(q => q.theme === domain)`), não justifica uma função dedicada em `src/domain`.
- **`QuestionBankRepository`:** interface **não muda** — continua só `getQuestions(): Promise<Question[]>`. O Banco de Questões consome os mesmos dados que a tela inicial já carrega, sem método novo (evita inflar a interface — YAGNI).

### 6.1 Decisão de arquitetura: banco de dados mais robusto

O pedido é trocar o armazenamento local (hoje: um arquivo estático em `public/`, buscado via `fetch` e reprocessado a cada carga) por algo mais adequado para *gerenciar* um banco de ~330 questões.

**Recomendação: IndexedDB via [Dexie.js](https://dexie.org/).** Motivos:
- Continua **inteiramente client-side** — não contradiz a ADR-0002 (client-side por ora) nem antecipa a API Python.
- Dá persistência real: a validação/normalização do JSON roda **uma vez** (seed inicial), não a cada `fetch`.
- Indexação por `theme` — leitura eficiente por domínio, útil tanto para `deriveThemeSummaries` quanto para o detalhe do Banco de Questões.
- Caminho natural para o UC6 (gerenciamento futuro): já é uma base que suporta escrita indexada, caso a edição do banco vire escopo um dia — sem precisar trocar de tecnologia, só destravar funcionalidade.
- Alternativa descartada: SQLite via WASM (sql.js/wa-sqlite) — dá SQL "de verdade", mas é bem mais pesado (WASM binário, setup mais complexo) para o que é necessário agora; reavaliar se o projeto crescer a ponto de precisar de queries relacionais.

**Fluxo:**
1. `IndexedDbQuestionBankRepository.getQuestions()` verifica se a tabela `questions` do IndexedDB já tem dados.
2. Se vazia (primeira execução): busca o arquivo real (`fetch`), valida com o schema Zod ajustado (`{ total_questoes, questoes }`), normaliza (gera id de alternativa + `correctOptionId`, como já existe), e faz *bulk insert* no IndexedDB.
3. Se já populada: lê direto do IndexedDB — sem novo fetch nem nova validação.
4. Implementa a mesma interface `QuestionBankRepository` — a troca fica isolada em `src/repositories/instances.ts`, nada acima muda (é exatamente o contrato que esse repositório existe para proteger).

**Isso é uma decisão de arquitetura nova**, além do que a ADR-0002 já cobria. Vale considerar um ADR próprio (`ADR-000X — Armazenamento local do banco de questões via IndexedDB`) documentando o porquê, já que é uma peça que vai durar até a troca pela API Python.

---

## 7. Decisões assumidas nesta fase (pendentes de confirmação)

- **Escopo do Banco de Questões (pergunta 1 do requirements):** assumido que a tela mostra visão geral (6 domínios + contagem) **e** detalhe por domínio (questão, alternativas, correta, justificativa) — a interpretação mais literal de "acessar a base de questões". Somente leitura.
- **Escopo da sidebar (pergunta 2) — resolvida:** a referência visual original (mockup em imagem) mostrava a sidebar completa (Início, Simulados, Histórico, Banco de Questões, Configurações), mas o wireframe ASCII desta feature (seção 1.1) **não inclui um item "Simulados"** — a tela inicial já cobre "novo simulado" e "simulados recentes", tornando um item de sidebar dedicado redundante por ora. A sidebar final tem 3 itens (`Início`, `Histórico`, `Banco de Questões`) + `Configurações` no rodapé; só `Início` e `Banco de Questões` são funcionais, os outros dois ficam desabilitados/"em breve".
- **Topbar (busca, notificações, perfil):** tratados como **apenas visuais** (desabilitados), já que `requirements.md` explicitamente excluiu essas funcionalidades do escopo. Confirmar se isso é aceitável ou se algum deles (ex.: busca) deveria já funcionar.
- **IndexedDB/Dexie como banco de dados:** proposta nova desta fase, não estava em nenhuma decisão prévia do projeto. Precisa de confirmação — e possivelmente um ADR — antes do `/implement`.
- **Correção de encoding do arquivo real:** assumido que é um passo de tarefa (task) explícito antes de usar o arquivo em produção, não algo a ser tratado silenciosamente no código de carregamento.
- **Arquivo completo (329 questões):** não foi persistido por extenso nesta fase (ver seção 0.4); precisa ser fornecido de novo no `/implement`.
