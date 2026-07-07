import type { Question, ThemeId, ThemeSummary } from './types'

/** Quantidade mínima de questões que um tema precisa ter para ser selecionável. */
export const MIN_QUESTIONS_PER_THEME = 15

/** Quantidade de temas que devem ser escolhidos para montar um simulado. */
export const REQUIRED_THEME_COUNT = 4

/**
 * Agrupa as questões por tema e calcula, para cada tema, quantas questões
 * existem e se ele tem questões suficientes para ser selecionável
 * (>= {@link MIN_QUESTIONS_PER_THEME}).
 *
 * A ordem dos temas no retorno segue a ordem em que aparecem em `questions`.
 */
export function deriveThemeSummaries(questions: Question[]): ThemeSummary[] {
  const countByTheme = new Map<ThemeId, number>()

  for (const question of questions) {
    countByTheme.set(question.theme, (countByTheme.get(question.theme) ?? 0) + 1)
  }

  return Array.from(countByTheme.entries()).map(([theme, questionCount]) => ({
    theme,
    questionCount,
    selectable: questionCount >= MIN_QUESTIONS_PER_THEME,
  }))
}

/**
 * Valida se uma seleção de temas pode gerar um simulado: exatamente
 * {@link REQUIRED_THEME_COUNT} temas distintos, todos selecionáveis.
 */
export function isSelectionValid(themeIds: ThemeId[], summaries: ThemeSummary[]): boolean {
  const uniqueIds = new Set(themeIds)
  if (uniqueIds.size !== REQUIRED_THEME_COUNT) return false

  const selectableThemes = new Set(
    summaries.filter((summary) => summary.selectable).map((summary) => summary.theme),
  )

  return Array.from(uniqueIds).every((id) => selectableThemes.has(id))
}
