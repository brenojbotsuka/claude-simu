# Requirements — Gerar Relatório do Simulado

> Feature: finalização do simulado, tela de relatório (resumo geral, estatísticas, desempenho por domínio, revisão das questões incorretas) e tela de histórico completa.
> Fase: SPECIFY. Este documento não define UI nem código — apenas comportamento e critérios de aceite.
> Depende de `.sdd/realizar-simulado/` e `.sdd/ajuste-realizar-simu/` (tela de prova, já implementada), que registraram explicitamente UC3 (finalizar) e UC4 (ver resultado) como fora de escopo. Nesta revisão, o usuário decidiu incorporar UC3, UC4 e UC5 (histórico completo) nesta única feature — ver decisões da seção 7.

---

## 1. Problema / objetivo

Hoje a `ExamSession` nunca termina: não existe gatilho para finalizar o simulado (nem manual, nem por tempo esgotado), nem lugar para ver o resultado depois. Esta feature fecha esse ciclo por completo: adiciona a finalização (manual ou automática), calcula e persiste permanentemente o relatório de desempenho (geral, por domínio, e a revisão de cada questão errada), apresenta esse relatório logo após a conclusão, e disponibiliza uma tela de histórico completa para consultar qualquer simulado já realizado, a qualquer momento, com o mesmo nível de detalhe.

---

## 2. No escopo / fora do escopo

**No escopo desta feature:**
- Controle para finalizar o simulado manualmente ("Finalizar Simulado") a partir da tela de prova, transicionando a `ExamSession` de `in_progress` para `submitted`.
- Encerramento automático da sessão quando o cronômetro chega a zero, transicionando para `expired`, sem exigir ação do usuário.
- Após qualquer uma das duas transições, calcular o relatório e navegar automaticamente para a tela de relatório.
- Cálculo do resultado consolidado: total de acertos/erros, percentual geral, aprovado/reprovado (≥46/60), desempenho por domínio (acertos, erros, percentual).
- Cálculo de estatísticas de tempo: tempo total da prova e tempo médio por questão.
- Derivação da lista de questões incorretas agrupadas por domínio, na ordem de exibição durante a prova, cada uma com número, enunciado, resposta escolhida, resposta correta e justificativa.
- **Persistência permanente e completa do relatório** (resultado agregado + detalhe de cada questão incorreta, incluindo enunciado e justificativa) associada ao simulado concluído, de forma que continue disponível indefinidamente — inclusive se o banco de questões mudar depois. Isso é um snapshot congelado no momento da finalização, não uma referência viva à sessão ou ao banco de questões.
- Indicação, no relatório, de que o simulado foi encerrado automaticamente por tempo esgotado (`expired`) versus finalizado manualmente (`submitted`).
- Tela de relatório somente leitura: resumo geral sempre visível, cards de estatística, tabela de desempenho por domínio, acordeões de questões incorretas por domínio (um por domínio, todos recolhidos inicialmente, expansão independente), estado de "sem erros" por domínio, botões "Novo Simulado" e "Voltar ao Histórico".
- **Tela de histórico completa**: lista de todos os simulados já concluídos (data, domínios, pontuação, status aprovado/reprovado, indicação `submitted`/`expired`, tempo total), permitindo abrir o relatório completo de qualquer item passado — com o mesmo nível de detalhe do relatório visto logo após a conclusão (inclusive a revisão de questões incorretas).
- Formatação pt-BR dos números: percentuais com vírgula e uma casa decimal (ex. `81,7%`); tempo total como `1h37min`; tempo médio por questão como `1min37s`.
- Diálogo de confirmação ao finalizar manualmente com questões ainda não respondidas.
- Substituição da prévia de simulados recentes hoje exibida na tela inicial (`RecentExamsPreview`) pela navegação direta à nova tela de histórico completa. (`ExamSummaryCard`, o card "Novo simulado" com o botão de iniciar, é um componente à parte e não é afetado.)

**Fora de escopo:**
- Retomar ou navegar a prova questão a questão a partir do relatório ou do histórico — a revisão mostra apenas as questões erradas, de forma estática; não há reabertura da experiência de responder novamente nem navegação pelas 60 questões originais uma a uma.
- Editar respostas já registradas ou repetir/refazer o mesmo simulado.
- Avaliação qualitativa por IA, recomendações de estudo, sugestão de materiais, plano de estudos personalizado.
- Exportação em PDF ou compartilhamento do resultado.
- Comparação entre simulados anteriores.
- Busca/filtro avançado na tela de histórico (ver Pergunta em aberto 2).

---

## 3. Requisitos funcionais

**Finalização**
1. A tela de prova deve oferecer um controle "Finalizar Simulado", disponível a qualquer momento durante a prova.
2. Se houver questões ainda não respondidas no momento em que o usuário aciona "Finalizar Simulado", o sistema deve exibir um diálogo de confirmação informando a quantidade de questões sem resposta antes de efetivar o encerramento; o usuário pode confirmar (encerra) ou cancelar (permanece na prova, nada muda). Se todas as questões já estiverem respondidas, finaliza direto, sem diálogo.
3. Ao confirmar a finalização manual (ou finalizar direto com tudo respondido), a `ExamSession` transiciona para status `submitted`.
4. Quando o cronômetro da sessão atinge o deadline, o sistema deve transicionar automaticamente a `ExamSession` para status `expired`, sem exigir nenhuma ação do usuário e sem diálogo de confirmação.
5. Após a transição para `submitted` ou `expired` (por qualquer um dos gatilhos), o sistema deve calcular o relatório completo e navegar automaticamente para a tela de relatório.

**Cálculo do relatório**
6. Dada uma `ExamSession` com status `submitted` ou `expired`, o sistema deve calcular: total de questões, total de acertos, total de erros, percentual geral de acertos, e status aprovado (≥46 acertos) ou reprovado (≤45).
7. O sistema deve calcular, para cada um dos 4 domínios da sessão: quantidade de questões, acertos, erros e percentual de aproveitamento (sobre o total do domínio, não do simulado).
8. O sistema deve calcular o tempo total da prova (do início até a finalização) e o tempo médio por questão (tempo total dividido pelo total de questões).
9. O sistema deve derivar a lista de questões respondidas incorretamente, agrupada por domínio, na mesma ordem em que domínios e questões apareceram durante a prova; cada uma com número sequencial, enunciado, resposta escolhida, resposta correta e justificativa.

**Persistência**
10. Ao concluir o cálculo, o sistema deve persistir permanentemente o relatório completo (dados dos itens 6–9, incluindo enunciado e justificativa de cada questão incorreta) associado ao simulado concluído, através de uma interface de repositório — de forma que a troca futura por uma API Python não exija mudanças na UI.
11. O relatório persistido deve continuar acessível e idêntico no conteúdo (inclusive a revisão de questões incorretas) mesmo que o banco de questões de origem mude ou que a sessão original seja removida do armazenamento local.
12. O relatório persistido deve registrar se a conclusão foi manual (`submitted`) ou automática por tempo esgotado (`expired`).

**Tela de relatório**
13. O resumo geral (status aprovado/reprovado, acertos totais, percentual geral) deve ficar sempre visível, sem exigir rolagem.
14. As estatísticas de tempo e a contagem de acertos/erros devem ser apresentadas em cards.
15. O desempenho por domínio deve ser apresentado em tabela, uma linha por domínio.
16. A revisão de questões incorretas deve usar um acordeão por domínio; todos iniciam recolhidos; expandir um não afeta os demais; expandir/recolher não recalcula nada nem move a rolagem de forma inesperada.
17. Um domínio sem questões incorretas deve, ao ser expandido, exibir uma mensagem de parabéns em vez de lista vazia.
18. O relatório deve indicar visualmente se a sessão foi finalizada manualmente ou por tempo esgotado.
19. A tela deve oferecer os controles "Novo Simulado" e "Voltar ao Histórico".
20. O relatório é somente leitura: nenhuma interação nele altera dados persistidos.

**Tela de histórico**
21. O sistema deve prover uma tela de histórico completa, listando todos os simulados concluídos (mais recente primeiro), cada um com data, domínios, pontuação, status aprovado/reprovado, indicação `submitted`/`expired` e tempo total, em uma lista cronológica simples (sem busca ou filtro nesta versão).
22. Ao selecionar um item da lista de histórico, o sistema deve abrir o relatório completo daquele simulado, com o mesmo nível de detalhe (incluindo a revisão de questões incorretas) do relatório visto logo após a conclusão.
23. A tela de histórico deve lidar com o estado vazio (nenhum simulado concluído ainda) sem travar ou exibir uma lista malformada.
24. A tela inicial deve deixar de exibir a prévia de simulados recentes (`RecentExamsPreview`); o acesso a simulados anteriores passa a ser feito exclusivamente pela nova tela de histórico completa. O card "Novo simulado" (`ExamSummaryCard`) não é afetado.

**Formatação**
25. Percentuais devem ser exibidos com vírgula como separador decimal e uma casa decimal (ex. `81,7%`).
26. Tempo total deve ser exibido no formato `<horas>h<minutos>min` (ex. `1h37min`); tempo médio por questão no formato `<minutos>min<segundos>s` (ex. `1min37s`).

---

## 4. Requisitos não-funcionais

*Herdados do CLAUDE.md, aplicados especificamente a esta feature:*

- Acessibilidade dos acordeões: cabeçalho operável por teclado (Enter/Espaço), estado expandido/recolhido exposto a leitores de tela (`aria-expanded`), ordem de foco lógica entre acordeões.
- Acessibilidade do controle "Finalizar Simulado": deve ser alcançável por teclado e ter rótulo claro (evitar finalização acidental — ver Pergunta em aberto 1 sobre confirmação).
- Contraste mínimo AA 4,5:1 no destaque de aprovado/reprovado, nos indicadores de acerto/erro, e na indicação `submitted`/`expired`, respeitando a paleta RetroUI (texto escuro sobre laranja/amarelo).
- Foco visível e distinto da borda de repouso ao navegar pelos cabeçalhos dos acordeões, itens da lista de histórico e botões finais.
- `prefers-reduced-motion` respeitado na animação de expandir/recolher os acordeões.
- Responsividade mobile → desktop: resumo geral, cards, tabela de domínios e lista de histórico devem permanecer legíveis em telas estreitas (mecanismo exato fica para o `/plan`).
- Domínio puro/desacoplado: cálculo do resultado, das estatísticas de tempo, da lista de questões incorretas, e a transição de status da sessão devem viver em funções de domínio testáveis sem UI.
- Independência de backend: a persistência do relatório e a leitura do histórico devem passar por uma interface de repositório (estendendo ou substituindo `ExamHistoryRepository`, hoje só leitura), permitindo trocar por uma API Python sem alterar a UI.

---

## 5. Comportamento

Durante a prova, o usuário pode a qualquer momento clicar em "Finalizar Simulado" para encerrar manualmente. Se ainda houver questões sem resposta, um diálogo confirma a intenção antes de encerrar (informando quantas ficaram em branco); cancelando, o usuário permanece na prova sem nenhuma mudança. Se tudo já foi respondido, finaliza direto. Alternativamente, se o cronômetro chegar a zero, o simulado é encerrado automaticamente, sem qualquer diálogo. Em ambos os casos (confirmado ou automático), o sistema calcula o relatório completo e leva o usuário direto para a tela de relatório.

No topo do relatório, sempre visível, um bloco de destaque mostra aprovado/reprovado, acertos sobre o total, e o percentual geral; uma indicação discreta mostra se o encerramento foi manual ou por tempo esgotado. Abaixo, cards mostram tempo total, tempo médio por questão e a contagem de acertos/erros. Em seguida, uma tabela lista os 4 domínios com acertos, erros e percentual de cada um.

A seção de revisão apresenta um acordeão por domínio, recolhidos inicialmente; expandir um mostra cada questão errada daquele domínio (número, enunciado, resposta do candidato, resposta correta, justificativa), sem afetar os demais acordeões nem recalcular nada; domínios sem erros mostram uma mensagem de parabéns ao expandir.

Ao final, dois botões permitem iniciar um novo simulado ou ir para o histórico. Na tela de histórico, o usuário vê todos os simulados já concluídos, do mais recente ao mais antigo, em uma lista simples (sem busca ou filtro nesta versão), e pode abrir qualquer um deles para ver o relatório completo daquele simulado específico — com o mesmo detalhe de questões incorretas, mesmo que tenha sido concluído há muito tempo. Não é possível, a partir daí, retomar a prova ou navegar pelas questões originais uma a uma — apenas ler o relatório. A prévia de simulados recentes que hoje existe na tela inicial deixa de existir: quem quiser ver simulados anteriores vai direto para a tela de histórico completa.

---

## 6. Critérios de aceite

**Finalização manual**
- Dado que o usuário está em uma prova em andamento com todas as 60 questões respondidas, quando clica em "Finalizar Simulado", então a sessão passa direto para `submitted` (sem diálogo) e o usuário é levado ao relatório calculado.
- Dado que o usuário está em uma prova em andamento com pelo menos uma questão sem resposta, quando clica em "Finalizar Simulado", então um diálogo de confirmação é exibido informando a quantidade de questões sem resposta.
- Dado que o diálogo de confirmação está aberto, quando o usuário confirma, então a sessão passa para `submitted` e o usuário é levado ao relatório calculado.
- Dado que o diálogo de confirmação está aberto, quando o usuário cancela, então a sessão permanece `in_progress`, nenhuma resposta é alterada, e o usuário continua na tela de prova.

**Finalização automática**
- Dado que o cronômetro de uma prova em andamento chega a zero, quando isso ocorre, então a sessão passa para `expired` automaticamente e o usuário é levado ao relatório calculado, sem nenhuma ação manual.

**Cálculo**
- Dado que uma sessão concluída teve 46 ou mais acertos, quando o relatório é calculado, então o status exibido é "Aprovado"; com 45 ou menos, "Reprovado".
- Dado que a sessão não existe ou ainda está `in_progress`, quando a tela de relatório é acessada diretamente, então um estado de erro claro é exibido em vez de dados parciais.

**Resumo geral**
- Dado que o relatório foi calculado, quando a tela é exibida, então status, acertos sobre total e percentual geral estão visíveis sem rolagem, em qualquer breakpoint suportado.

**Estatísticas**
- Dado que o relatório foi calculado, quando os cards são exibidos, então mostram tempo total, tempo médio por questão e contagem de acertos/erros, formatados conforme a seção de formatação.

**Desempenho por domínio**
- Dado que o simulado teve 4 domínios, quando a tabela é exibida, então cada domínio aparece com acertos, erros e percentual calculado apenas sobre suas próprias questões.

**Questões incorretas**
- Dado que o relatório foi calculado, quando a seção de revisão é exibida pela primeira vez, então todos os acordeões aparecem recolhidos.
- Dado que o usuário expande um domínio, quando isso ocorre, então apenas aquele acordeão expande, os demais mantêm seu estado, nenhum dado é recalculado, e a rolagem não salta de forma inesperada.
- Dado que um domínio não teve erros, quando expandido, então mostra a mensagem de parabéns.
- Dado que uma questão está incorreta, quando exibida, então mostra número, enunciado, resposta escolhida, resposta correta e justificativa, na ordem de exibição original durante a prova.

**Persistência e histórico**
- Dado que um relatório foi calculado e persistido, quando o usuário acessa a tela de histórico depois (mesmo após reload ou em outra sessão do navegador), então o simulado aparece na lista com seus dados corretos.
- Dado que o usuário abre um item do histórico, quando o relatório abre, então exibe o mesmo nível de detalhe (incluindo questões incorretas com enunciado e justificativa) do relatório visto logo após a conclusão — mesmo que o banco de questões tenha mudado desde então.
- Dado que não há nenhum simulado concluído, quando a tela de histórico é acessada, então um estado vazio claro é exibido, sem travar.
- Dado que a tela de histórico não tem busca/filtro nesta versão, quando o usuário a acessa, então vê a lista completa em ordem cronológica (mais recente primeiro), sem nenhum campo de busca ou filtro.

**Tela inicial**
- Dado que a prévia de simulados recentes foi removida da tela inicial, quando o usuário acessa a Home, então não vê mais o widget `ExamSummaryCard`/`RecentExamsPreview`; o acesso a simulados anteriores é feito pela tela de histórico completa.

**Indicação submitted/expired**
- Dado que um simulado foi encerrado automaticamente por tempo esgotado, quando o relatório (ou a entrada no histórico) é exibido, então uma indicação visual distingue esse caso de uma finalização manual.

**Navegação e somente leitura**
- Dado que o usuário clica em "Novo Simulado", então é levado ao fluxo de configuração de um novo simulado.
- Dado que o usuário clica em "Voltar ao Histórico", então é levado à tela de histórico completa.
- Dado que o usuário interage com qualquer elemento do relatório fora dos botões finais e cabeçalhos de acordeão, então nenhum dado persistido é alterado.

---

## 7. Decisões desta revisão / Perguntas em aberto

1. ~~Gatilho de finalização (UC3) não existia~~ — **resolvida**: esta feature inclui o botão "Finalizar Simulado" e o encerramento automático por tempo esgotado (requisitos 1–5). Sub-decisão também resolvida: finalizar com questões em branco pede confirmação (mostrando a quantidade sem resposta); finalizar automaticamente por tempo esgotado nunca pede confirmação.
2. ~~Persistência no histórico~~ — **resolvida**: o relatório completo (agregado + detalhe de questões incorretas) é persistido permanentemente via repositório (requisitos 10–12).
3. ~~Destino de "Voltar ao Histórico"~~ — **resolvida**: esta feature inclui a criação da tela de histórico completa (requisitos 21–23), como lista cronológica simples, sem busca/filtro nesta versão.
4. ~~Revisão de questões incorretas a partir do histórico~~ — **resolvida**: o relatório fica disponível para sempre com o mesmo detalhe; não é possível retomar a prova questão a questão a partir dele (fora de escopo, seção 2).
5. ~~Formato de exibição~~ — **resolvida**: percentuais com vírgula e uma casa decimal (`81,7%`); tempo total `1h37min`; tempo médio `1min37s`.
6. ~~Sessão `expired` vs `submitted`~~ — **resolvida**: o relatório deve indicar visualmente qual dos dois ocorreu (requisito 18).
7. ~~Prévia de simulados recentes na Home~~ — **resolvida**: é removida; a tela de histórico completa passa a ser o único ponto de acesso a simulados anteriores (requisito 24).
8. ~~Snapshot vs. referência por id~~ — **resolvida**: o relatório persistido guarda uma cópia própria (snapshot) de enunciado, alternativas, resposta correta e justificativa de cada questão incorreta no momento da finalização — nunca depende do JSON de questões atual (confirma o requisito 11).

_Nenhum item em aberto no momento._
