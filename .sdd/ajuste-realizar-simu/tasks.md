# Tasks — Ajuste: Realizar Simulado

> Derivado de `.sdd/ajuste-realizar-simu/design.md`. Ordem: domínio puro + testes → componentes/fiação → E2E.

---

## Domínio puro + testes

- [x] 1. Reescrever `generateExam` (`src/domain/exam.ts`): sortear a ordem dos 4 domínios uma vez (`shuffle(config.themeIds)`), amostrar as 15 questões de cada domínio nessa ordem (sem re-sortear depois), sortear a ordem das `options` de cada questão uma vez, e **remover** o embaralhamento global final do array de questões. Manter `currentQuestionId`/`visitedQuestionIds` apontando para a primeira questão do array resultante.
- [x] 2. Atualizar `src/domain/exam.test.ts`: ajustar/renomear o teste "embaralha sem repetir nem perder questões dentro de um mesmo tema" e adicionar: (a) teste que as 15 questões de cada domínio aparecem **consecutivas** no array `session.questions` (sem intercalar com outro domínio); (b) teste que a ordem dos domínios varia entre chamadas (gerar múltiplas sessões e checar que nem todas têm a mesma ordem de domínios — estatístico, com N amostras); (c) teste que `options` de cada questão retornada é uma permutação do conjunto original de opções (mesmos ids/textos, possivelmente outra ordem) e que `correctOptionId` continua correspondendo a uma opção presente no array reordenado.

## Componentes + fiação

- [x] 3. Adicionar prop `showNavToggle?: boolean` (default `true`) a `TopBar` (`src/app/TopBar.tsx`): quando `false`, o botão hambúrguer não é renderizado. Transformar o brand "SIMULADOS" em `<Link to="/">` (react-router), sempre visível, em vez do `<span>` atual.
- [x] 4. Atualizar `AppShell` (`src/app/AppShell.tsx`): usar `useLocation()` para detectar se a rota atual é `/prova/:sessionId` (ex. `matchPath('/prova/:sessionId', location.pathname)`); quando for, não renderizar o `<aside>` de navegação global nem o overlay/off-canvas mobile, e passar `showNavToggle={false}` ao `TopBar`.
- [x] 5. Conferir visualmente (via Storybook, se `AppShell`/`TopBar` tiverem stories, ou via `npm run dev`) que: fora da prova, navegação global e hambúrguer continuam iguais a antes; na prova, ambos somem e o brand "SIMULADOS" navega para `/`. (Confirmado via `TopBar.stories.tsx` + os testes E2E das tarefas 6–8, que exercitam o `AppShell` real num navegador.)

## Testes E2E (Playwright)

- [x] 6. Novo teste em `e2e/exam-session.spec.ts`: iniciar simulado, verificar que os links "Início"/"Banco de Questões" **não** aparecem na tela; clicar no brand "SIMULADOS"; verificar navegação para `/` e que a navegação global volta a aparecer lá.
- [x] 7. Novo teste: responder todas as 15 questões de um domínio (usando os dados reais do banco) e confirmar que a "próxima questão não respondida" nunca pula para outro domínio antes de esgotar o atual — checar via o painel de progresso ou via o texto "Domínio atual" que a sequência segue um único domínio por vez até completá-lo.
- [x] 8. Novo teste: iniciar simulado, anotar o texto da primeira alternativa da questão atual, recarregar a página, e verificar que a ordem das alternativas dessa questão não mudou (mesmo texto na mesma posição antes e depois do reload).
