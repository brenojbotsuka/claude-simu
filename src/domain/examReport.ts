import { groupQuestionsByTheme, isAnswerCorrect } from './examSession'
import type { ExamResult, ExamSession, IncorrectQuestionRecord, ThemeScore } from './types'

/** Quantidade mínima de acertos (de 60) para aprovação — nota de corte ≈ 76,7%. */
export const PASSING_SCORE = 46

/**
 * Apura o {@link ExamResult} de uma sessão já encerrada: contagem de
 * acertos, pontuação por tema, duração total e o snapshot das questões
 * incorretas (incluindo as sem resposta) na ordem original de exibição.
 *
 * Pré-condição: `session.status !== 'in_progress'` — apurar uma sessão ainda
 * em andamento é um erro de uso interno, não um estado a tratar na UI.
 */
export function scoreExam(session: ExamSession): ExamResult {
  if (session.status === 'in_progress') {
    throw new Error('Não é possível apurar uma sessão ainda em andamento.')
  }

  const completedAt = new Date().toISOString()
  const durationMs = new Date(completedAt).getTime() - new Date(session.startedAt).getTime()

  const themeScores: ThemeScore[] = groupQuestionsByTheme(session).map((group) => ({
    theme: group.theme,
    correct: group.questions.filter((question) => {
      const answer = session.answers[question.id]
      return answer !== undefined && isAnswerCorrect(question, answer)
    }).length,
    total: group.questions.length,
  }))

  const totalCorrect = themeScores.reduce((sum, score) => sum + score.correct, 0)
  const totalQuestions = session.questions.length

  const incorrectQuestions: IncorrectQuestionRecord[] = session.questions.reduce<
    IncorrectQuestionRecord[]
  >((acc, question, index) => {
    const answerOptionId = session.answers[question.id]
    const isCorrect = answerOptionId !== undefined && isAnswerCorrect(question, answerOptionId)
    if (isCorrect) return acc

    const chosenOption = question.options.find((option) => option.id === answerOptionId)
    const correctOption = question.options.find(
      (option) => option.id === question.correctOptionId,
    )

    acc.push({
      questionId: question.id,
      theme: question.theme,
      order: index + 1,
      prompt: question.prompt,
      chosenOptionText: chosenOption?.text ?? '',
      correctOptionText: correctOption?.text ?? '',
      justification: question.justification,
    })
    return acc
  }, [])

  return {
    id: crypto.randomUUID(),
    sessionId: session.id,
    completedAt,
    totalCorrect,
    totalQuestions,
    passed: totalCorrect >= PASSING_SCORE,
    themeScores,
    durationMs,
    endReason: session.status,
    incorrectQuestions,
  }
}
