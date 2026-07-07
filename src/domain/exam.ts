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

interface ThemeReservation {
  ownQuestions: Question[]
  deficit: number
  /** Questões do tema não reservadas para si — disponíveis para doar a outros temas. */
  surplus: Question[]
}

/**
 * Reserva, para cada tema, até `config.questionsPerTheme` questões próprias
 * (as demais sobram como "surplus", disponível para doação) e calcula o
 * déficit restante. Feito antes de resolver qualquer empréstimo para que a
 * disponibilidade de doadores não dependa da ordem de exibição dos temas —
 * sem isso, um tema processado antes de outro poderia "doar" questões que o
 * doador ainda precisava para completar a própria cota.
 */
function reserveOwnQuestions(
  themeIds: string[],
  config: ExamConfig,
  poolByTheme: Map<string, Question[]>,
): Map<string, ThemeReservation> {
  const reservations = new Map<string, ThemeReservation>()
  for (const themeId of themeIds) {
    const pool = shuffle(poolByTheme.get(themeId) ?? [])
    const ownQuestions = pool.slice(0, config.questionsPerTheme)
    const surplus = pool.slice(config.questionsPerTheme)
    const deficit = config.questionsPerTheme - ownQuestions.length
    reservations.set(themeId, { ownQuestions, deficit, surplus })
  }
  return reservations
}

/**
 * Monta a seção de questões de um tema para o simulado a partir da reserva
 * calculada por {@link reserveOwnQuestions}: se o tema tem questões próprias
 * suficientes, usa só elas. Caso contrário, completa (faz "padding")
 * sorteando um doador entre os outros temas de `config.themeIds` — usando
 * apenas o "surplus" de cada um (nunca as questões que o doador reservou
 * para si mesmo, o que garantiria que a mesma questão nunca apareça em dois
 * temas do simulado). Se o doador sorteado não tiver surplus suficiente
 * para o empréstimo, re-sorteia entre os doadores restantes. As questões
 * emprestadas recebem `sourceTheme` com o id do tema doador; `theme`
 * permanece o do tema de exibição (`themeId`).
 *
 * Lança erro se nenhum tema entre os selecionados tiver surplus suficiente
 * para suprir o empréstimo — caso patológico que não deveria ocorrer com o
 * banco de questões real.
 */
function buildThemeSection(
  themeId: string,
  config: ExamConfig,
  reservations: Map<string, ThemeReservation>,
): Question[] {
  const reservation = reservations.get(themeId)
  if (!reservation) {
    throw new Error(`Tema "${themeId}" não encontrado nas reservas.`)
  }

  const ownQuestions = reservation.ownQuestions.map((question) => ({
    ...question,
    options: shuffle(question.options),
  }))

  if (reservation.deficit === 0) {
    return ownQuestions
  }

  const borrowCount = reservation.deficit
  const candidateDonors = shuffle(config.themeIds.filter((id) => id !== themeId))
  const donorId = candidateDonors.find(
    (id) => (reservations.get(id)?.surplus.length ?? 0) >= borrowCount,
  )

  if (donorId === undefined) {
    throw new Error(
      `Não há doador suficiente para completar o tema "${themeId}" (faltam ${borrowCount} questões).`,
    )
  }

  const donorReservation = reservations.get(donorId)
  if (!donorReservation) {
    throw new Error(`Tema "${donorId}" não encontrado nas reservas.`)
  }

  const borrowedPicked = pickRandom(donorReservation.surplus, borrowCount)
  const borrowedIds = new Set(borrowedPicked.map((question) => question.id))
  donorReservation.surplus = donorReservation.surplus.filter((question) => !borrowedIds.has(question.id))

  const borrowedQuestions = borrowedPicked.map((question) => ({
    ...question,
    theme: themeId,
    sourceTheme: donorId,
    options: shuffle(question.options),
  }))

  return [...ownQuestions, ...borrowedQuestions]
}

/**
 * Gera uma nova {@link ExamSession}: sorteia a ordem dos temas em
 * `config.themeIds` uma única vez, monta a seção de cada tema com
 * {@link buildThemeSection} (amostrando `config.questionsPerTheme`
 * questões, completando com doadores quando o tema não tem questões
 * próprias suficientes) nessa ordem, e sorteia a ordem das alternativas de
 * cada questão uma única vez. As questões ficam agrupadas por tema no
 * resultado — sem um embaralhamento global adicional — para que "próxima
 * questão não respondida" sempre ande em sequência dentro do mesmo domínio
 * antes de avançar ao próximo (nunca pulando entre domínios fora de ordem).
 *
 * Assume que `questions` já contém questões suficientes para cada tema
 * selecionado — quem monta `config` é responsável por só oferecer temas
 * selecionáveis (ver {@link isSelectionValid}).
 */
export function generateExam(config: ExamConfig, questions: Question[]): ExamSession {
  const domainOrder = shuffle(config.themeIds)

  const poolByTheme = new Map<string, Question[]>()
  for (const question of questions) {
    const pool = poolByTheme.get(question.theme)
    if (pool) {
      pool.push(question)
    } else {
      poolByTheme.set(question.theme, [question])
    }
  }

  const reservations = reserveOwnQuestions(config.themeIds, config, poolByTheme)
  const orderedQuestions = domainOrder.flatMap((themeId) =>
    buildThemeSection(themeId, config, reservations),
  )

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
