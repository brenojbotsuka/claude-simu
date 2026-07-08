# Claude-simu

Claude-simu é um projeto front-end construído com React, TypeScript e Vite que serve como base para uma aplicação de simulação/exame. O repositório contém componentes reutilizáveis, páginas de sessão de exame, histórico, relatório e um banco de questões em `public/questoes.json`.
Este README descreve rapidamente o que é o projeto, as tecnologias usadas e como executar as tarefas mais comuns (desenvolvimento, build, testes e Storybook).

## Principais características
- Exemplo de aplicação React com TypeScript.
- Estrutura de features (ex: exam-session, exam-report, question-bank, home).
- Uso de IndexedDB (via Dexie) para persistência local.
- Testes unitários com Vitest e testes E2E com Playwright.
- Storybook para desenvolvimento isolado de componentes.

## Tecnologias e dependências
Dependências principais encontradas no projeto (veja `package.json` para a lista completa):

- React 19
- TypeScript
- Vite
- Tailwind CSS
- React Router
- @tanstack/react-query
- dexie (IndexedDB)
- zod (validação)
- zustand (state management)

Ferramentas de desenvolvimento e teste:
- Vitest (testes unitários)
- Playwright (testes E2E)
- Storybook (componentes)
- ESLint e Prettier (lint/format)

## Como executar
Observação: este projeto usa npm/yarn/pnpm de sua preferência. Os exemplos abaixo assumem npm. No Windows PowerShell, execute os comandos conforme mostrado.

1) Instalar dependências
```powershell
npm install
```

2) Rodar em modo de desenvolvimento (Vite)
```powershell
npm run dev
```

O servidor de desenvolvimento será iniciado (normalmente em http://localhost:5173). O Vite fornece HMR para desenvolvimento rápido.
3) Build de produção

```powershell
npm run build
```

Este comando executa o TypeScript build (`tsc -b`) e, em seguida, constrói os artefatos com o Vite. Para pré-visualizar o build gerado:
```powershell
npm run preview
```

4) Testes unitários

```powershell
npm test
# modo watch
npm run test:watch
```

5) Testes E2E (Playwright)

```powershell
npm run test:e2e
```

6) Storybook (desenvolvimento de componentes)

```powershell
npm run storybook
```

7) Lint e formatação

```powershell
npm run lint
npm run format
```

## Estrutura do repositório (resumo)

- `src/` - código da aplicação
  - `app/` - layout e componentes principais (TopBar, Sidebar, etc.)
  - `components/` - componentes genéricos e UI
  - `features/` - páginas e features (exam-session, question-bank, exam-report, home)
  - `lib/` - utilitários e configuração do cliente de query
  - `repositories/` - implementações de repositórios (IndexedDB, LocalStorage, JSON)
  - `test/` - setup e fixtures para testes
- `public/questoes.json` - banco de questões usado pelo repositório JSON
