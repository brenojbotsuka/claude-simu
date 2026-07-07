import { test, expect } from '@playwright/test'
import { EXAM_DURATION_MS, QUESTIONS_PER_THEME, generateExam } from '../src/domain/exam'
import { answerQuestion } from '../src/domain/examSession'
import { EXAM_SESSION_STORAGE_KEY_PREFIX } from '../src/repositories/LocalExamSessionRepository'
import type { ExamConfig, ExamSession, Question } from '../src/domain/types'

async function seedExamSession(
  page: import('@playwright/test').Page,
  session: ExamSession,
): Promise<void> {
  await page.addInitScript(
    ({ key, value }) => {
      window.localStorage.setItem(key, value)
    },
    { key: EXAM_SESSION_STORAGE_KEY_PREFIX + session.id, value: JSON.stringify(session) },
  )
}

async function startExamFromHome(page: import('@playwright/test').Page): Promise<void> {
  await page.goto('/')

  const cards = page.getByRole('checkbox')
  for (let i = 0; i < 4; i++) {
    await cards.nth(i).click()
  }

  await page.getByRole('button', { name: 'Iniciar simulado' }).click()
  await expect(page).toHaveURL(/\/prova\/[\w-]+/)
}

/** Lê o domínio da questão atual a partir do indicador `aria-current` no painel de progresso. */
async function getCurrentDomain(page: import('@playwright/test').Page): Promise<string> {
  const label = await page.locator('[aria-current="true"]').getAttribute('aria-label')
  return label!.split(',')[0].trim()
}

test('fluxo feliz: responde uma questão, vê o feedback e avança para a próxima não respondida', async ({
  page,
}) => {
  await startExamFromHome(page)

  const totalQuestions = 4 * QUESTIONS_PER_THEME
  await expect(page.getByText(`Questão 1/${totalQuestions}`)).toBeVisible()

  const firstPrompt = await page.getByRole('heading', { level: 2 }).last().textContent()

  await page.getByRole('radio').first().click()
  await expect(
    page.locator('[data-slot="badge"]').filter({ hasText: /^(Correta|Incorreta)$/ }),
  ).toBeVisible()

  await page.getByRole('button', { name: /Próxima questão não respondida/ }).click()

  await expect(page.getByText(`Questão 1/${totalQuestions}`)).not.toBeVisible()
  const secondPrompt = await page.getByRole('heading', { level: 2 }).last().textContent()
  expect(secondPrompt).not.toBe(firstPrompt)
})

test('responde e avança usando apenas o teclado', async ({ page }) => {
  await startExamFromHome(page)
  await expect(page.getByText(/^Questão \d+\/\d+$/)).toBeVisible()

  const promptBeforeAdvance = await page.getByRole('heading', { level: 2 }).last().textContent()

  await page.getByRole('radio').first().focus()
  await page.keyboard.press('Space')
  await expect(
    page.locator('[data-slot="badge"]').filter({ hasText: /^(Correta|Incorreta)$/ }),
  ).toBeVisible()

  await page.getByRole('button', { name: /Próxima questão não respondida/ }).focus()
  await page.keyboard.press('Enter')

  const promptAfterAdvance = await page.getByRole('heading', { level: 2 }).last().textContent()
  expect(promptAfterAdvance).not.toBe(promptBeforeAdvance)
})

test('reload no meio da prova preserva respostas e a questão atual', async ({ page }) => {
  await startExamFromHome(page)
  await expect(page.getByText(/^Questão \d+\/\d+$/)).toBeVisible()

  const promptBeforeReload = await page.getByRole('heading', { level: 2 }).last().textContent()
  await page.getByRole('radio').first().click()
  await expect(
    page.locator('[data-slot="badge"]').filter({ hasText: /^(Correta|Incorreta)$/ }),
  ).toBeVisible()

  await page.reload()
  await expect(page.getByText(/^Questão \d+\/\d+$/)).toBeVisible()

  const promptAfterReload = await page.getByRole('heading', { level: 2 }).last().textContent()
  expect(promptAfterReload).toBe(promptBeforeReload)
  await expect(
    page.locator('[data-slot="badge"]').filter({ hasText: /^(Correta|Incorreta)$/ }),
  ).toBeVisible()
})

test('acessar uma sessão inexistente mostra o estado de erro', async ({ page }) => {
  await page.goto('/prova/sessao-que-nao-existe')

  await expect(page.getByText('Simulado não encontrado')).toBeVisible()
  await page.getByRole('link', { name: 'Voltar à tela inicial' }).click()
  await expect(page).toHaveURL('/')
})

test('quando todas as questões já foram respondidas, o controle de avançar vira "Ver resultado" habilitado', async ({
  page,
}) => {
  const theme = 'Tema de Teste'
  const questions: Question[] = Array.from({ length: 2 }, (_, index) => ({
    id: `q-${index}`,
    theme,
    prompt: `Pergunta de teste ${index}`,
    options: [
      { id: 'opt-0', text: 'A' },
      { id: 'opt-1', text: 'B' },
    ],
    correctOptionId: 'opt-0',
    justification: 'Justificativa de teste.',
  }))

  const config: ExamConfig = {
    themeIds: [theme],
    questionsPerTheme: 2,
    durationMs: EXAM_DURATION_MS,
  }

  let session = generateExam(config, questions)
  for (const question of session.questions) {
    session = answerQuestion(session, question.id, question.correctOptionId)
  }

  await seedExamSession(page, session)
  await page.goto(`/prova/${session.id}`)

  const viewResultButton = page.getByRole('button', { name: 'Ver resultado' })
  await expect(viewResultButton).toBeVisible()
  await expect(viewResultButton).toBeEnabled()
})

test('clicar em "Ver resultado" após responder a última questão pendente finaliza e navega para o relatório', async ({
  page,
}) => {
  const theme = 'Tema de Teste'
  const questions: Question[] = Array.from({ length: 2 }, (_, index) => ({
    id: `q-${index}`,
    theme,
    prompt: `Pergunta de teste ${index}`,
    options: [
      { id: 'opt-0', text: 'A' },
      { id: 'opt-1', text: 'B' },
    ],
    correctOptionId: 'opt-0',
    justification: 'Justificativa de teste.',
  }))

  const config: ExamConfig = {
    themeIds: [theme],
    questionsPerTheme: 2,
    durationMs: EXAM_DURATION_MS,
  }

  // Deixa apenas a última questão sem resposta, com ela como questão atual.
  let session = generateExam(config, questions)
  session = answerQuestion(session, session.questions[0].id, session.questions[0].correctOptionId)
  session = { ...session, currentQuestionId: session.questions[1].id }

  await seedExamSession(page, session)
  await page.goto(`/prova/${session.id}`)

  await page.getByRole('radio').first().click()

  const viewResultButton = page.getByRole('button', { name: 'Ver resultado' })
  await expect(viewResultButton).toBeEnabled()
  await viewResultButton.click()

  await expect(page).toHaveURL(/\/relatorio\/[\w-]+/)
  await expect(page.getByText(/^(Aprovado|Reprovado)$/)).toBeVisible()
})

test('a navegação global fica oculta durante a prova e o brand leva de volta ao Início', async ({
  page,
}) => {
  await startExamFromHome(page)
  await expect(page.getByText(/^Questão \d+\/\d+$/)).toBeVisible()

  await expect(page.getByRole('link', { name: 'Início' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Banco de Questões' })).toHaveCount(0)

  await page.getByRole('link', { name: 'Simulados' }).click()

  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: 'Início' })).toBeVisible()
})

test('avança em sequência dentro do mesmo domínio antes de passar ao próximo', async ({ page }) => {
  await startExamFromHome(page)
  await expect(page.getByText(/^Questão \d+\/\d+$/)).toBeVisible()

  const firstDomain = await getCurrentDomain(page)

  for (let i = 0; i < QUESTIONS_PER_THEME - 1; i++) {
    await page.getByRole('radio').first().click()
    await page.getByRole('button', { name: /Próxima questão não respondida/ }).click()
    await expect(
      page.locator('[data-slot="badge"]').filter({ hasText: /^(Correta|Incorreta)$/ }),
    ).toHaveCount(0)
    expect(await getCurrentDomain(page)).toBe(firstDomain)
  }

  // 15ª questão do domínio: ao responder e avançar, agora deve mudar de domínio.
  await page.getByRole('radio').first().click()
  await page.getByRole('button', { name: /Próxima questão não respondida/ }).click()
  expect(await getCurrentDomain(page)).not.toBe(firstDomain)
})

test('a ordem das alternativas de uma questão sobrevive ao reload', async ({ page }) => {
  await startExamFromHome(page)
  await expect(page.getByText(/^Questão \d+\/\d+$/)).toBeVisible()

  const optionsBefore = await page.locator('[data-slot="radio-group"] label').allTextContents()

  await page.reload()
  await expect(page.getByText(/^Questão \d+\/\d+$/)).toBeVisible()

  const optionsAfter = await page.locator('[data-slot="radio-group"] label').allTextContents()
  expect(optionsAfter).toEqual(optionsBefore)
})
