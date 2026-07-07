# Requirements — Ajuste: Realizar Simulado

> Feature: `ajuste-realizar-simu` — três ajustes na tela de execução do simulado (`/prova/:sessionId`, feature `realizar-simulado`, já implementada), a partir do uso real da tela.
> Fase: SPECIFY. Este documento não define UI nem código — apenas comportamento e critérios de aceite. Amplia e substitui pontos específicos de `.sdd/realizar-simulado/requirements.md`; onde este documento não fala, o anterior continua valendo.

---

## 1. Problema / objetivo

Depois de usar a tela de prova já implementada, três ajustes se mostraram necessários: (1) a navegação global do app (Início/Banco de Questões/Histórico) disputa espaço e atenção com a prova, quando deveria dar lugar ao painel de progresso; (2) o feedback visual de acerto/erro por alternativa precisa ficar formalmente especificado (verde na correta, vermelho na errada selecionada); (3) o botão de avançar precisa levar sempre à *próxima* questão da sequência do simulado — hoje a ordem interna das questões mistura os domínios, fazendo o avanço parecer saltar para uma questão aleatória em vez de seguir a ordem em que os domínios são apresentados no painel de progresso.

---

## 2. No escopo / fora do escopo

**No escopo desta feature:**
- Ocultar a navegação global do app (`SidebarNav`/`AppShell`: itens "Início", "Banco de Questões", "Histórico", "Configurações") enquanto a rota `/prova/:sessionId` estiver ativa.
- Fazer o painel de progresso do simulado ocupar o espaço que a navegação global ocuparia nessa tela.
- Especificar formalmente o feedback por alternativa: correta sempre em verde; incorreta selecionada em vermelho (com a correta também destacada em verde); registrar acerto/erro por questão de acordo.
- Redefinir a ordem interna das 60 questões do simulado: agrupadas por domínio, sem intercalar domínios diferentes; a ordem dos 4 domínios é sorteada uma vez ao gerar o simulado; dentro de cada domínio, a ordem das 15 questões é estável (fixada na geração, não muda depois).
- Sortear a ordem das alternativas de cada questão uma vez, ao gerar o simulado (hoje seguem a ordem do banco de questões).
- Garantir que "Próxima questão não respondida" sempre avança para a próxima questão dessa ordem estável, nunca para uma posição fora de sequência.
- Garantir que uma questão recém-exibida nunca aparece com uma alternativa pré-marcada, a menos que ela já tenha resposta registrada.

**Fora de escopo:**
- Finalizar o simulado (UC3) e tela de resultado (UC4) — continuam fora, como já registrado em `.sdd/realizar-simulado/requirements.md`.
- Clicar diretamente numa questão do painel de progresso para pular até ela — continua não interativo (mesma decisão anterior), a menos que uma pergunta em aberto abaixo seja resolvida em outro sentido.
- Mudar os 4 símbolos do painel de progresso (□ ◐ ✔ ✖) ou a legenda.
- Qualquer mudança de layout/navegação fora da tela de prova (o `SidebarNav` continua igual em todas as outras rotas).

---

## 3. Requisitos funcionais

1. Enquanto a rota `/prova/:sessionId` estiver ativa, a navegação global do app ("Início", "Banco de Questões", "Histórico", "Configurações") não deve ser exibida.
2. No espaço onde a navegação global apareceria nas demais rotas, a tela de prova deve exibir o painel de progresso do simulado.
3. Ao selecionar uma alternativa ainda não respondida cuja opção é a correta, o sistema deve destacá-la em verde e registrar a resposta como acerto.
4. Ao selecionar uma alternativa ainda não respondida cuja opção é incorreta, o sistema deve destacar a alternativa selecionada em vermelho, destacar a alternativa correta em verde, e registrar a resposta como erro.
5. A ordem das 60 questões do simulado deve agrupar as questões por domínio, sem intercalar domínios diferentes: a ordem dos 4 domínios selecionados é sorteada uma única vez ao gerar o simulado.
6. Dentro de cada domínio, a ordem das 15 questões é fixada ao gerar o simulado e não muda durante a prova (não é re-embaralhada a cada avanço nem a cada reload).
7. A ordem das alternativas de cada questão é sorteada uma única vez ao gerar o simulado, independente da ordem em que aparecem no banco de questões de origem, e não muda durante a prova.
8. Ao clicar em "Próxima questão não respondida", o sistema deve exibir a questão imediatamente seguinte, na ordem definida pelos itens 5–6, dentre as que ainda não têm resposta registrada — nunca uma questão fora dessa sequência.
9. Toda questão exibida — inclusive logo após um avanço — deve aparecer sem nenhuma alternativa pré-selecionada, a menos que aquela questão específica já tenha uma resposta registrada anteriormente (caso em que reflete o estado salvo, incluindo o destaque verde/vermelho correspondente).

---

## 4. Requisitos não-funcionais

*Herdados do CLAUDE.md e de `.sdd/realizar-simulado/requirements.md`, com um ponto novo:*

- Contraste AA 4,5:1 mantido nos novos destaques verde/vermelho por alternativa (mesmos tokens `--success`/`--fail` já validados).
- Ao remover a navegação global da tela de prova, a ordem de foco e os landmarks devem continuar coerentes: nenhuma âncora de teclado deve "sumir" (ver Pergunta em aberto 1) — a tela precisa continuar navegável e sair dela não pode depender de digitar a URL manualmente.
- Responsividade: a troca "navegação global → painel de progresso" deve valer em todos os breakpoints onde a navegação global hoje aparece (ver Pergunta em aberto 3 para o caso mobile, onde a navegação global já é off-canvas).
- Determinismo entre reloads: a ordem de domínios e de alternativas, uma vez sorteada, deve sobreviver a reload da página (persistida junto da sessão, como já ocorre com respostas e cronômetro).

---

## 5. Comportamento

Ao entrar na tela de prova, o usuário não vê mais a navegação global do app — no lugar dela, o painel de progresso do simulado ocupa aquele espaço, agrupando as 60 questões por domínio na ordem sorteada para aquela prova.

Ao responder uma questão, a alternativa escolhida é avaliada na hora: se correta, fica verde; se incorreta, fica vermelha e a alternativa certa aparece em verde ao lado — o resultado (acerto ou erro) é registrado para aquela questão. Ao clicar em "Próxima questão não respondida", o usuário avança exatamente para a próxima questão da sequência do simulado (nunca para uma posição fora de ordem), e ela aparece limpa, sem nenhuma alternativa marcada, pronta para ser respondida.

A única aleatoriedade perceptível pelo usuário é: qual dos 4 domínios aparece primeiro, segundo, terceiro e quarto no painel de progresso e na sequência de questões; e em que ordem as alternativas de cada questão são listadas. Uma vez sorteadas no início do simulado, essas ordens não mudam mais durante a prova, mesmo após recarregar a página.

---

## 6. Critérios de aceite

**Navegação global oculta durante a prova**
- Dado que o usuário está na tela `/prova/:sessionId`, quando a tela é exibida, então os itens de navegação global ("Início", "Banco de Questões", "Histórico", "Configurações") não aparecem.
- Dado que o usuário está na tela de prova, quando observa o espaço onde a navegação global apareceria em outras rotas, então vê o painel de progresso do simulado nesse lugar.
- Dado que o usuário sai da tela de prova (ex. navega para outra rota), quando a nova tela é exibida, então a navegação global volta a aparecer normalmente.

**Feedback por alternativa**
- Dado que a questão atual ainda não foi respondida, quando o usuário seleciona a alternativa correta, então ela fica destacada em verde e a resposta é registrada como acerto.
- Dado que a questão atual ainda não foi respondida, quando o usuário seleciona uma alternativa incorreta, então essa alternativa fica destacada em vermelho, a alternativa correta fica destacada em verde, e a resposta é registrada como erro.

**Ordem determinística do simulado**
- Dado que um simulado foi gerado, quando as questões são apresentadas, então elas aparecem agrupadas por domínio, sem intercalar domínios diferentes.
- Dado que um simulado foi gerado, quando o usuário recarrega a página no meio da prova, então a ordem dos domínios e a ordem das alternativas de cada questão permanecem exatamente as mesmas de antes do reload.
- Dado que o usuário está numa questão de um domínio, quando ele responde e clica em "Próxima questão não respondida", então a questão exibida em seguida é a próxima da sequência daquele simulado (dentro do mesmo domínio, ou a primeira do próximo domínio se a atual for a última do seu domínio), desde que ainda não tenha resposta.

**Questão nova sem alternativa marcada**
- Dado que o usuário avança para uma questão que nunca foi respondida, quando ela é exibida, então nenhuma alternativa aparece selecionada.
- Dado que o usuário avança para uma questão que já tinha sido respondida anteriormente, quando ela é exibida, então a alternativa escolhida antes continua marcada, com o destaque verde/vermelho correspondente.

---

## 7. Perguntas em aberto

1. Sem a navegação global visível na tela de prova, como o usuário sai da prova antes de terminar (ex.: para voltar ao Início)? Precisa de algum link/atalho no cabeçalho da prova, mesmo que "Finalizar" continue fora de escopo?
2. Dentro de um domínio, a ordem das 15 questões deve ser a ordem em que foram sorteadas do banco (a amostragem aleatória que já existe), ou alguma outra ordem (ex.: ordem original do banco de questões)? "Estável" aqui só significa que não muda depois de definida — não define qual é a ordem inicial.
3. A troca "navegação global → painel de progresso" vale também em mobile, onde a navegação global hoje já é off-canvas (oculta por padrão, acionada por um botão hambúrguer)? Ou essa mudança é só relevante em desktop/tablet, onde a navegação global normalmente fica sempre visível?
4. Com o painel de progresso ganhando mais destaque (ocupando o lugar da navegação global), vale reabrir a pergunta em aberto #1 de `.sdd/realizar-simulado/requirements.md` (permitir clicar diretamente numa questão do painel para pular até ela)? Ou isso continua fora de escopo por enquanto?
