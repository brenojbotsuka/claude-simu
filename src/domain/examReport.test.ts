import { describe, expect, it } from 'vitest'
import type { ExamSession, Question } from './types'
import { PASSING_SCORE, scoreExam } from './examReport'

function makeQuestions(theme: string, count: number): Question[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${theme}-${index}`,
    theme,
    prompt: `Pergunta ${index} de ${theme}`,
    options: [
      { id: 'opt-0', text: 'Alternativa A' },
      { id: 'opt-1', text: 'Alternativa B' },
    ],
    correctOptionId: 'opt-0',
    justification: `Justificativa ${index}`,
  }))
}

function makeSession(overrides: Partial<ExamSession> = {}): ExamSession {
  const questions = overrides.questions ?? makeQuestions('Fundamentos', 15)

  return {
    id: 'session-1',
    config: { themeIds: ['Fundamentos'], questionsPerTheme: 15, durationMs: 1000 },
    questions,
    answers: {},
    status: 'submitted',
    startedAt: '2026-01-01T00:00:00.000Z',
    deadline: '2026-01-01T02:00:00.000Z',
    currentQuestionId: questions[0].id,
    visitedQuestionIds: [],
    ...overrides,
  }
}

describe('scoreExam', () => {
  it('lança erro se a sessão ainda está in_progress', () => {
    const session = makeSession({ status: 'in_progress' })
    expect(() => scoreExam(session)).toThrow()
  })

  it('conta totalCorrect/totalQuestions e aprova a partir do limiar', () => {
    const questions = makeQuestions('Fundamentos', 60)
    const answers = Object.fromEntries(
      questions.slice(0, PASSING_SCORE).map((q) => [q.id, q.correctOptionId]),
    )
    const session = makeSession({ questions, answers })

    const result = scoreExam(session)

    expect(result.totalCorrect).toBe(PASSING_SCORE)
    expect(result.totalQuestions).toBe(60)
    expect(result.passed).toBe(true)
  })

  it('reprova com um acerto a menos que o limiar', () => {
    const questions = makeQuestions('Fundamentos', 60)
    const answers = Object.fromEntries(
      questions.slice(0, PASSING_SCORE - 1).map((q) => [q.id, q.correctOptionId]),
    )
    const session = makeSession({ questions, answers })

    expect(scoreExam(session).passed).toBe(false)
  })

  it('calcula themeScores corretos para múltiplos domínios', () => {
    const questions = [
      ...makeQuestions('Fundamentos', 15),
      ...makeQuestions('Prompt', 15),
      ...makeQuestions('Seguranca', 15),
      ...makeQuestions('API', 15),
    ]
    const answers: Record<string, string> = {}
    for (const q of questions.filter((q) => q.theme === 'Fundamentos')) {
      answers[q.id] = q.correctOptionId
    }
    for (const q of questions.filter((q) => q.theme === 'Prompt').slice(0, 5)) {
      answers[q.id] = q.correctOptionId
    }
    const session = makeSession({ questions, answers })

    const result = scoreExam(session)

    expect(result.themeScores).toEqual([
      { theme: 'Fundamentos', correct: 15, total: 15 },
      { theme: 'Prompt', correct: 5, total: 15 },
      { theme: 'Seguranca', correct: 0, total: 15 },
      { theme: 'API', correct: 0, total: 15 },
    ])
  })

  it('durationMs é a diferença entre startedAt e o momento do cálculo', () => {
    const startedAt = new Date(Date.now() - 5000).toISOString()
    const session = makeSession({ startedAt })

    const result = scoreExam(session)

    expect(result.durationMs).toBeGreaterThanOrEqual(5000)
    expect(result.durationMs).toBeLessThan(6000)
  })

  it('incorrectQuestions inclui erradas e sem resposta, na ordem original, com order 1-based', () => {
    const questions = makeQuestions('Fundamentos', 3)
    const session = makeSession({
      questions,
      answers: { 'Fundamentos-0': 'opt-0', 'Fundamentos-1': 'opt-1' },
    })

    const result = scoreExam(session)

    expect(result.incorrectQuestions).toHaveLength(2)
    expect(result.incorrectQuestions[0]).toMatchObject({
      questionId: 'Fundamentos-1',
      order: 2,
      chosenOptionText: 'Alternativa B',
      correctOptionText: 'Alternativa A',
    })
    expect(result.incorrectQuestions[1]).toMatchObject({
      questionId: 'Fundamentos-2',
      order: 3,
      chosenOptionText: '',
      correctOptionText: 'Alternativa A',
    })
  })

  it('endReason reflete o status da sessão encerrada', () => {
    const session = makeSession({ status: 'expired' })
    expect(scoreExam(session).endReason).toBe('expired')
  })
})
