import { EXAM_DURATION_MS, QUESTIONS_PER_THEME, generateExam } from '@/domain/exam'
import { answerQuestion, isAnswerCorrect, visitQuestion } from '@/domain/examSession'
import type { ExamConfig, ExamSession } from '@/domain/types'
import { mockQuestions, SELECTABLE_THEMES } from './questions.mock'

/** Os 4 temas usados pela sessão de exemplo (subconjunto dos temas selecionáveis da fixture de questões). */
export const MOCK_EXAM_THEME_IDS = SELECTABLE_THEMES.slice(0, 4)

export const mockExamConfig: ExamConfig = {
  themeIds: MOCK_EXAM_THEME_IDS,
  questionsPerTheme: QUESTIONS_PER_THEME,
  durationMs: EXAM_DURATION_MS,
}

/** Uma `ExamSession` recém-gerada, 60 questões, nenhuma respondida ou visitada ainda. */
export function makeFreshMockExamSession(): ExamSession {
  return generateExam(mockExamConfig, mockQuestions)
}

/**
 * Uma `ExamSession` com progresso parcial: algumas questões respondidas
 * (mistura de corretas e incorretas) e outras apenas visitadas — para uso em
 * testes e Storybook de componentes que exibem o painel de progresso.
 */
export function makeInProgressMockExamSession(): ExamSession {
  let session = makeFreshMockExamSession()

  const [first, second, third, fourth] = session.questions

  session = answerQuestion(session, first.id, first.correctOptionId)

  const incorrectOption = second.options.find((option) => option.id !== second.correctOptionId)
  session = answerQuestion(session, second.id, incorrectOption?.id ?? second.correctOptionId)

  session = visitQuestion(session, third.id)
  session = visitQuestion(session, fourth.id)

  return session
}

/** Verifica, a partir da sessão de exemplo, se uma dada resposta é a correta — atalho usado em stories. */
export function isMockAnswerCorrect(session: ExamSession, questionId: string, optionId: string) {
  const question = session.questions.find((q) => q.id === questionId)
  return question ? isAnswerCorrect(question, optionId) : false
}
