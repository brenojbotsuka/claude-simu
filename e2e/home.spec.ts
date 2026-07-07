import { test, expect } from '@playwright/test'
import { EXAM_HISTORY_STORAGE_KEY } from '../src/repositories/LocalExamHistoryRepository'
import type { ExamResult } from '../src/domain/types'

test('fluxo feliz: seleciona 4 temas e inicia o simulado', async ({ page }) => {
  await page.goto('/')

  const cards = page.getByRole('checkbox')
  await expect(cards).toHaveCount(6)

  for (let i = 0; i < 4; i++) {
    await cards.nth(i).click()
  }
  await expect(page.getByText('4 de 4 selecionados')).toBeVisible()

  const startButton = page.getByRole('button', { name: 'Iniciar simulado' })
  await expect(startButton).toBeEnabled()
  await startButton.click()

  await expect(page).toHaveURL(/\/prova\/[\w-]+/)
})

test('bloqueia a seleção de um 5º tema e libera ao desmarcar um dos 4', async ({ page }) => {
  await page.goto('/')

  // Índices 0-3 (Agentic Architecture, Claude Code Configuration, MCP
  // Integration, Prompt Engineering) e 5 (Tool Design) têm questões de
  // sobra. O índice 4 (Review Patterns (CI-CD), só 8 questões no banco
  // real) fica desabilitado permanentemente por dados insuficientes — não
  // serve para testar o bloqueio por limite, então usamos o índice 5.
  const cards = page.getByRole('checkbox')
  for (let i = 0; i < 4; i++) {
    await cards.nth(i).click()
  }

  await expect(cards.nth(5)).toHaveAttribute('aria-disabled', 'true')

  // force: true — o card está corretamente marcado aria-disabled, então o
  // Playwright recusa cliques "reais" nele; forçamos para confirmar que o
  // clique não tem efeito nenhum (onToggle não é chamado quando desabilitado).
  await cards.nth(5).click({ force: true })
  await expect(cards.nth(5)).toHaveAttribute('aria-checked', 'false')
  await expect(page.getByText('4 de 4 selecionados')).toBeVisible()

  await cards.nth(0).click()
  await expect(page.getByText('3 de 4 selecionados')).toBeVisible()
  await expect(cards.nth(5)).not.toHaveAttribute('aria-disabled', 'true')
})

test('mostra erro ao falhar o carregamento do banco de questões e permite tentar novamente', async ({
  page,
}) => {
  let requestCount = 0
  await page.route('**/questoes.json', (route) => {
    requestCount += 1
    if (requestCount === 1) {
      return route.fulfill({ status: 500, body: 'erro simulado' })
    }
    return route.continue()
  })

  await page.goto('/')

  await expect(page.getByText('Não foi possível carregar as questões')).toBeVisible()

  await page.getByRole('button', { name: 'Tentar novamente' }).click()

  await expect(page.getByRole('checkbox')).toHaveCount(6)
})

test('mostra o estado vazio de recentes quando não há histórico', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByText('Você ainda não fez nenhum simulado.')).toBeVisible()
})

test('mostra os simulados recentes salvos e navega para o histórico completo', async ({ page }) => {
  const sampleResult: ExamResult = {
    id: 'e2e-result-1',
    sessionId: 'e2e-session-1',
    completedAt: new Date().toISOString(),
    totalCorrect: 50,
    totalQuestions: 60,
    passed: true,
    themeScores: [{ theme: 'Agentic Architecture', correct: 13, total: 15 }],
    durationMs: 90 * 60 * 1000,
  }

  await page.addInitScript(
    ({ key, value }) => {
      window.localStorage.setItem(key, value)
    },
    { key: EXAM_HISTORY_STORAGE_KEY, value: JSON.stringify([sampleResult]) },
  )

  await page.goto('/')

  // No viewport padrão (desktop) a tabela fica visível e a lista de cards
  // mobile fica escondida via CSS — mas ambas existem no DOM, então
  // escopamos a busca à tabela para não colidir com o texto duplicado.
  const table = page.getByRole('table')
  await expect(table.getByText('50/60')).toBeVisible()
  await expect(table.getByText('Aprovado')).toBeVisible()

  await page.getByRole('button', { name: /Ver histórico completo/ }).click()
  await expect(page).toHaveURL('/historico')
})
