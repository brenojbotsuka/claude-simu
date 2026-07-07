import { describe, expect, it } from 'vitest'
import type { ExamSession, Question } from './types'
import {
  answerQuestion,
  countUnanswered,
  finalizeSession,
  findNextUnansweredQuestionId,
  getQuestionStatus,
  groupQuestionsByTheme,
  isAnswerCorrect,
  visitQuestion,
} from './examSession'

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

function makeSession(overrides: Partial<ExamSession> = {}): ExamSession {
  const questions = overrides.questions ?? makeQuestions('Fundamentos', 3)

  return {
    id: 'session-1',
    config: { themeIds: ['Fundamentos'], questionsPerTheme: 3, durationMs: 1000 },
    questions,
    answers: {},
    status: 'in_progress',
    startedAt: '2026-01-01T00:00:00.000Z',
    deadline: '2026-01-01T02:00:00.000Z',
    currentQuestionId: questions[0].id,
    visitedQuestionIds: [],
    ...overrides,
  }
}

describe('visitQuestion', () => {
  it('marca a questão como atual e adiciona aos ids visitados', () => {
    const session = makeSession()
    const result = visitQuestion(session, 'Fundamentos-1')

    expect(result.currentQuestionId).toBe('Fundamentos-1')
    expect(result.visitedQuestionIds).toEqual(['Fundamentos-1'])
  })

  it('é idempotente ao visitar uma questão já visitada e já atual', () => {
    const session = makeSession({
      currentQuestionId: 'Fundamentos-1',
      visitedQuestionIds: ['Fundamentos-1'],
    })
    const result = visitQuestion(session, 'Fundamentos-1')

    expect(result).toBe(session)
  })

  it('não duplica o id ao revisitar uma questão já visitada, mas não atual', () => {
    const session = makeSession({
      currentQuestionId: 'Fundamentos-0',
      visitedQuestionIds: ['Fundamentos-0', 'Fundamentos-1'],
    })
    const result = visitQuestion(session, 'Fundamentos-1')

    expect(result.currentQuestionId).toBe('Fundamentos-1')
    expect(result.visitedQuestionIds).toEqual(['Fundamentos-0', 'Fundamentos-1'])
  })
})

describe('answerQuestion', () => {
  it('registra a resposta e marca a questão como visitada', () => {
    const session = makeSession()
    const result = answerQuestion(session, 'Fundamentos-1', 'opt-0')

    expect(result.answers['Fundamentos-1']).toBe('opt-0')
    expect(result.visitedQuestionIds).toContain('Fundamentos-1')
    expect(result.currentQuestionId).toBe('Fundamentos-1')
  })

  it('não altera a resposta se a questão já tinha uma registrada', () => {
    const session = makeSession({ answers: { 'Fundamentos-1': 'opt-0' } })
    const result = answerQuestion(session, 'Fundamentos-1', 'opt-1')

    expect(result).toBe(session)
    expect(result.answers['Fundamentos-1']).toBe('opt-0')
  })
})

describe('isAnswerCorrect', () => {
  const question = makeQuestions('Fundamentos', 1)[0]

  it('retorna true quando a opção escolhida é a correta', () => {
    expect(isAnswerCorrect(question, 'opt-0')).toBe(true)
  })

  it('retorna false quando a opção escolhida é incorreta', () => {
    expect(isAnswerCorrect(question, 'opt-1')).toBe(false)
  })

  it('retorna false para um id de opção inexistente', () => {
    expect(isAnswerCorrect(question, 'opt-999')).toBe(false)
  })
})

describe('getQuestionStatus', () => {
  it('retorna "unread" quando a questão nunca foi visitada nem respondida', () => {
    const session = makeSession()
    expect(getQuestionStatus(session, session.questions[1])).toBe('unread')
  })

  it('retorna "visited" quando a questão foi visitada mas não respondida', () => {
    const session = makeSession({ visitedQuestionIds: ['Fundamentos-1'] })
    expect(getQuestionStatus(session, session.questions[1])).toBe('visited')
  })

  it('retorna "correct" quando a resposta registrada é a opção correta', () => {
    const session = makeSession({ answers: { 'Fundamentos-1': 'opt-0' } })
    expect(getQuestionStatus(session, session.questions[1])).toBe('correct')
  })

  it('retorna "incorrect" quando a resposta registrada não é a opção correta', () => {
    const session = makeSession({ answers: { 'Fundamentos-1': 'opt-1' } })
    expect(getQuestionStatus(session, session.questions[1])).toBe('incorrect')
  })
})

describe('findNextUnansweredQuestionId', () => {
  it('encontra a próxima questão não respondida em ordem simples', () => {
    const session = makeSession()
    expect(findNextUnansweredQuestionId(session, 'Fundamentos-0')).toBe('Fundamentos-1')
  })

  it('dá a volta ao início quando a próxima não respondida vem antes da atual', () => {
    const session = makeSession({ answers: { 'Fundamentos-1': 'opt-0' } })
    expect(findNextUnansweredQuestionId(session, 'Fundamentos-1')).toBe('Fundamentos-2')

    const wrapSession = makeSession({
      answers: { 'Fundamentos-1': 'opt-0', 'Fundamentos-2': 'opt-0' },
    })
    expect(findNextUnansweredQuestionId(wrapSession, 'Fundamentos-2')).toBe('Fundamentos-0')
  })

  it('retorna null quando todas as questões já foram respondidas', () => {
    const session = makeSession({
      answers: {
        'Fundamentos-0': 'opt-0',
        'Fundamentos-1': 'opt-0',
        'Fundamentos-2': 'opt-0',
      },
    })
    expect(findNextUnansweredQuestionId(session, 'Fundamentos-0')).toBeNull()
  })

  it('retorna null (não a própria fromQuestionId) quando ela é a única questão não respondida', () => {
    const session = makeSession({
      answers: {
        'Fundamentos-1': 'opt-0',
        'Fundamentos-2': 'opt-0',
      },
    })
    expect(findNextUnansweredQuestionId(session, 'Fundamentos-0')).toBeNull()
  })
})

describe('countUnanswered', () => {
  it('retorna 0 quando não há questões pendentes', () => {
    const session = makeSession({
      answers: { 'Fundamentos-0': 'opt-0', 'Fundamentos-1': 'opt-0', 'Fundamentos-2': 'opt-0' },
    })
    expect(countUnanswered(session)).toBe(0)
  })

  it('retorna N quando há N questões pendentes', () => {
    const session = makeSession({ answers: { 'Fundamentos-0': 'opt-0' } })
    expect(countUnanswered(session)).toBe(2)
  })

  it('retorna o total de questões quando nenhuma foi respondida', () => {
    const session = makeSession()
    expect(countUnanswered(session)).toBe(3)
  })
})

describe('finalizeSession', () => {
  it('transiciona in_progress para submitted', () => {
    const session = makeSession({ status: 'in_progress' })
    expect(finalizeSession(session, 'submitted').status).toBe('submitted')
  })

  it('transiciona in_progress para expired', () => {
    const session = makeSession({ status: 'in_progress' })
    expect(finalizeSession(session, 'expired').status).toBe('expired')
  })

  it('é no-op se a sessão já não está in_progress', () => {
    const session = makeSession({ status: 'submitted' })
    expect(finalizeSession(session, 'expired')).toBe(session)
  })
})

describe('groupQuestionsByTheme', () => {
  it('agrupa preservando a ordem de primeira aparição do tema', () => {
    const questions = [
      ...makeQuestions('Fundamentos', 15),
      ...makeQuestions('Prompt', 15),
      ...makeQuestions('Seguranca', 15),
      ...makeQuestions('API', 15),
    ]
    const session = makeSession({ questions, currentQuestionId: questions[0].id })

    const groups = groupQuestionsByTheme(session)

    expect(groups.map((g) => g.theme)).toEqual(['Fundamentos', 'Prompt', 'Seguranca', 'API'])
    for (const group of groups) {
      expect(group.questions).toHaveLength(15)
    }
  })
})
