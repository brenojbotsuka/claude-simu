# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado do repositório

Scaffold Vite + React + TS + Tailwind v4 + shadcn/ui (skin RetroUI) + Zustand + TanStack Query + React Router + Vitest/Testing Library + Storybook (+ addon-a11y) + Playwright já existe. Primeira feature implementada: `tela-inicial` (specs em `.sdd/tela-inicial/`).

Comandos (`package.json`):
- `npm run dev` — servidor de desenvolvimento Vite.
- `npm run build` — typecheck (`tsc -b`) + build de produção.
- `npm run lint` — ESLint.
- `npm run format` — Prettier (write).
- `npm run test` / `npm run test:watch` — Vitest (unit + a11y de stories via `--project=storybook`; rodar um arquivo único: `npx vitest run caminho/arquivo.test.ts`).
- `npm run storybook` / `npm run build-storybook` — Storybook dev/build.
- `npm run test:e2e` — Playwright (`e2e/*.spec.ts`; sobe o dev server automaticamente).

Fonte de dados atual: `public/questions.sample.json` é um JSON **placeholder** (conteúdo genérico, não é o banco real da Certificação Anthropic), servido via fetch por `src/repositories/instances.ts`. Trocar pelo conteúdo real ou pela API Python é só trocar essa função.

## O projeto

Gerador de simulados para a **Certificação Anthropic**. O usuário escolhe 4 de 6 temas, responde 60 questões (15 por tema) em até 2 horas, e recebe resultado com aprovação/reprovação.

- Frontend primeiro; backend em Python vem depois.
- Critério de aprovação: **≥ 46 acertos de 60 → Aprovado** (nota de corte ≈ 76,7%).
- Geração do simulado é **client-side por ora** (ADR-0002), e a troca futura para a API Python não deve exigir mudanças na UI — daí a ênfase em desacoplamento abaixo.

Documento fonte de todas as decisões: [docs/decisoes-do-projeto.md](docs/decisoes-do-projeto.md). Consulte-o para o detalhe completo; este arquivo resume apenas o que é operacionalmente relevante para escrever código.

## Stack

React + TypeScript + Vite · Tailwind + shadcn/ui + RetroUI · Zustand · TanStack Query · React Hook Form + Zod · React Router · Vitest + Testing Library + Playwright · ESLint + Prettier · Storybook (+ `@storybook/addon-a11y`) · TSDoc/TypeDoc.

## Arquitetura

**Princípio central: domínio puro desacoplado da UI**, acessando dados através de uma interface de repositório (contrato-first). Isso já foi validado uma vez no projeto (permitiu trocar de design system a custo quase zero) e é o que vai permitir trocar dados mockados locais pela futura API Python sem tocar a UI.

Camadas:
1. **Núcleo de domínio puro**, sem framework: `generateExam`, `scoreExam`, tipos `Theme`, `Question`, `Option`, `ExamConfig`, `ExamSession` (status `in_progress | submitted | expired`), `ExamResult`. Testável isoladamente, sem UI.
2. **`QuestionBankRepository`**: interface que hoje carrega/valida um JSON local e no futuro consome a API Python — a troca não deve exigir mudanças acima dela.
3. **Features/UI**: uma tela por vez, componentes documentados no Storybook.

### Contrato de dados (JSON de questões)

Fonte da verdade: um JSON com lista de questões, cada uma com `dominio`, `questao`, `alternativas`, `resposta_correta`, `justificativa`. Os **6 temas são derivados** dos valores distintos de `dominio` (não há blueprint externo separado a manter sincronizado).

Invariantes validadas por Zod no carregamento:
- `resposta_correta` é índice **base 0** em `alternativas`, deve satisfazer `0 ≤ resposta_correta < alternativas.length`.
- Cada `dominio` precisa de **≥ 15 questões** para ser selecionável; caso contrário `generateExam` não pode montar aquele tema.
- Ao normalizar para o domínio, converter `resposta_correta` (índice) em `correctOptionId` — isso é o que permite embaralhar as alternativas na exibição sem quebrar a correção.

### Cronômetro

Armazenar o **timestamp de expiração absoluto** (deadline), nunca "tempo restante" em si — o restante é recalculado a cada render a partir do deadline, o que faz o cronômetro sobreviver a reload. Encerramento é automático ao expirar.

Para leitor de tela: anunciar apenas em limiares (30/10/5/1 min restantes), escalando `aria-live` de `polite` para `assertive` no final. Nunca anunciar a cada segundo.

## Acessibilidade e estilo

RetroUI (neubrutalism quente) tira o contraste "de graça" do design system genérico — é responsabilidade ativa do time (ADR-0003):
- Texto escuro sobre laranja/amarelo sempre (branco sobre laranja reprova AA).
- Contraste mínimo AA 4,5:1, foco visível distinto da borda de repouso, `prefers-reduced-motion` respeitado.
- Comportamento interativo dos primitivos shadcn/Radix deve ser preservado ao aplicar o skin RetroUI por cima.

Tokens visuais: fundo `#fdf3e3`, laranja `#ff5c2b`, amarelo `#ffcc33`, texto/bordas `#1a1a1a`, superfície `#ffffff`; Space Grotesk (display/corpo) + Space Mono (navegação/metadados/dados); bordas pretas 2px, sombras duras deslocadas (`4px 4px 0`), cantos 8–12px.

Responsividade mobile → desktop desde o início.

## Fluxo de desenvolvimento

Spec-Driven Development. Specs de feature ficam em `docs/specs/{feature}/{requirements,design,tasks}.md` (features complexas, ex. sessão de prova, usam `design/` como pasta em vez de `design.md`). Cada spec deve conter: wireframe ASCII, mapa de componentes (elemento → componente RetroUI + variante/props), inventário de estados (default/loading/vazio/erro/validação/desabilitado), critérios de aceite em Given/When/Then, anotações de acessibilidade, e comportamento responsivo por breakpoint.

Ordem de trabalho:
1. Documentos de planejamento (REQUIREMENTS, ARCHITECTURE, ADRs).
2. Scaffold: Vite + React + TS + Tailwind + shadcn/ui + RetroUI + ESLint/Prettier + Vitest.
3. Núcleo de domínio puro (`generateExam`, `scoreExam`) com testes — sem UI.
4. Interface `QuestionBankRepository` com dados mockados.
5. Features com componentes, uma tela por vez, documentadas em Storybook.
6. Testes E2E do fluxo completo com Playwright.
7. Trocar a implementação do repositório pela API Python quando ela existir.
