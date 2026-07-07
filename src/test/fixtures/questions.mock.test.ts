import { describe, expect, it } from 'vitest'
import { deriveThemeSummaries } from '@/domain/theme'
import { UNDERSTAFFED_THEME, mockQuestions } from './questions.mock'

describe('questions.mock fixture', () => {
  it('cobre 6 temas, com apenas o tema propositalmente insuficiente marcado como não selecionável', () => {
    const summaries = deriveThemeSummaries(mockQuestions)

    expect(summaries).toHaveLength(6)

    const understaffed = summaries.find((s) => s.theme === UNDERSTAFFED_THEME)
    expect(understaffed?.selectable).toBe(false)

    const selectableCount = summaries.filter((s) => s.selectable).length
    expect(selectableCount).toBe(5)
  })
})
