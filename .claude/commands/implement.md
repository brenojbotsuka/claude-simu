---
description: Fase IMPLEMENT do SDD — implementa a feature seguindo tasks.md
argument-hint: <feature-slug>
---

# /implement — $ARGUMENTS

Você está na fase **implement**. Pré-condição: `.sdd/$ARGUMENTS/design.md` e `.sdd/$ARGUMENTS/tasks.md` existem e foram aprovados. Se faltar algum, pare e peça o `/plan`.

Contexto obrigatório: @CLAUDE.md, @.sdd/$ARGUMENTS/design.md e @.sdd/$ARGUMENTS/tasks.md.

## Regras
1. Trabalhe as tarefas de `tasks.md` **em ordem**, uma de cada vez. Ao concluir uma, marque `- [x]` no arquivo.
2. Siga o CLAUDE.md **à risca**: stack travada, `src/domain` puro, acesso a dados só via `QuestionBankRepository`, regras de a11y, invariantes de domínio.
3. Escreva **TSDoc** nas funções de domínio e componentes públicos conforme você os cria.
4. Após cada tarefa, rode lint e os testes relacionados; não avance com testes quebrados.
5. **Não invente escopo** além do `tasks.md`. Se descobrir uma lacuna, anote em "Perguntas em aberto" e pergunte — não improvise.
6. Componentes: use os primitivos shadcn/Radix por baixo e o RetroUI como pele; crie a story de Storybook junto.

## Encerramento
Liste as tarefas concluídas e as pendentes, e aponte qualquer decisão que precise de mim. Em seguida sugira rodar `/validate`.
