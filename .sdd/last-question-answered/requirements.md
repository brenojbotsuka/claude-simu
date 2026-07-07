# Requirements — Botão "Ver resultado" na última questão respondida

> Feature: `last-question-answered` — ajuste pontual na tela de execução do simulado (`/prova/:sessionId`, feature `realizar-simulado`, componente `QuestionPanel`).
> Fase: SPECIFY. Este documento não define UI nem código — apenas comportamento e critérios de aceite.

---

## 1. Problema / objetivo

Hoje, quando não existe mais nenhuma questão não respondida para onde avançar (`hasNextUnanswered === false`), o botão de avanço da tela de prova fica **desabilitado** com o texto "Todas as questões respondidas" — um beco sem saída: o usuário respondeu tudo mas não tem como seguir para o resultado a partir desse botão (precisa usar "Finalizar" no cabeçalho). O objetivo é que, nesse mesmo estado, o botão vire uma ação útil: "Ver resultado", que finaliza o simulado.

---

## 2. No escopo / fora do escopo

**No escopo:**
- Trocar o texto e o comportamento do botão de avanço do `QuestionPanel` quando não há próxima questão não respondida: em vez de desabilitado com "Todas as questões respondidas", exibir habilitado com "Ver resultado".
- Definir a ação do botão "Ver resultado": finalizar o simulado (mesmo fluxo de submissão já usado por "Finalizar" no cabeçalho, sem confirmação adicional, já que não há questões pendentes) e navegar para a tela de relatório do resultado.

**Fora de escopo:**
- Qualquer mudança no botão "Finalizar" do cabeçalho (continua existindo e se comportando como hoje, inclusive quando há questões não respondidas — abre o diálogo de confirmação).
- Mudar o comportamento do botão de avanço quando `hasNextUnanswered === true` (continua "Próxima questão não respondida >").
- Mudar a tela de relatório/resultado em si.
- Mudar o cronômetro ou o encerramento automático por expiração.

---

## 3. Requisitos funcionais

1. Quando a questão atualmente exibida é respondida e, como resultado, não existe mais nenhuma questão sem resposta na sessão, o botão de avanço do `QuestionPanel` deve exibir o texto "Ver resultado" em vez de "Todas as questões respondidas".
2. Nesse estado, o botão "Ver resultado" deve estar habilitado (não deve ficar `disabled`).
3. Ao clicar em "Ver resultado", o sistema deve finalizar o simulado (submissão, sem exibir o diálogo de confirmação de questões pendentes, pois não há nenhuma) e navegar o usuário para a tela de resultado/relatório daquele simulado.
4. Se, por qualquer motivo, o usuário estiver na última questão sem resposta e ainda não a tiver respondido, o botão de avanço não deve mostrar "Ver resultado" — só troca para esse estado depois que a última questão pendente é efetivamente respondida.
5. O comportamento existente para quando ainda há questão(ões) não respondida(s) — botão habilitado com "Próxima questão não respondida >", avançando para a próxima da sequência — permanece inalterado.

---

## 4. Requisitos não-funcionais

*Herdados do CLAUDE.md, com os pontos que se aplicam diretamente a este botão:*

- Contraste AA 4,5:1 mantido no novo texto/estado do botão (usa a mesma variante visual já validada do componente `Button`, agora sem o estado `disabled`).
- Foco visível: como o botão passa a ficar habilitado (antes ficava desabilitado, fora da ordem de tabulação efetiva), deve continuar alcançável e operável por teclado (Tab + Enter/Espaço) como qualquer botão habilitado do design system.
- Nenhuma mudança de layout ou responsividade é esperada — é uma troca de texto/estado no mesmo botão, no mesmo lugar da tela, em todos os breakpoints.

---

## 5. Comportamento

Enquanto houver pelo menos uma questão sem resposta na prova, o botão ao final da questão continua sendo "Próxima questão não respondida >", levando à próxima pendente na sequência do simulado.

No momento em que o usuário responde a última questão que faltava, esse mesmo botão passa a exibir "Ver resultado", já habilitado. Ao clicar nele, o simulado é finalizado imediatamente (não há questões pendentes para confirmar) e o usuário é levado à tela de resultado, com a pontuação total, o detalhamento por tema e o status de aprovação.

---

## 6. Critérios de aceite

**Transição para "Ver resultado"**
- Dado que existe pelo menos uma questão não respondida na sessão, quando o `QuestionPanel` é exibido, então o botão mostra "Próxima questão não respondida >" e está habilitado.
- Dado que o usuário responde a última questão pendente da sessão, quando a resposta é registrada, então o botão do `QuestionPanel` passa a mostrar "Ver resultado" e fica habilitado (não mais "Todas as questões respondidas" desabilitado).

**Ação do botão "Ver resultado"**
- Dado que o botão "Ver resultado" está visível, quando o usuário clica nele, então o simulado é finalizado (submetido) sem exibir diálogo de confirmação de questões pendentes.
- Dado que o simulado foi finalizado a partir do clique em "Ver resultado", quando a finalização é concluída, então o usuário é navegado para a tela de relatório/resultado daquele simulado.

**Caso de borda — última questão ainda não respondida**
- Dado que o usuário está na última questão sem resposta da sessão mas ainda não a respondeu, quando o `QuestionPanel` é exibido, então o botão não mostra "Ver resultado" (mostra o estado apropriado para questão ainda não respondida, sem opção de avanço habilitada até que ela seja respondida).

**Regressão — expiração do cronômetro**
- Dado que o cronômetro expira antes de todas as questões serem respondidas, quando a expiração ocorre, então o simulado é finalizado por esse fluxo já existente (`reason: 'expired'`), independente do texto do botão "Ver resultado"/"Próxima questão não respondida" no momento da expiração.

---

## 7. Perguntas em aberto

1. Ao clicar em "Ver resultado", a finalização deve ser tratada exatamente como um clique em "Finalizar" com zero pendências (mesmo `handleFinalizeClick` → `handleFinalize('submitted')`), ou deve chamar `handleFinalize('submitted')` diretamente, pulando a checagem de `countUnanswered`? (Funcionalmente equivalentes já que não há pendências nesse estado — pergunta é só sobre qual caminho de código reaproveitar, relevante para a fase `/plan`.)
2. Deve haver algum destaque visual (ex.: cor diferente, ícone) no botão "Ver resultado" para diferenciá-lo do botão de avanço normal, ou ele deve usar exatamente a mesma variante visual do botão "Próxima questão não respondida >"?
