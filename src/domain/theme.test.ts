import { describe, expect, it } from 'vitest'
import type { Question, ThemeSummary } from './types'
import { deriveThemeSummaries, isSelectionValid } from './theme'

function makeQuestions(theme: string, count: number): Question[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${theme}-${index}`,
    theme,
    prompt: `Pergunta ${index} de ${theme}`,
    options: [
      { id: 'opt-0', text: 'A' },
      { id: 'opt-1', text: 'B' },
    ],
    correctOptionId: 'opt-0',
    justification: 'porque sim',
  }))
}

describe('deriveThemeSummaries', () => {
  it('conta as questões de cada um dos 6 temas balanceados e marca todos selecionáveis', () => {
    const themes = ['A', 'B', 'C', 'D', 'E', 'F']
    const questions = themes.flatMap((theme) => makeQuestions(theme, 15))

    const summaries = deriveThemeSummaries(questions)

    expect(summaries).toHaveLength(6)
    for (const summary of summaries) {
      expect(summary.questionCount).toBe(15)
      expect(summary.selectable).toBe(true)
    }
  })

  it('marca como selecionável um tema com apenas 1 questão', () => {
    const questions = [...makeQuestions('Fundamentos', 15), ...makeQuestions('Agentes', 1)]

    const summaries = deriveThemeSummaries(questions)

    const agentes = summaries.find((summary) => summary.theme === 'Agentes')
    expect(agentes?.questionCount).toBe(1)
    expect(agentes?.selectable).toBe(true)
  })

  it('marca como não selecionável um tema com 0 questões (não aparece no resumo)', () => {
    const questions = makeQuestions('Fundamentos', 15)

    const summaries = deriveThemeSummaries(questions)

    expect(summaries.find((summary) => summary.theme === 'Agentes')).toBeUndefined()
  })

  it('retorna lista vazia quando não há questões', () => {
    expect(deriveThemeSummaries([])).toEqual([])
  })
})

describe('isSelectionValid', () => {
  const summaries: ThemeSummary[] = [
    { theme: 'A', questionCount: 15, selectable: true },
    { theme: 'B', questionCount: 15, selectable: true },
    { theme: 'C', questionCount: 15, selectable: true },
    { theme: 'D', questionCount: 15, selectable: true },
    { theme: 'E', questionCount: 15, selectable: true },
    { theme: 'F', questionCount: 10, selectable: false },
  ]

  it('rejeita seleção com 3 temas', () => {
    expect(isSelectionValid(['A', 'B', 'C'], summaries)).toBe(false)
  })

  it('aceita seleção com exatamente 4 temas selecionáveis', () => {
    expect(isSelectionValid(['A', 'B', 'C', 'D'], summaries)).toBe(true)
  })

  it('rejeita seleção com 5 temas', () => {
    expect(isSelectionValid(['A', 'B', 'C', 'D', 'E'], summaries)).toBe(false)
  })

  it('rejeita id duplicado (não conta como 4 temas distintos)', () => {
    expect(isSelectionValid(['A', 'A', 'B', 'C'], summaries)).toBe(false)
  })

  it('rejeita seleção que inclui um tema não selecionável', () => {
    expect(isSelectionValid(['A', 'B', 'C', 'F'], summaries)).toBe(false)
  })
})
