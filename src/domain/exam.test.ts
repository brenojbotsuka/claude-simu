import { describe, expect, it } from 'vitest'
import type { ExamConfig, Question } from './types'
import { EXAM_DURATION_MS, QUESTIONS_PER_THEME, generateExam } from './exam'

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

const themes = ['Fundamentos', 'Prompt', 'Seguranca', 'API']
const questionPool = themes.flatMap((theme) => makeQuestions(theme, 20))

const config: ExamConfig = {
  themeIds: themes,
  questionsPerTheme: QUESTIONS_PER_THEME,
  durationMs: EXAM_DURATION_MS,
}

describe('generateExam', () => {
  it('gera exatamente 60 questões no total', () => {
    const session = generateExam(config, questionPool)
    expect(session.questions).toHaveLength(60)
  })

  it('amostra exatamente 15 questões de cada tema selecionado', () => {
    const session = generateExam(config, questionPool)

    for (const theme of themes) {
      const countForTheme = session.questions.filter((q) => q.theme === theme).length
      expect(countForTheme).toBe(15)
    }
  })

  it('amostra sem repetir nem perder questões dentro de um mesmo tema', () => {
    const session = generateExam(config, questionPool)
    const idsForTheme = session.questions.filter((q) => q.theme === 'Fundamentos').map((q) => q.id)

    expect(new Set(idsForTheme).size).toBe(15)
  })

  it('agrupa as questões por domínio, sem intercalar domínios diferentes', () => {
    const session = generateExam(config, questionPool)

    const themesInOrder = session.questions.map((q) => q.theme)
    const firstIndexByTheme = new Map<string, number>()
    const lastIndexByTheme = new Map<string, number>()
    themesInOrder.forEach((theme, index) => {
      if (!firstIndexByTheme.has(theme)) firstIndexByTheme.set(theme, index)
      lastIndexByTheme.set(theme, index)
    })

    for (const theme of themes) {
      const first = firstIndexByTheme.get(theme)!
      const last = lastIndexByTheme.get(theme)!
      // Se o bloco do domínio é contíguo, o intervalo [first, last] tem exatamente 15 posições.
      expect(last - first + 1).toBe(QUESTIONS_PER_THEME)
    }
  })

  it('sorteia a ordem dos domínios (não é sempre a mesma entre gerações)', () => {
    const firstThemes = Array.from(
      { length: 30 },
      () => generateExam(config, questionPool).questions[0].theme,
    )

    expect(new Set(firstThemes).size).toBeGreaterThan(1)
  })

  it('sorteia a ordem das alternativas de cada questão, preservando o conjunto e a opção correta', () => {
    const session = generateExam(config, questionPool)

    for (const question of session.questions) {
      const original = questionPool.find((q) => q.id === question.id)!

      expect(question.options.map((o) => o.id).sort()).toEqual(
        original.options.map((o) => o.id).sort(),
      )
      expect(question.correctOptionId).toBe(original.correctOptionId)
      expect(question.options.some((o) => o.id === question.correctOptionId)).toBe(true)
    }
  })

  it('inicia com status in_progress e sem respostas', () => {
    const session = generateExam(config, questionPool)
    expect(session.status).toBe('in_progress')
    expect(session.answers).toEqual({})
  })

  it('inicia com a primeira questão embaralhada como atual e já visitada (é a que está em exibição)', () => {
    const session = generateExam(config, questionPool)
    expect(session.currentQuestionId).toBe(session.questions[0].id)
    expect(session.visitedQuestionIds).toEqual([session.questions[0].id])
  })

  it('define o deadline como startedAt + durationMs', () => {
    const session = generateExam(config, questionPool)
    const started = new Date(session.startedAt).getTime()
    const deadline = new Date(session.deadline).getTime()
    expect(deadline - started).toBe(EXAM_DURATION_MS)
  })
})
