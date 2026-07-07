# Requirements — Tela inicial

> Feature: `tela-inicial` — tela de entrada do app, onde o usuário configura e inicia um simulado (UC1).
> Fase: SPECIFY. Este documento não define UI nem código — apenas comportamento e critérios de aceite.

---

## 1. Problema / objetivo

A tela inicial é o ponto de entrada do gerador de simulados: é onde o usuário escolhe **4 dos 6 temas** da Certificação Anthropic e dispara a geração de um simulado de 60 questões. Sem essa tela não há como configurar nem iniciar uma prova — ela materializa o UC1 (Configurar simulado) e é a porta de saída para o UC2 (Realizar simulado).

Secundariamente, é também o lugar natural para o usuário alcançar o histórico de simulados anteriores (UC5), já que não há prova em andamento nesse momento.

---

## 2. No escopo / fora do escopo

**No escopo desta feature:**
- Seleção de exatamente 4 dos 6 temas disponíveis, com feedback imediato de quantos já foram escolhidos.
- Bloqueio de seleção além de 4 temas.
- Ação de iniciar o simulado a partir da seleção válida (dispara a geração e navega para a tela de prova).
- Estado de carregamento do banco de questões e estado de erro caso ele falhe.
- Indicar quando um tema não pode ser selecionado (ex.: menos de 15 questões disponíveis no banco).
- Uma **prévia dos simulados mais recentes** exibida diretamente na tela inicial (data, temas, pontuação, tempo, status) — não a tela de histórico completa, apenas um resumo dos últimos.
- Ponto de navegação para o histórico de simulados (link/botão — não o conteúdo completo do histórico em si).
- Acessibilidade e responsividade da própria tela.

**Fora do escopo:**
- A lógica de `generateExam` (amostragem de 15 questões por tema, embaralhamento) — pertence ao núcleo de domínio, não a esta tela.
- A tela de prova (navegação entre questões, cronômetro) — feature separada.
- A tela de resultado — feature separada.
- A listagem completa/paginada do histórico, com filtros e ordenação — feature separada; a tela inicial mostra apenas uma prévia resumida dos mais recentes.
- Autenticação/usuários, perfil de usuário — não há decisão registrada no projeto sobre isso (ver Perguntas em aberto).
- Estrutura de navegação global do app (barra lateral, busca global, notificações) — trata-se de um app shell compartilhado por todas as telas, não específico desta feature (ver Perguntas em aberto).
- Nível de dificuldade por tema — não faz parte do contrato de dados documentado; não é requisito até decisão explícita (ver Perguntas em aberto).

---

## 3. Requisitos funcionais

1. Exibir os 6 temas disponíveis (derivados do campo `dominio` do banco de questões) como opções selecionáveis individualmente.
2. Permitir marcar e desmarcar cada tema livremente até o limite de 4 selecionados simultaneamente.
3. Impedir a seleção de um 5º tema enquanto 4 já estiverem marcados (os temas não selecionados ficam indisponíveis para novo clique, sem impedir desmarcar um já selecionado).
4. Exibir a contagem atual de temas selecionados em relação ao alvo (ex.: "2 de 4 selecionados").
5. Um tema **sem nenhuma questão** no banco deve aparecer como indisponível para seleção, com indicação textual do motivo (não apenas visual/cor). Um tema com de 1 a 14 questões próprias permanece selecionável — o simulado completa as questões faltantes com um tema doador na geração (ver `padding-domain`) — e exibe uma nota de complemento não bloqueante (ex. "+ 7 de outro tema").
6. A ação de iniciar o simulado só fica disponível quando exatamente 4 temas estiverem selecionados.
7. Ao iniciar, o sistema aciona a geração do simulado (60 questões: 15 por tema selecionado, embaralhadas) e navega para a tela de prova.
8. Exibir um estado de carregamento enquanto o banco de questões está sendo carregado/validado.
9. Exibir um estado de erro, com opção de tentar novamente, caso o carregamento do banco de questões falhe ou a validação do contrato JSON (Zod) rejeite os dados.
10. Oferecer um ponto de navegação (link/botão) para a tela de histórico de simulados.
11. Exibir uma prévia dos simulados mais recentes do usuário diretamente na tela inicial, mostrando para cada um: data, temas, pontuação, tempo total e status (aprovado/reprovado).
12. Quando não houver nenhum simulado anterior, a área de prévia de recentes deve exibir um estado vazio explícito (texto convidando a realizar o primeiro simulado), em vez de uma lista/tabela vazia sem explicação.

---

## 4. Requisitos não-funcionais

Herdados do CLAUDE.md, aplicados especificamente a esta tela:

- **Acessibilidade (WCAG AA):**
  - O grupo de seleção de temas deve ser operável inteiramente por teclado (tab entre temas, ativar com Enter/Espaço).
  - Estado selecionado/desabilitado deve ser comunicado por texto/atributo (não só cor) a leitores de tela.
  - Contraste mínimo 4,5:1 em todos os estados (selecionado, disponível, indisponível).
  - Foco visível distinto da borda de repouso dos cartões/checkbox de tema.
  - `prefers-reduced-motion` respeitado em qualquer transição (ex.: feedback ao selecionar).
  - Erros de carregamento anunciados via região `aria-live` apropriada.
- **Responsividade:** layout funcional de mobile a desktop; em telas estreitas os 6 temas devem permanecer legíveis e alcançáveis sem scroll horizontal.
- **Desacoplamento:** esta tela consome o banco de questões apenas através de `QuestionBankRepository` e a geração apenas através de `generateExam` do núcleo de domínio — nenhuma regra de amostragem ou validação de contrato deve viver no componente de UI.

---

## 5. Comportamento

Ao abrir o app, o usuário vê a tela inicial com os 6 temas listados. Enquanto o banco de questões carrega, a tela mostra um indicador de carregamento no lugar da lista de temas. Se o carregamento falhar (arquivo ausente, JSON inválido conforme o contrato Zod), a tela mostra uma mensagem de erro com opção de tentar novamente, e nenhum tema é selecionável.

Com o banco carregado, o usuário marca temas um a um. Um contador mostra o progresso ("N de 4 selecionados"). Ao atingir 4, os temas restantes não selecionados ficam desabilitados — o usuário só consegue mexer na seleção desmarcando um dos 4 já escolhidos. Um tema sem nenhuma questão no banco aparece desabilitado desde o início, com um texto explicando por que não pode ser escolhido. Um tema com menos de 15 questões próprias (mas pelo menos 1) permanece selecionável normalmente, mostrando uma nota de complemento (ex. "+ 7 de outro tema") — o simulado completa a diferença com um tema doador na geração.

O botão de iniciar simulado permanece desabilitado até que exatamente 4 temas válidos estejam selecionados. Ao clicar, o sistema gera o simulado (15 questões aleatórias de cada tema selecionado, embaralhadas) e o usuário é levado à tela de prova, já com o cronômetro de 2 horas iniciado.

Abaixo da seleção de temas, a tela também mostra uma prévia dos simulados mais recentes do usuário — data, temas, pontuação, tempo e resultado — permitindo acompanhar o desempenho passado sem sair da tela inicial. Se o usuário nunca fez um simulado, essa área mostra uma mensagem convidando a começar, em vez de aparecer vazia sem explicação.

Em algum ponto da tela (ex.: cabeçalho, rodapé, ou associado à prévia de recentes) existe um link ou botão para acessar a tela de histórico completo, disponível independentemente do estado de seleção de temas.

---

## 6. Critérios de aceite

**Carregamento e erro**

- Dado que o app acabou de abrir, quando o banco de questões ainda está sendo carregado, então a tela exibe um estado de carregamento e nenhum tema é clicável.
- Dado que o carregamento do banco de questões falhou (arquivo ausente ou inválido conforme o contrato Zod), quando a tela tenta renderizar os temas, então ela exibe uma mensagem de erro e uma ação para tentar novamente, sem oferecer seleção de temas.
- Dado um estado de erro, quando o usuário aciona "tentar novamente" e o carregamento é bem-sucedido, então a tela passa a exibir os 6 temas normalmente.

**Seleção de temas**

- Dado que o banco carregou com sucesso e todos os 6 temas têm ≥ 15 questões, quando a tela é exibida, então os 6 temas aparecem selecionáveis e o contador mostra "0 de 4 selecionados".
- Dado 0 temas selecionados, quando o usuário seleciona um tema, então o contador passa a "1 de 4 selecionados" e o botão de iniciar permanece desabilitado.
- Dado 3 temas selecionados, quando o usuário seleciona um 4º tema, então o contador mostra "4 de 4 selecionados" e o botão de iniciar fica habilitado.
- Dado 4 temas selecionados, quando o usuário tenta selecionar um 5º tema, então a seleção é bloqueada e os temas não escolhidos permanecem/ficam desabilitados.
- Dado 4 temas selecionados, quando o usuário desmarca um deles, então o contador volta a "3 de 4 selecionados", o botão de iniciar fica desabilitado novamente, e os demais temas voltam a ficar selecionáveis.
- Dado um tema sem nenhuma questão no banco, quando a tela é exibida, então esse tema aparece desabilitado com um texto explicando o motivo, e ele nunca conta para o total de "selecionados".
- Dado um tema com entre 1 e 14 questões no banco, quando a tela é exibida, então esse tema aparece selecionável normalmente, com uma nota de complemento indicando quantas questões virão de outro tema.

**Início do simulado**

- Dado exatamente 4 temas válidos selecionados, quando o usuário aciona "iniciar simulado", então o sistema gera um simulado de 60 questões (15 por tema, embaralhadas) e navega para a tela de prova com o cronômetro de 2 horas iniciado.
- Dado menos de 4 ou mais de 4 temas selecionados (estado que a UI não deveria permitir alcançar), quando o botão de iniciar está desabilitado, então nenhuma ação de geração é disparada por clique ou teclado.

**Prévia de simulados recentes**

- Dado que o usuário já realizou simulados anteriormente, quando a tela inicial carrega, então uma prévia dos simulados mais recentes é exibida com data, temas, pontuação, tempo e resultado (aprovado/reprovado) de cada um.
- Dado que o usuário nunca realizou um simulado, quando a tela inicial carrega, então a área de recentes exibe um estado vazio orientando a iniciar o primeiro simulado, em vez de uma lista/tabela vazia.

**Histórico**

- Dado qualquer estado da tela inicial (carregando, erro, ou temas selecionáveis), quando o usuário aciona o link/botão de histórico, então ele é levado à tela de histórico de simulados.

---

## 7. Perguntas em aberto

1. **Conteúdo institucional:** a tela inicial deve ter um título/hero explicando o que é a Certificação Anthropic e as regras do simulado (60 questões, 4 de 6 temas, 2h, corte 46/60), ou isso fica só em texto de apoio mínimo?
2. **Persistência da seleção:** se o usuário sair da tela inicial sem iniciar (ex.: foi ver o histórico) e voltar, a seleção de temas deve ser lembrada ou sempre reinicia zerada?
3. **Retomada de simulado em andamento:** se existir uma `ExamSession` com status `in_progress` (ex.: reload no meio da prova), a tela inicial deve oferecer "continuar simulado" em vez de (ou além de) configurar um novo? Isso não está coberto nas decisões do projeto até agora.
4. ~~**Prévia do histórico**~~ — **resolvida** pela referência visual compartilhada: a tela inicial mostra uma prévia dos simulados recentes (data, temas, pontuação, tempo, resultado), além do link para o histórico completo. Incorporado nos requisitos 11–12 e nos critérios de aceite.
5. **Mensagem de erro do carregamento:** o texto de erro deve diferenciar "arquivo ausente" de "JSON inválido" para o usuário final, ou uma mensagem genérica de falha basta nesta fase?
6. **Quantidade de recentes:** quantos simulados mostrar na prévia (ex.: 3? 5?) e deve haver um link "ver todos" associado diretamente a essa lista, além do ponto de navegação geral para histórico?
7. **Nível de dificuldade por tema:** a referência visual mostra um rótulo de dificuldade (básico/intermediário/avançado) em cada tema, mas o contrato de dados documentado no projeto (`dominio`, `questao`, `alternativas`, `resposta_correta`, `justificativa`) não inclui esse campo. Isso é uma decisão de produto a incorporar — o que exigiria estender o contrato/schema Zod e as invariantes de domínio — ou é apenas um elemento ilustrativo do mockup que não deve virar requisito?
8. **Navegação global e identidade de usuário:** a referência visual mostra uma barra lateral (Início, Simulados, Histórico, Banco de questões, Configurações), busca global, notificações e um perfil de usuário nomeado ("Ana Prado"). O projeto não tem decisão registrada sobre autenticação/perfis de usuário. Essa estrutura pertence a um app shell compartilhado por todas as telas (fora do escopo desta spec, a ser tratado em ARCHITECTURE.md ou em uma feature própria de layout) ou deve virar requisito desta tela? E existe múltiplos usuários ou é sempre um usuário único local?
