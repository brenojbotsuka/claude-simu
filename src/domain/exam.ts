import type { ExamConfig, ExamSession, Question } from './types'

/** Duração oficial do simulado: 2 horas, em milissegundos. */
export const EXAM_DURATION_MS = 2 * 60 * 60 * 1000

/** Quantidade de questões amostradas por tema selecionado. */
export const QUESTIONS_PER_THEME = 15

function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function pickRandom<T>(items: T[], count: number): T[] {
  return shuffle(items).slice(0, count)
}

/**
 * Gera uma nova {@link ExamSession}: sorteia a ordem dos temas em
 * `config.themeIds` uma única vez, amostra `config.questionsPerTheme`
 * questões aleatórias de cada tema nessa ordem, e sorteia a ordem das
 * alternativas de cada questão uma única vez. As questões ficam agrupadas
 * por tema no resultado — sem um embaralhamento global adicional — para que
 * "próxima questão não respondida" sempre ande em sequência dentro do
 * mesmo domínio antes de avançar ao próximo (nunca pulando entre domínios
 * fora de ordem).
 *
 * Assume que `questions` já contém questões suficientes para cada tema
 * selecionado — quem monta `config` é responsável por só oferecer temas
 * selecionáveis (ver {@link isSelectionValid}).
 */
export function generateExam(config: ExamConfig, questions: Question[]): ExamSession {
  const domainOrder = shuffle(config.themeIds)

  const orderedQuestions = domainOrder.flatMap((themeId) => {
    const sample = pickRandom(
      questions.filter((question) => question.theme === themeId),
      config.questionsPerTheme,
    )
    return sample.map((question) => ({ ...question, options: shuffle(question.options) }))
  })

  const startedAt = new Date()
  const deadline = new Date(startedAt.getTime() + config.durationMs)

  return {
    id: crypto.randomUUID(),
    config,
    questions: orderedQuestions,
    answers: {},
    status: 'in_progress',
    startedAt: startedAt.toISOString(),
    deadline: deadline.toISOString(),
    currentQuestionId: orderedQuestions[0].id,
    // A primeira questão já nasce como a atual em exibição — conta como visitada.
    visitedQuestionIds: [orderedQuestions[0].id],
  }
}
