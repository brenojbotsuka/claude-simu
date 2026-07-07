---
description: Fase VALIDATE do SDD — testes, acessibilidade e revisão da feature
argument-hint: <feature-slug>
allowed-tools: Bash, Read, Grep, Glob
---

# /validate — $ARGUMENTS

Você está na fase **validate**. Confira a feature contra a spec e as regras do projeto.

Contexto: @CLAUDE.md, @.sdd/$ARGUMENTS/requirements.md, @.sdd/$ARGUMENTS/design.md, @.sdd/$ARGUMENTS/tasks.md.

## Checklist
1. **Testes**
   - Vitest (unidade do domínio) — todos passando.
   - Testing Library — cada critério **Dado/Quando/Então** do `requirements.md` tem um teste correspondente.
   - Playwright — o fluxo principal (happy path) passa.
2. **Qualidade**
   - ESLint + Prettier sem erros.
   - TSDoc presente nas funções de domínio e componentes públicos.
3. **Acessibilidade** (do CLAUDE.md)
   - Contraste AA ≥ 4.5:1 nos pares texto/fundo (checar o addon-a11y/axe no Storybook).
   - Foco visível e distinto da borda; navegação completa só por teclado.
   - `prefers-reduced-motion` respeitado.
4. **Invariantes de domínio**
   - Nota de corte em 46 (`>= 46`), regra 4-de-6, 15 por tema, deadline absoluto, `resposta_correta` normalizada por id.
5. **Revisão** — rode `/code-review` no diff e trate os achados.

## Encerramento
Atualize os checkboxes de `tasks.md`. Reporte **PASSA/FALHA** por item, com referências `arquivo:linha` nas falhas. Se tudo passar, a feature está pronta para revisão final minha.
