import type { ExamEndReason, ExamSession, Question, ThemeId } from './types'

/** Compara a opção escolhida com `correctOptionId` da questão. */
export function isAnswerCorrect(question: Question, optionId: string): boolean {
  return question.correctOptionId === optionId
}

/** Estado de uma questão para exibição no painel de progresso. */
export type QuestionStatus = 'unread' | 'visited' | 'correct' | 'incorrect'

/**
 * Deriva o estado de uma questão a partir das respostas e ids visitados da
 * sessão. Recebe a `Question` diretamente (não só o id) para evitar uma
 * busca linear repetida por quem já a tem em mãos (ex. ao iterar `session.questions`).
 */
export function getQuestionStatus(session: ExamSession, question: Question): QuestionStatus {
  const answerOptionId = session.answers[question.id]

  if (answerOptionId !== undefined) {
    return isAnswerCorrect(question, answerOptionId) ? 'correct' : 'incorrect'
  }

  return session.visitedQuestionIds.includes(question.id) ? 'visited' : 'unread'
}

/**
 * Busca a próxima questão não respondida a partir de `fromQuestionId`, andando
 * circularmente pela ordem de `session.questions` (dá a volta ao início) —
 * nunca considera a própria `fromQuestionId` como candidata. Retorna `null`
 * quando não há nenhuma outra questão sem resposta.
 */
export function findNextUnansweredQuestionId(
  session: ExamSession,
  fromQuestionId: string,
): string | null {
  const { questions, answers } = session
  const fromIndex = questions.findIndex((q) => q.id === fromQuestionId)
  if (fromIndex === -1) return null

  for (let offset = 1; offset < questions.length; offset++) {
    const candidate = questions[(fromIndex + offset) % questions.length]
    if (answers[candidate.id] === undefined) return candidate.id
  }

  return null
}

/** Um grupo de questões de um mesmo tema, na ordem em que a sessão as apresenta. */
export interface ThemeQuestionGroup {
  theme: ThemeId
  questions: Question[]
}

/**
 * Agrupa as questões da sessão por tema, preservando a ordem de primeira
 * aparição de cada tema — usado para renderizar o painel de progresso.
 */
export function groupQuestionsByTheme(session: ExamSession): ThemeQuestionGroup[] {
  const groups: ThemeQuestionGroup[] = []
  const groupByTheme = new Map<ThemeId, ThemeQuestionGroup>()

  for (const question of session.questions) {
    let group = groupByTheme.get(question.theme)
    if (!group) {
      group = { theme: question.theme, questions: [] }
      groupByTheme.set(question.theme, group)
      groups.push(group)
    }
    group.questions.push(question)
  }

  return groups
}

/**
 * Registra a resposta escolhida para uma questão e a marca como visitada.
 * A resposta é imutável: se a questão já tinha uma resposta registrada, a
 * sessão é retornada sem alteração.
 */
export function answerQuestion(
  session: ExamSession,
  questionId: string,
  optionId: string,
): ExamSession {
  if (session.answers[questionId] !== undefined) return session

  const visited = visitQuestion(session, questionId)

  return {
    ...visited,
    answers: { ...visited.answers, [questionId]: optionId },
  }
}

/**
 * Marca uma questão como visitada e a torna a questão atual. Idempotente:
 * visitar uma questão já visitada não duplica o id em `visitedQuestionIds`.
 */
export function visitQuestion(session: ExamSession, questionId: string): ExamSession {
  const alreadyVisited = session.visitedQuestionIds.includes(questionId)
  const alreadyCurrent = session.currentQuestionId === questionId

  if (alreadyVisited && alreadyCurrent) return session

  return {
    ...session,
    currentQuestionId: questionId,
    visitedQuestionIds: alreadyVisited
      ? session.visitedQuestionIds
      : [...session.visitedQuestionIds, questionId],
  }
}

/** Quantidade de questões de `session.questions` que ainda não têm resposta registrada. */
export function countUnanswered(session: ExamSession): number {
  return session.questions.filter((question) => session.answers[question.id] === undefined).length
}

/**
 * Encerra a sessão com `reason` (`'submitted'` ou `'expired'`). No-op (mesma
 * referência) se a sessão já não estiver `in_progress` — garante idempotência
 * entre a finalização manual e a expiração automática do cronômetro, que
 * podem competir pela mesma sessão.
 */
export function finalizeSession(session: ExamSession, reason: ExamEndReason): ExamSession {
  if (session.status !== 'in_progress') return session

  return { ...session, status: reason }
}
