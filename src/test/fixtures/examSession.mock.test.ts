import { describe, expect, it } from 'vitest'
import { getQuestionStatus } from '@/domain/examSession'
import {
  MOCK_EXAM_THEME_IDS,
  makeFreshMockExamSession,
  makeInProgressMockExamSession,
} from './examSession.mock'

describe('examSession.mock fixture', () => {
  it('makeFreshMockExamSession gera 60 questões, 15 por cada um dos 4 temas', () => {
    const session = makeFreshMockExamSession()

    expect(session.questions).toHaveLength(60)
    for (const theme of MOCK_EXAM_THEME_IDS) {
      expect(session.questions.filter((q) => q.theme === theme)).toHaveLength(15)
    }
  })

  it('makeInProgressMockExamSession mistura questões corretas, incorretas e apenas visitadas', () => {
    const session = makeInProgressMockExamSession()
    const [first, second, third, fourth] = session.questions

    expect(getQuestionStatus(session, first)).toBe('correct')
    expect(getQuestionStatus(session, second)).toBe('incorrect')
    expect(getQuestionStatus(session, third)).toBe('visited')
    expect(getQuestionStatus(session, fourth)).toBe('visited')
  })
})
