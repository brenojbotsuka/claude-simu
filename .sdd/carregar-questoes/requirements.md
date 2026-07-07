# Requirements — Carregar questões

> Feature: `carregar-questoes` — adoção do banco de questões real e navegação para acessá-lo.
> Fase: SPECIFY. Este documento não define UI nem código — apenas comportamento e critérios de aceite.

---

## 1. Problema / objetivo

Hoje o app roda com um banco de questões **placeholder** (`public/questions.sample.json`), gerado artificialmente só para viabilizar o desenvolvimento da tela inicial. Esta feature substitui essa fonte pelo conteúdo real coletado para o simulado (329 questões, 6 domínios), reforça o contrato de que cada alternativa tem um id estável (para sobreviver ao embaralhamento na exibição) e adiciona uma barra lateral de navegação persistente com um ponto de entrada para o banco de questões.

Sem essa troca, o app continua funcional apenas como protótipo — não com o conteúdo real da Certificação Anthropic.

---

## 2. No escopo / fora do escopo

**No escopo:**
- Adotar o arquivo JSON real (329 questões, 6 domínios: *Agentic Architecture*, *Claude Code Configuration*, *MCP Integration*, *Prompt Engineering*, *Review Patterns (CI-CD)*, *Tool Design*) como fonte de dados do `QuestionBankRepository`, substituindo o placeholder atual.
- Ajustar o contrato de carregamento para o **formato real do arquivo**, que é um objeto `{ "total_questoes": number, "questoes": [...] }` — **não** uma lista simples como `decisoes-do-projeto.md`/CLAUDE.md descreviam até agora. Isso é uma correção de contrato, não uma escolha de design (ver seção 9 dos itens fechados no documento de decisões, que precisa ser atualizado).
- Reforçar a invariante já existente: cada alternativa recebe um id normalizado, e a resposta correta é referenciada por esse id (`correctOptionId`), nunca pela posição/índice original do arquivo.
- Tela inicial exibindo os 6 domínios **reais**, cada um com o total de questões daquele domínio abaixo do título do card (comportamento já implementado para os domínios placeholder; aqui é sobre confirmar que ele funciona com os domínios e contagens reais).
- Uma barra lateral (sidebar) de navegação persistente, com um item que leva a uma visualização do banco de questões.
- Uma visualização do banco de questões que, no mínimo, mostra os 6 domínios e a contagem de questões de cada um.

**Fora do escopo:**
- Edição/gerenciamento do banco de questões (criar, editar, remover questões) — é o UC6 do documento de decisões, descrito como "futuro/administrativo".
- Os demais itens de um sidebar completo (Início, Simulados, Histórico, Configurações, busca global, notificações, perfil) — isso é o "app shell" já sinalizado como pergunta em aberto na spec de `tela-inicial` (pergunta 8); aqui só entra o necessário para acessar o banco de questões.
- Busca/filtro dentro do banco de questões, a menos que seja decidido no `/plan`.
- Qualquer mudança em `generateExam` ou nas regras de seleção de temas — elas já consomem `Question[]` independente da fonte, não são afetadas pela troca de dado.
- Controle de acesso/autenticação para o banco de questões (o projeto não tem decisão registrada sobre usuários).

---

## 3. Requisitos funcionais

1. `QuestionBankRepository` deve carregar as questões a partir do arquivo de dados real (329 questões, 6 domínios), no lugar do placeholder atual.
2. O carregamento deve validar o **formato real** do arquivo — um objeto com `total_questoes` (número) e `questoes` (lista de questões) — e não mais assumir uma lista solta no nível raiz.
3. Cada questão carregada deve ter suas alternativas normalizadas com um id gerado (ex.: baseado na posição dentro do array de alternativas daquela questão), e a resposta correta deve ser convertida para esse id (`correctOptionId`) — nunca exposta como a posição/índice original do arquivo.
4. A tela inicial deve exibir os 6 domínios reais do banco de questões como cards de tema, com o nome do domínio como título.
5. Abaixo do título de cada domínio, exibir o total de questões daquele domínio presentes na base (contagem real, derivada do arquivo, não hardcoded).
6. Um domínio com menos de 15 questões continua indisponível para seleção (regra já existente — validar que ela se comporta corretamente com as contagens reais, quaisquer que sejam).
7. Uma barra lateral de navegação deve estar disponível de forma persistente nas telas em que esta feature atua, com um item ("Banco de questões" ou nome equivalente) que leva à visualização do banco.
8. A visualização do banco de questões deve mostrar, no mínimo, os 6 domínios e a contagem de questões de cada um.
9. Se o arquivo de dados real falhar ao carregar ou não satisfizer o contrato (schema inválido), o comportamento de erro já especificado para a tela inicial (`.sdd/tela-inicial/requirements.md`) deve continuar valendo — esta feature não introduz um novo tratamento de erro paralelo.

---

## 4. Requisitos não-funcionais

Herdados do CLAUDE.md, aplicados à barra lateral e à visualização do banco de questões:

- **Acessibilidade (WCAG AA):**
  - A barra lateral deve usar uma landmark de navegação (`<nav>` com `aria-label` descritivo).
  - O item ativo/atual deve ser comunicado via `aria-current="page"`, não só por cor.
  - Totalmente operável por teclado (tab entre itens, ativação com Enter).
  - Contraste mínimo AA 4,5:1 em todos os estados do item de navegação (repouso, hover, ativo).
  - Foco visível distinto da borda de repouso.
- **Responsividade:** a barra lateral não pode forçar scroll horizontal em mobile; comportamento em telas estreitas (colapsar, virar menu, ou empilhar) é uma decisão de design a resolver no `/plan` — ver perguntas em aberto.
- **Desacoplamento:** a troca do arquivo de dados não deve exigir mudanças na UI acima do `QuestionBankRepository` — é exatamente o contrato que este repositório existe para proteger.

---

## 5. Comportamento

Ao abrir o app, a tela inicial carrega o banco de questões real e deriva os 6 domínios a partir dele (não de uma lista fixa no código). Cada card de tema mostra o nome do domínio e, logo abaixo, quantas questões existem para aquele domínio na base — esse número reflete o arquivo real, não um valor fixo.

Uma barra lateral fica visível (ou acessível) a partir da tela inicial, com pelo menos um item "Banco de questões". Ao clicar nesse item, o usuário é levado a uma tela que lista os 6 domínios e a contagem de questões de cada um — uma visão geral do conteúdo disponível, sem editar nada.

Internamente, cada questão carregada do arquivo passa a ter alternativas com id próprio, e a resposta correta é guardada como esse id. Isso é o que permite embaralhar a ordem das alternativas na tela de prova (feature futura) sem nunca perder a referência de qual é a resposta certa.

---

## 6. Critérios de aceite

**Carregamento do arquivo real**

- Dado o arquivo real de questões (formato `{ total_questoes, questoes: [...] }`), quando o `QuestionBankRepository` carrega os dados, então as 329 questões são normalizadas com sucesso e cada uma tem tema, enunciado, alternativas com id e `correctOptionId` preenchidos.
- Dado que uma questão do arquivo tem `resposta_correta` fora do intervalo válido de alternativas, quando o carregamento tenta normalizá-la, então a validação falha (mesmo comportamento de erro já especificado para o banco de questões na tela inicial).
- Dado o arquivo real, quando os domínios são derivados das questões carregadas, então aparecem exatamente os 6 domínios presentes no arquivo (nenhum a mais, nenhum a menos), cada um com sua contagem real de questões.

**Geração de id de alternativa**

- Dado que uma questão tem 4 alternativas no arquivo, quando ela é normalizada, então cada alternativa recebe um id distinto e `correctOptionId` aponta para o id correspondente à posição indicada por `resposta_correta` no arquivo original.
- Dado que as alternativas de uma questão são embaralhadas para exibição (fora do escopo desta feature, mas dependente dela), quando a resposta do usuário é conferida, então a conferência usa o id da alternativa escolhida, nunca a posição em que ela apareceu na tela.

**Tela inicial com domínios reais**

- Dado o banco de questões real carregado, quando a tela inicial é exibida, então cada um dos 6 domínios aparece com seu nome real (ex.: "Agentic Architecture", "Tool Design") e a contagem real de questões abaixo do título.
- Dado um domínio do arquivo real com menos de 15 questões (se houver algum), quando a tela inicial é exibida, então esse domínio aparece indisponível para seleção, com o motivo explicado — mesma regra já validada em `tela-inicial`.

**Barra lateral e acesso ao banco de questões**

- Dado que o app está carregado, quando o usuário olha a tela, então a barra lateral de navegação está visível (ou acessível) com um item para o banco de questões.
- Dado que o usuário aciona o item "Banco de questões" na barra lateral, então ele é levado a uma tela que lista os 6 domínios e a contagem de questões de cada um.
- Dado que o usuário está na tela do banco de questões, quando navega pela barra lateral de volta à tela inicial, então a navegação funciona sem perda de estado inesperada.

---

## 7. Perguntas em aberto

1. **Escopo da tela do banco de questões:** ela deve só listar os 6 domínios com contagem (visão geral), ou também permitir ver cada questão individualmente (enunciado, alternativas, resposta correta, justificativa)? O pedido original diz "poder acessar a base de questões", que é ambíguo entre os dois.
2. **Escopo do sidebar:** esta feature implementa só o item "Banco de questões", ou aproveita para já montar a estrutura completa do sidebar (Início, Simulados, Histórico, Configurações) que apareceu na referência visual da tela inicial? Isso resolveria a pergunta em aberto #8 de `tela-inicial/requirements.md`.
3. **Onde o sidebar vive:** ele é uma peça de layout compartilhada por todas as telas do app (um "app shell"), ou é específico desta feature? Se for compartilhado, isso é uma decisão de arquitetura que deveria talvez virar seu próprio ADR.
4. **Formato de arquivo — atualização da documentação:** `docs/decisoes-do-projeto.md` e `CLAUDE.md` descrevem o contrato como "um JSON com uma lista de questões", mas o arquivo real é um objeto `{ total_questoes, questoes }`. Confirma que o contrato deve ser atualizado para refletir isso (ajuste de documentação, não just código)?
5. **Consistência de `total_questoes`:** o carregamento deve validar que `total_questoes` bate com `questoes.length`, tratando divergência como erro? Ou esse campo é só informativo e pode ser ignorado?
6. **Nomes dos domínios como fonte da verdade:** os 6 domínios do arquivo real (*Agentic Architecture*, *Claude Code Configuration*, *MCP Integration*, *Prompt Engineering*, *Review Patterns (CI-CD)*, *Tool Design*) são definitivos para a Certificação Anthropic, ou esse arquivo ainda pode mudar antes do lançamento?
7. **Substituição vs convivência:** o arquivo real deve substituir integralmente `public/questions.sample.json`, ou o placeholder continua existindo para Storybook/testes (que já usam sua própria fixture separada, `src/test/fixtures/questions.mock.ts`) enquanto o arquivo real vira o dado de produção?
8. **Responsivo do sidebar:** em mobile, o sidebar colapsa para um menu (hambúrguer), vira navegação inferior, ou fica sempre visível e empilhado? Precisa de decisão para o `/plan`.
