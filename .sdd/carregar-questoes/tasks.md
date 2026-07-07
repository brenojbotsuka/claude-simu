# Tasks — Carregar questões

> Derivado de `.sdd/carregar-questoes/design/design.md`. Ordem: domínio puro + testes → repositório/mocks → componentes + stories → fiação na tela → E2E.

**Pré-requisito:** o arquivo completo de 329 questões precisa ser fornecido novamente nesta fase (não foi persistido por extenso durante o `/plan` — ver design.md §0.4) e ter o encoding UTF-8 do campo `justificativa` corrigido antes da tarefa 4.

---

## Domínio puro + testes

- [x] 1. Confirmar que os tipos existentes (`Question`, `ThemeSummary`, `ThemeId`) cobrem o caso sem alteração — não é esperado nenhum tipo novo. Se surgir necessidade durante a implementação, registrar aqui antes de adicionar.

## Repositório / mocks

- [x] 2. Ajustar `RawQuestionListSchema`/`JsonQuestionBankRepository` (`src/repositories/JsonQuestionBankRepository.ts`) para validar o formato real `{ total_questoes: number, questoes: RawQuestion[] }` em vez de uma lista solta. Testes: objeto válido normaliza corretamente; `questoes` ausente ou não-array falha a validação.
- [x] 3. (Opcional, decisão em aberto — design.md §7) Validar `total_questoes` contra `questoes.length`, tratando divergência como erro de carregamento.
- [x] 4. Corrigir o encoding UTF-8 do arquivo real de questões (campo `justificativa` corrompido) e salvá-lo como fonte de dados de produção, substituindo `public/questions.sample.json` como fonte usada por `src/repositories/instances.ts`. **Nota:** o arquivo salvo em disco (`.sdd/carregar-questoes/design/questoes_simulado.json`) já veio com o encoding correto — o mojibake era só um artefato de como o conteúdo tinha sido colado na conversa antes. Arquivo copiado para `public/questoes.json`; validação automática confirmou 329/329 questões, 0 respostas fora do intervalo, 0 mojibake residual. **Achado:** o domínio real "Review Patterns (CI-CD)" tem só 8 questões (< 15), então fica permanentemente indisponível para seleção — os outros 5 domínios têm de 31 a 122 questões.
- [x] 5. Adicionar a dependência `dexie` ao projeto.
- [x] 6. Criar `IndexedDbQuestionBankRepository` (`src/repositories/IndexedDbQuestionBankRepository.ts`): schema Dexie com tabela `questions` indexada por `theme`; no primeiro acesso, popula (seed) a partir do arquivo real validado/normalizado; nos acessos seguintes, lê direto do IndexedDB. Testes: seed ocorre só uma vez; leitura subsequente não refaz fetch/parse; erro de seed propaga o mesmo contrato de erro já usado pela tela inicial.
- [x] 7. Atualizar `createQuestionBankRepository()` em `src/repositories/instances.ts` para retornar `IndexedDbQuestionBankRepository` no lugar de `JsonQuestionBankRepository` (a interface `QuestionBankRepository` não muda — nenhuma tela acima precisa saber da troca).
- [x] 8. Atualizar a fixture de testes (`src/test/fixtures/questions.mock.ts`) e os testes existentes que dependiam do formato antigo (lista solta), se necessário. (Já coberto nas tarefas 2-4: `JsonQuestionBankRepository.test.ts` atualizado para o formato objeto; `questions.mock.ts` não dependia do wrapper, só um comentário foi corrigido.)

## Componentes + stories

- [x] 9. Componente `AppShell` (`src/app/AppShell.tsx`): compõe `SidebarNav` + `TopBar` ao redor de `<Outlet />` do React Router.
- [x] 10. Componente `SidebarNav` (`src/app/SidebarNav.tsx`): itens Início e Banco de Questões (funcionais, `aria-current` no ativo); Histórico/Configurações (desabilitados, "em breve"). Story cobrindo cada item ativo.
- [x] 11. Componente `TopBar` (`src/app/TopBar.tsx`): busca, notificações e perfil — todos visuais/desabilitados nesta feature. Story default.
- [x] 12. Componente `QuestionBankOverview` (`src/features/question-bank/components/QuestionBankOverview.tsx`): lista os 6 domínios com contagem real, cada um linkando para o detalhe. Estados: loading, erro, carregado. Stories para os 3 estados.
- [x] 13. Componente `QuestionBankDomainDetail` (`src/features/question-bank/components/QuestionBankDomainDetail.tsx`): lista as questões de um domínio (enunciado, alternativas, id da correta marcado com texto acessível, justificativa). Estados: loading, erro, domínio inexistente, carregado. Stories para os 4 estados.

## Fiação na tela

- [x] 14. Adicionar rotas no React Router (`src/App.tsx`): `/banco-de-questoes` (overview) e `/banco-de-questoes/:domain` (detalhe); envolver a rota `/` (HomePage) e as novas rotas em `AppShell`.
- [x] 15. Conectar `QuestionBankOverview`/`QuestionBankDomainDetail` ao `QuestionBankRepository` via TanStack Query (reaproveitando o padrão já usado em `HomePage`).
- [x] 16. Aplicar as anotações de acessibilidade do design (landmarks `nav`/`main`, `aria-current`, foco, breadcrumb) no `AppShell` e nas novas telas. Validado com scan axe-core em 6 cenários (home, limite de seleção, overview do banco, detalhe de domínio, domínio inexistente, menu mobile aberto) — 0 violações.
- [x] 17. Ajustar responsivo: sidebar vira menu off-canvas abaixo do breakpoint `lg`; grade de domínios responsiva na visão geral. (Visão geral implementada como lista de coluna única em todos os breakpoints — conteúdo textual, sem necessidade de grade multi-coluna; validado visualmente em mobile 375px.)

## Testes E2E (Playwright)

- [x] 18. Fluxo: da tela inicial, navegar pela sidebar até o Banco de Questões, ver os 6 domínios com contagem.
- [x] 19. Fluxo: abrir um domínio a partir da visão geral e ver a lista de questões daquele domínio, com a alternativa correta marcada.
- [x] 20. Item ativo da sidebar reflete a rota atual (`aria-current`) ao navegar entre Início e Banco de Questões.
- [x] 21. Acessar `/banco-de-questoes/:domain` com um domínio inexistente mostra o estado "domínio não encontrado" com link de volta.
