import { describe, expect, it } from 'vitest'
import { deriveThemeSummaries } from '@/domain/theme'
import { UNDERSTAFFED_THEME, mockQuestions } from './questions.mock'

describe('questions.mock fixture', () => {
  it('cobre 6 temas, todos selecionáveis (tema propositalmente com poucas questões usa padding)', () => {
    const summaries = deriveThemeSummaries(mockQuestions)

    expect(summaries).toHaveLength(6)

    const understaffed = summaries.find((s) => s.theme === UNDERSTAFFED_THEME)
    expect(understaffed?.selectable).toBe(true)
    expect(understaffed?.questionCount).toBeLessThan(15)

    const selectableCount = summaries.filter((s) => s.selectable).length
    expect(selectableCount).toBe(6)
  })
})
