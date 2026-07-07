# Requirements — Realizar Simulado

> Feature: tela de execução do simulado — responder as 60 questões sorteadas (15 por domínio) uma de cada vez, com painel de progresso por domínio e feedback imediato por questão.
> Fase: SPECIFY. Este documento não define UI nem código — apenas comportamento e critérios de aceite.

---

## 1. Problema / objetivo

Depois de escolher 4 dos 6 domínios e iniciar o simulado na tela inicial, o usuário precisa de uma tela para efetivamente responder as 60 questões sorteadas, uma de cada vez, com visibilidade do seu progresso por domínio e feedback imediato sobre cada resposta. Sem essa tela, a geração do simulado (`generateExam`) não tem onde ser consumida — é o elo entre "configurar" e "finalizar/ver resultado" (features futuras).

---

## 2. No escopo / fora do escopo

**No escopo desta feature:**
- Carregar/retomar a `ExamSession` ao acessar `/prova/:sessionId` (nova sessão vinda da navegação, ou sessão em andamento persistida).
- Persistir a `ExamSession` localmente (respostas, deadline, questões, status), associada ao `sessionId`, de forma que um reload da página restaure a prova do ponto exato em que parou.
- Registrar a rota `/prova/:sessionId` no roteador (hoje referenciada em `HomePage.tsx` mas inexistente em `App.tsx`).
- Exibir uma questão por vez (enunciado + alternativas).
- Painel lateral (sidebar) de progresso, com as 60 questões agrupadas pelos 4 domínios selecionados, mostrando o estado de cada questão e destacando a questão atual — distinto da navegação global do app (`SidebarNav`/`AppShell`).
- Legenda explicando os estados/símbolos usados no painel de progresso.
- Registrar a resposta ao clicar em uma alternativa e mostrar imediatamente se está correta ou incorreta, com a justificativa da questão.
- Manter resposta e resultado visíveis ao revisitar uma questão já respondida.
- Controle para avançar para a próxima questão ainda não respondida.
- Exibir o tempo restante até o deadline absoluto da sessão (cronômetro), recalculado a cada render.

**Fora de escopo:**
- Finalizar o simulado manualmente (botão "Finalizar") e encerramento automático ao expirar o cronômetro — UC3, feature futura.
- Calcular resultado final (`scoreExam`, `ExamResult`, aprovado/reprovado ≥46/60, detalhamento por domínio) — UC4, feature futura.
- Persistir o resultado no histórico (`ExamHistoryRepository` hoje só tem `listRecent`, sem método de escrita) — feature futura.
- Qualquer placar agregado de acertos/erros exibido durante a prova.
- Definir o que ocorre quando o cronômetro chega a zero (ver Perguntas em aberto).
- Navegação livre clicando diretamente em uma questão específica do painel lateral (ver Perguntas em aberto).

---

## 3. Requisitos funcionais

1. Ao acessar `/prova/:sessionId`, o sistema deve carregar a `ExamSession` correspondente: se já existir uma sessão em andamento persistida com esse id, retomar seu estado (questões, respostas, deadline); caso contrário, usar a sessão recebida da navegação (vinda da tela inicial) e persisti-la imediatamente.
2. A `ExamSession` carregada deve conter exatamente 60 questões: 15 sorteadas aleatoriamente de cada um dos 4 domínios selecionados (via `generateExam`, já existente).
3. O sistema deve exibir uma questão por vez: enunciado e alternativas da questão atual.
4. O sistema deve exibir um painel de progresso com as questões agrupadas por domínio, mostrando o estado de cada questão (não lida, visitada, respondida corretamente, respondida incorretamente) e destacando visualmente a questão atualmente exibida.
5. O painel de progresso deve incluir uma legenda explicando o significado de cada estado/símbolo.
6. Ao clicar em uma alternativa de uma questão ainda não respondida, o sistema deve: (a) registrar a resposta escolhida na sessão; (b) compará-la com o `correctOptionId` da questão; (c) indicar visualmente se está correta ou incorreta; (d) exibir a justificativa da questão.
7. Uma vez respondida, a questão deve manter a resposta registrada e o resultado (correta/incorreta) visível caso o usuário volte a ela; a resposta não pode ser alterada depois de registrada.
8. O sistema deve oferecer um controle para avançar para a próxima questão ainda não respondida, a partir da posição atual, dando a volta ao início do simulado se necessário.
9. Quando não houver mais questões não respondidas, o controle de avanço deve refletir esse estado (sem forçar finalização, que está fora de escopo).
10. O sistema deve exibir o tempo restante até o deadline da sessão, recalculado a cada render a partir do timestamp absoluto de expiração (nunca armazenar "tempo restante" em si).
11. O estado completo da sessão (questões, respostas, deadline, status) deve ser persistido localmente de forma associada ao `sessionId`, de modo que recarregar a página na mesma URL restaure a prova exatamente de onde parou.
12. Acessar `/prova/:sessionId` sem nenhuma sessão correspondente (nem em memória, nem persistida) deve ser tratado como estado de erro (ver Critérios de aceite).

---

## 4. Requisitos não-funcionais

*Herdados do CLAUDE.md, aplicados especificamente a esta tela:*

- Leitor de tela: anunciar o cronômetro apenas em limiares (30/10/5/1 min restantes) via `aria-live`, escalando de `polite` para `assertive` no final; nunca anunciar a cada segundo.
- Contraste mínimo AA 4,5:1 nos indicadores de estado da questão (correta/incorreta) e no cronômetro, respeitando a paleta RetroUI (texto escuro sobre laranja/amarelo, nunca branco sobre laranja).
- Foco visível e distinto da borda de repouso ao navegar entre alternativas e ao avançar de questão; ordem de foco lógica (enunciado → alternativas → controle de avançar).
- `prefers-reduced-motion` respeitado nas transições entre questões e no destaque de feedback correto/incorreto.
- Responsividade mobile → desktop: o painel de progresso deve continuar acessível em telas estreitas sem impedir a leitura da questão atual (mecanismo exato fica para o `/plan`).
- Domínio puro/desacoplado: a lógica de registrar resposta, determinar correta/incorreta, e localizar a "próxima não respondida" deve viver em funções de domínio testáveis sem UI, consumindo apenas `ExamSession`/`Question` já existentes — sem introduzir `scoreExam` nesta feature.
- Independência de backend: a persistência local da sessão deve ficar atrás de uma interface (ex. repositório de sessão), para permitir trocar por uma API Python depois sem alterar a UI.

---

## 5. Comportamento

Ao concluir a configuração na tela inicial, o usuário é levado para `/prova/:sessionId` com o simulado já montado (60 questões, 15 por domínio, embaralhadas). A tela apresenta, além do cabeçalho com o cronômetro em contagem regressiva, um painel lateral que lista os domínios selecionados, cada um com suas 15 questões representadas por um indicador de estado, e uma legenda explicando o significado de cada indicador.

A área principal mostra a questão atual: enunciado e alternativas. Ao clicar em uma alternativa ainda não respondida, o sistema marca imediatamente se a escolha está correta ou incorreta e exibe a justificativa da questão; essa resposta fica registrada e não pode ser alterada. O indicador da questão no painel lateral é atualizado para refletir o resultado.

Um controle permite avançar para a próxima questão ainda não respondida, permitindo ao usuário progredir pelo simulado sem precisar responder em ordem estrita. Se o usuário recarregar a página no meio da prova, a sessão — questões, respostas já dadas, e o tempo restante — é restaurada exatamente como estava. Se o link acessado não corresponder a nenhuma sessão válida, a tela informa o erro em vez de travar ou mostrar uma tela vazia.

---

## 6. Critérios de aceite

**Carregamento da sessão**
- Dado que o usuário acabou de iniciar um simulado na tela inicial, quando ele é redirecionado para `/prova/:sessionId`, então a tela carrega e exibe a primeira questão do simulado gerado.
- Dado que existe uma sessão em andamento persistida para um `sessionId`, quando o usuário acessa `/prova/:sessionId` novamente (ex. após reload), então a tela restaura as questões, respostas já registradas, e o deadline original do cronômetro.
- Dado que não existe sessão (nem em memória, nem persistida) para o `sessionId` da URL, quando o usuário acessa `/prova/:sessionId`, então a tela exibe um estado de erro claro, sem travar.

**Navegação e exibição da questão atual**
- Dado que o simulado está carregado, quando a tela é exibida, então apenas uma questão (enunciado + alternativas) é mostrada por vez.
- Dado que o painel de progresso está visível, quando uma questão é a atual, então seu indicador no painel reflete visualmente que ela é a questão em exibição.

**Resposta e feedback**
- Dado que a questão atual ainda não foi respondida, quando o usuário clica em uma alternativa, então o sistema registra a resposta, indica se está correta ou incorreta, e exibe a justificativa da questão.
- Dado que uma questão já foi respondida, quando o usuário clica em outra alternativa da mesma questão, então a resposta original é mantida (sem alteração).
- Dado que o usuário volta a uma questão já respondida, quando ela é exibida novamente, então a resposta escolhida e o resultado (correta/incorreta) continuam visíveis.

**Avançar para próxima não respondida**
- Dado que existem questões não respondidas após a atual, quando o usuário aciona o controle de avançar, então a tela exibe a próxima questão não respondida na sequência (dando a volta ao início se necessário).
- Dado que todas as questões já foram respondidas, quando o usuário olha para o controle de avançar, então ele reflete esse estado (não há próxima não respondida para ir).

**Painel de progresso e legenda**
- Dado que o simulado tem 4 domínios selecionados, quando o painel de progresso é exibido, então cada domínio aparece com suas 15 questões e o estado individual de cada uma.
- Dado que o painel de progresso está visível, quando o usuário consulta a legenda, então cada estado possível de uma questão é explicado.

**Cronômetro**
- Dado que a sessão tem um deadline definido, quando a tela é exibida, então o tempo restante mostrado é sempre recalculado a partir desse deadline absoluto (nunca um contador independente).
- Dado que o tempo restante cruza os limiares de 30/10/5/1 minuto, quando isso ocorre, então um anúncio de leitor de tela é disparado nesse momento (nunca a cada segundo), escalando para `assertive` no limiar final.

**Persistência/reload**
- Dado que o usuário respondeu algumas questões e recarrega a página, quando `/prova/:sessionId` é carregada novamente, então todas as respostas e a questão atual continuam consistentes com o estado anterior ao reload.

---

## 7. Perguntas em aberto

1. Clicar diretamente em uma questão específica no painel lateral (não necessariamente a próxima não respondida) deve navegar até ela, ou a única forma de avançar é pelo controle "próxima não respondida"?
2. O que deve ocorrer visualmente quando o cronômetro chega a zero, já que finalizar/encerrar está fora do escopo desta feature — ele apenas para em 00:00:00 sem nenhuma ação automática até a feature de finalização existir?
3. Quando não houver mais questões não respondidas, o que exatamente o controle de avançar deve exibir/fazer (desabilitar com mensagem? permitir revisão livre?), dado que "Finalizar" está fora de escopo?
4. Sessões persistidas localmente e nunca finalizadas devem expirar/ser limpas em algum momento, ou ficam indefinidamente no armazenamento local?
5. ~~Retomar sessão em andamento após reload~~ — resolvida nesta revisão: sim, via persistência local da sessão (ver requisitos funcionais 1 e 11).
