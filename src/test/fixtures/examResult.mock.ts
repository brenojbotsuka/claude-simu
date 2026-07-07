import { scoreExam } from '@/domain/examReport'
import { answerQuestion, finalizeSession } from '@/domain/examSession'
import type { ExamResult } from '@/domain/types'
import { makeFreshMockExamSession } from './examSession.mock'

/**
 * Um `ExamResult` aprovado, com questões incorretas em pelo menos 2 domínios
 * — para uso em testes e Storybook das telas de relatório/histórico.
 */
export function makeMockExamResult(overrides: Partial<ExamResult> = {}): ExamResult {
  let session = makeFreshMockExamSession()

  session.questions.forEach((question, index) => {
    const positionInTheme = index % 15
    const shouldMiss = index < 15 ? positionInTheme === 2 : index < 30 && positionInTheme === 4
    const wrongOption = question.options.find((option) => option.id !== question.correctOptionId)
    const optionId = shouldMiss && wrongOption ? wrongOption.id : question.correctOptionId
    session = answerQuestion(session, question.id, optionId)
  })

  session = finalizeSession(session, 'submitted')

  return { ...scoreExam(session), ...overrides }
}

/** Variante de {@link makeMockExamResult} encerrada por expiração do cronômetro. */
export function makeMockExpiredExamResult(overrides: Partial<ExamResult> = {}): ExamResult {
  return makeMockExamResult({ endReason: 'expired', ...overrides })
}
