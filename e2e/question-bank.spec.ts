import { test, expect } from '@playwright/test'

test('navega da tela inicial até o Banco de Questões pela sidebar e vê os domínios com contagem', async ({
  page,
}) => {
  await page.goto('/')

  await page.getByRole('link', { name: 'Banco de Questões' }).click()

  await expect(page).toHaveURL('/banco-de-questoes')
  await expect(page.getByRole('heading', { name: 'Banco de Questões', level: 1 })).toBeVisible()
  await expect(page.getByText('329 questões em 6 domínios')).toBeVisible()
  await expect(page.getByText('Agentic Architecture')).toBeVisible()
  await expect(page.getByText('Review Patterns (CI-CD)')).toBeVisible()
})

test('abre um domínio a partir da visão geral e vê a lista de questões com a resposta correta marcada', async ({
  page,
}) => {
  await page.goto('/banco-de-questoes')

  await page.getByText('Tool Design').click()

  await expect(page).toHaveURL(/\/banco-de-questoes\/Tool%20Design/)
  await expect(page.getByRole('heading', { name: 'Tool Design', level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Questão 1', exact: true })).toBeVisible()
  // O texto "(resposta correta)" é sr-only (só para leitor de tela) — presente no
  // DOM mas não visível, então checamos anexado ao DOM, não visibilidade.
  await expect(page.getByText('(resposta correta)').first()).toBeAttached()
})

test('o item ativo da sidebar reflete a rota atual', async ({ page }) => {
  await page.goto('/')

  const inicioLink = page.getByRole('link', { name: 'Início' })
  const bancoLink = page.getByRole('link', { name: 'Banco de Questões' })

  await expect(inicioLink).toHaveAttribute('aria-current', 'page')
  await expect(bancoLink).not.toHaveAttribute('aria-current', 'page')

  await bancoLink.click()

  await expect(page).toHaveURL('/banco-de-questoes')
  await expect(bancoLink).toHaveAttribute('aria-current', 'page')
  await expect(inicioLink).not.toHaveAttribute('aria-current', 'page')
})

test('domínio inexistente mostra o estado "não encontrado" com link de volta', async ({ page }) => {
  await page.goto('/banco-de-questoes/dominio-que-nao-existe')

  await expect(page.getByText('Domínio não encontrado.')).toBeVisible()

  await page.getByRole('link', { name: 'Voltar ao banco de questões' }).click()

  await expect(page).toHaveURL('/banco-de-questoes')
})
