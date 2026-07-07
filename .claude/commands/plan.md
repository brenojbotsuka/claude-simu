---
description: Fase PLAN do SDD — gera .sdd/<feature>/design.md e tasks.md
argument-hint: <feature-slug>
---

# /plan — $ARGUMENTS

Você está na fase **plan**. Pré-condição: `.sdd/$ARGUMENTS/requirements.md` existe e foi aprovado. Se não existir, pare e peça para eu rodar `/specify` primeiro.

Contexto obrigatório: @docs/decisoes-do-projeto.md, @CLAUDE.md e @.sdd/$ARGUMENTS/requirements.md.

Trabalhe em **plan mode** (não escreva código de implementação nesta fase).

## Produza `.sdd/$ARGUMENTS/design.md`
- **Wireframe** low-fidelity em ASCII.
- **Mapa de componentes** — tabela: elemento da tela → componente RetroUI/shadcn + variante/props.
- **Inventário de estados** — default, loading, vazio, erro, validação, desabilitado.
- **Acessibilidade** — ordem de foco, teclado, `aria-live`, landmarks, pares de contraste.
- **Comportamento responsivo** — o que muda em cada breakpoint.
- **Toques de domínio** — quais tipos/funções de `src/domain` e quais métodos do `QuestionBankRepository` a feature usa.

## Produza `.sdd/$ARGUMENTS/tasks.md`
- Lista **ordenada** de tarefas com checkbox `- [ ]`, derivada do design.
- Cada tarefa pequena, testável e com o(s) arquivo(s) que ela cria/edita.
- Ordem padrão: domínio puro + testes → repositório/mocks → componentes + stories → fiação na tela → testes E2E.

## Encerramento
Imprima um resumo e **pare para minha revisão**. Não comece a implementar sem meu OK.
