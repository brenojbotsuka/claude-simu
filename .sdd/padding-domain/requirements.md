# Requirements — Padding de domínio

> Feature: `padding-domain` — permitir que um domínio selecionado com menos de 15 questões no banco ainda componha uma seção completa de 15 no simulado, completando a diferença com questões emprestadas de outro domínio também selecionado.
> Fase: SPECIFY. Este documento não define UI nem código — apenas comportamento e critérios de aceite.

---

## 1. Problema / objetivo

Hoje, `.sdd/tela-inicial/requirements.md` (item 5) define que um domínio com menos de 15 questões no banco fica **indisponível para seleção**. Com o banco real (`carregar-questoes`), isso já se manifesta: *Review Patterns (CI-CD)* tem apenas 8 questões, e por essa regra nunca poderia ser um dos 4 domínios escolhidos pelo candidato — mesmo que ele exista e seja relevante para a prova.

Esta feature substitui essa restrição por um mecanismo de **padding**: um domínio selecionado com menos de 15 questões próprias tem sua seção completada com questões de outro domínio também selecionado (escolhido aleatoriamente entre os demais), até atingir 15. Isso permite que o candidato pratique todos os domínios da certificação, inclusive os que têm banco de questões menor, sem violar o formato de 60 questões / 15 por domínio.

---

## 2. No escopo / fora do escopo

**No escopo:**

- Alterar a regra de disponibilidade de domínio na tela inicial: um domínio deixa de ficar indisponível apenas por ter menos de 15 questões — ele só fica indisponível se não houver como completar 15 questões para sua seção mesmo somando com um domínio doador (ver requisitos funcionais e perguntas em aberto sobre o limite mínimo).
- A lógica de padding em si: quando o domínio de uma seção tem menos de 15 questões próprias, sortear 1 domínio doador entre os outros domínios selecionados pelo candidato (nunca um domínio fora da seleção do candidato) e completar a seção com questões desse doador até atingir 15.
- Garantir que as questões emprestadas não sejam re-sorteadas/duplicadas na seção própria do domínio doador (ver requisito funcional 6).
- Marcar, no modelo de domínio, quais questões de uma seção são "próprias" do domínio e quais são "emprestadas" de outro — informação necessária para a UI indicar isso ao candidato (consumida por outra feature, ex. `realizar-simulado`, que decide como exibir).
- Atualizar `docs/decisoes-do-projeto.md` e `.sdd/tela-inicial/requirements.md` para refletir a nova regra (a decisão anterior de "domínio com <15 questões é indisponível" está sendo revista aqui).

**Fora do escopo:**

- Mudar a UI da tela inicial (cards de tema, texto de indisponibilidade) — isso é responsabilidade do `/plan` desta feature ou de um ajuste em `tela-inicial`.
- Mudar a UI da tela de prova (painel de progresso, indicação de questão emprestada) — isso é responsabilidade de `realizar-simulado`/`ajuste-realizar-simu`; aqui só entra o que o domínio expõe como dado.
- Padding em cascata (doador que também precisa de padding) além do necessário para viabilizar a seleção — ver pergunta em aberto 1.
- Qualquer mudança no critério de aprovação (46/60), no cronômetro ou no contrato de carregamento do JSON — não afetados por esta feature.
- Persistir estatísticas de quantas vezes um domínio foi usado como doador ao longo do tempo.

---

## 3. Requisitos funcionais

1. Ao montar a seção de um domínio selecionado que tenha **menos de 15 questões próprias** no banco, o sistema deve completar a seção com questões adicionais até atingir 15, em vez de recusar a seleção desse domínio.
2. As questões adicionais devem vir de **exatamente 1 domínio doador**, sorteado aleatoriamente entre os **outros domínios selecionados** pelo candidato para aquele simulado (nunca um domínio que o candidato não escolheu).
3. A quantidade de questões emprestadas do doador deve ser exatamente a diferença entre 15 e o número de questões próprias disponíveis do domínio (ex.: domínio com 8 questões próprias → 7 questões emprestadas).
4. As questões emprestadas do doador devem ser sorteadas aleatoriamente dentre as questões do doador, sem repetição dentro da seção.
5. Cada questão de uma seção de 15 deve ser identificável, no modelo de domínio (`ExamSession` ou estrutura equivalente), como pertencente ao seu domínio de origem (o domínio "próprio" da questão) — necessário para que a UI, se quiser, indique que uma questão veio de outro domínio.
6. Uma questão usada como padding em uma seção **não pode ser removida do pool do domínio doador** para a montagem da própria seção do doador — ou seja, é permitido (e esperado) que a mesma questão apareça na seção do domínio para o qual ela foi emprestada e, potencialmente, não apareça de novo na seção original do doador se ele também sortear aleatoriamente 15 das suas questões (sem exigir exclusão mútua entre as duas seções).
7. Um domínio só continua indisponível para seleção na tela inicial se, mesmo com padding, não for possível montar 15 questões — ver pergunta em aberto 1 sobre qual é essa condição exatamente (ex.: domínio com 0 questões).
8. Se o domínio sorteado como doador não tiver questões suficientes para cobrir sua própria seção de 15 **e** o padding do domínio menor, o sistema deve sortear novamente outro doador entre os candidatos restantes (nunca deixar a seção com menos de 15 questões).
9. A escolha do domínio doador deve ser re-sorteada a cada geração de simulado (não fixa por domínio) — mesma filosofia de aleatoriedade já usada em `generateExam` para a amostragem de questões.
10. `generateExam` deve continuar recebendo exatamente 4 domínios e produzindo exatamente 60 questões (15 por domínio), agora com a lógica de padding embutida — nenhuma mudança na assinatura pública percebida pela UI além do necessário para expor a origem da questão (requisito 5).

---

## 4. Requisitos não-funcionais

- **Testabilidade:** a lógica de padding pertence ao núcleo de domínio (`generateExam`), deve ser pura e testável isoladamente, sem UI — consistente com o princípio de domínio puro já adotado no projeto (CLAUDE.md, seção Arquitetura).
- **Desacoplamento:** a UI da tela inicial não deve conter a regra de "quando um domínio precisa de padding" nem "de onde vêm as questões emprestadas" — ela apenas consome o resultado de `generateExam` e, se aplicável, a informação de origem por questão (requisito funcional 5).
- **Acessibilidade:** se a tela inicial deixar de desabilitar domínios com menos de 15 questões, o texto explicativo que hoje indica indisponibilidade (`.sdd/tela-inicial/requirements.md`, critério de aceite sobre domínio indisponível) precisa ser revisto para não induzir o candidato a erro — tratado no `/plan` desta feature, mas sinalizado aqui porque é uma mudança de comportamento visível.
- **Determinismo testável:** apesar de a escolha do doador e das questões emprestadas ser aleatória em produção, a função de geração deve aceitar ser testada com uma fonte de aleatoriedade controlável (mesma abordagem, se já existente, usada para testar a amostragem de `generateExam` hoje).

---

## 5. Comportamento

Na tela inicial, o candidato escolhe 4 dos 6 domínios. Um domínio com poucas questões no banco (ex.: *Review Patterns (CI-CD)*, com 8) deixa de aparecer bloqueado só por esse motivo — ele pode ser escolhido normalmente, junto com os outros 3.

Ao gerar o simulado, para cada domínio selecionado o sistema verifica quantas questões próprias existem. Se houver 15 ou mais, a seção é sorteada normalmente, como já acontece hoje. Se houver menos de 15 (caso de *Review Patterns*, com 8), o sistema sorteia 1 dos outros 3 domínios selecionados como doador (ex.: *Tool Design*), pega as 8 questões próprias de *Review Patterns*, soma 7 questões sorteadas aleatoriamente de *Tool Design*, e monta a seção de 15 questões de *Review Patterns* com esse total — sem afetar a seção própria de *Tool Design*, que continua sendo sorteada com suas próprias 15 questões (ou passando pelo mesmo mecanismo de padding, se ela também precisar).

O candidato responde as 60 questões normalmente. Internamente, cada questão carrega a informação de qual domínio ela pertence de fato — o que permite, no futuro, indicar na tela de prova que uma questão da seção "Review Patterns" veio originalmente do banco de "Tool Design", caso o produto queira tornar isso visível.

---

## 6. Critérios de aceite

**Seleção de domínio com padding**

- Dado um domínio selecionável com 8 questões próprias no banco, quando o candidato o seleciona como 1 dos 4 domínios, então a seleção é aceita normalmente (sem bloqueio por quantidade insuficiente).
- Dado um domínio com 15 ou mais questões próprias, quando o simulado é gerado, então sua seção é montada exclusivamente com questões próprias, sem padding (comportamento inalterado em relação ao existente).

**Geração da seção com padding**

- Dado um domínio selecionado com 8 questões próprias e 3 outros domínios selecionados (cada um com 15+ questões disponíveis), quando `generateExam` monta a seção desse domínio, então a seção final tem exatamente 15 questões: as 8 próprias mais 7 sorteadas de exatamente 1 dos outros 3 domínios selecionados.
- Dado que o domínio sorteado como doador tem questões suficientes, quando a seção é montada, então nenhuma questão aparece duas vezes dentro da mesma seção de 15.
- Dado 4 domínios selecionados, sendo 1 deles com menos de 15 questões próprias, quando o simulado completo é gerado, então o total de questões do simulado continua sendo exatamente 60 (15 por domínio selecionado).
- Dado que o mesmo simulado é gerado múltiplas vezes com o mesmo conjunto de 4 domínios, quando se observa o domínio doador escolhido a cada geração, então ele pode variar entre as gerações (sorteio não fixo).

**Doador insuficiente**

- Dado um domínio com menos de 15 questões próprias selecionado, e o doador sorteado por acaso não tem questões suficientes para cobrir sua própria seção de 15 mais o padding necessário, quando `generateExam` tenta montar a seção, então o sistema tenta outro domínio doador entre os restantes selecionados, sem deixar a seção final com menos de 15 questões.

**Indisponibilidade residual**

- Dado um domínio sem nenhuma questão no banco (0 questões), quando a tela inicial é exibida, então esse domínio continua indisponível para seleção, pois nenhum padding resolve a ausência total de questões próprias — ver pergunta em aberto 1 para o limite exato desse caso.

---

## 7. Perguntas em aberto — resolvidas (2026-07-07)

1. **Limite mínimo de questões próprias.** ✅ Sem piso mínimo: só bloqueia com **0 questões próprias**. Um domínio com 1+ questão própria é selecionável, mesmo que a seção fique quase inteiramente de padding.
2. **Padding em cascata.** ✅ Doador pequeno (com < 15 questões próprias) **é elegível**. Se não tiver questões suficientes para cobrir sua própria seção + o padding necessário, aplica-se o requisito funcional 8 (re-sortear outro doador entre os restantes selecionados).
3. **Exibição da origem / atribuição no resultado.** ✅ A questão emprestada conta, no detalhamento por tema do `ExamResult`, para o **domínio de exibição** (onde apareceu na seção montada), não para o domínio de origem. A exibição visual da origem ao candidato (etiqueta "questão de Tool Design") fica como decisão de UI a critério do `/plan` desta feature ou de `realizar-simulado` — o dado de origem é exposto no modelo (requisito 5), mas o resultado pontua pelo domínio de exibição.
4. **Múltiplos domínios pequenos.** ✅ Cada domínio pequeno sorteia seu doador **independentemente**; é permitido que o mesmo domínio saudável seja doador de mais de um domínio pequeno simultaneamente.
5. **Contagem exibida na tela inicial.** Fica para decisão de UI no `/plan` desta feature (não bloqueia o núcleo de domínio).

---

_Perguntas em aberto resolvidas — pronto para `/plan`._
