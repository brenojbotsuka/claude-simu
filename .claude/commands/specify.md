---
description: Fase SPECIFY do SDD — gera .sdd/<feature>/requirements.md
argument-hint: <feature-slug> — descrição curta da feature
---

# /specify — $ARGUMENTS

Você está na fase **specify** do Spec-Driven Development. Objetivo: produzir **apenas** o `requirements.md` da feature. **Não** desenhe UI e **não** escreva código.

Contexto obrigatório: @docs/decisoes-do-projeto.md e @CLAUDE.md.

## Passos
1. Derive um `<feature-slug>` em kebab-case a partir de $ARGUMENTS.
2. Se já existir `.sdd/<feature-slug>/requirements.md`, leia e proponha uma revisão em vez de sobrescrever.
3. Crie `.sdd/<feature-slug>/requirements.md` com estas seções:
   - **Problema / objetivo** — o que esta feature resolve, em 2–3 frases.
   - **No escopo / fora do escopo** — limites explícitos.
   - **Requisitos funcionais** — lista numerada, testável.
   - **Requisitos não-funcionais** — acessibilidade e responsividade que se aplicam aqui (herde as regras do CLAUDE.md).
   - **Comportamento** — o que o usuário vê e faz, em prosa.
   - **Critérios de aceite** — em formato **Dado / Quando / Então**, cobrindo caminhos felizes, estados vazios e erros.
   - **Perguntas em aberto** — o que precisa de decisão minha.
4. Respeite os invariantes de domínio do CLAUDE.md (regra dos 4-de-6, nota de corte 46, cronômetro, contrato do JSON).

## Encerramento
Termine imprimindo um resumo e **pare para minha revisão**. Não avance para `/plan` sem meu OK.
