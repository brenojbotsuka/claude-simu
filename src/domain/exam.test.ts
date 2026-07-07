import { describe, expect, it, vi } from 'vitest'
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

describe('generateExam — padding de domínio pequeno', () => {
  it('domínio com >= 15 questões próprias não tem nenhuma questão com sourceTheme', () => {
    const session = generateExam(config, questionPool)
    expect(session.questions.every((q) => q.sourceTheme === undefined)).toBe(true)
  })

  it('domínio com 8 questões próprias completa com 7 emprestadas de outro tema selecionado', () => {
    const smallThemes = ['Pequeno', 'Fundamentos', 'Prompt', 'Seguranca']
    const smallPool = [
      ...makeQuestions('Pequeno', 8),
      ...makeQuestions('Fundamentos', 25),
      ...makeQuestions('Prompt', 25),
      ...makeQuestions('Seguranca', 25),
    ]
    const smallConfig: ExamConfig = { ...config, themeIds: smallThemes }

    const session = generateExam(smallConfig, smallPool)
    const pequenoSection = session.questions.filter((q) => q.theme === 'Pequeno')

    expect(pequenoSection).toHaveLength(QUESTIONS_PER_THEME)
    expect(new Set(pequenoSection.map((q) => q.id)).size).toBe(QUESTIONS_PER_THEME)

    const borrowed = pequenoSection.filter((q) => q.sourceTheme !== undefined)
    expect(borrowed).toHaveLength(7)
    for (const question of borrowed) {
      expect(['Fundamentos', 'Prompt', 'Seguranca']).toContain(question.sourceTheme)
    }

    const own = pequenoSection.filter((q) => q.sourceTheme === undefined)
    expect(own).toHaveLength(8)
  })

  it('simulado completo com 1 domínio pequeno entre os 4 continua com 60 questões', () => {
    const smallThemes = ['Pequeno', 'Fundamentos', 'Prompt', 'Seguranca']
    const smallPool = [
      ...makeQuestions('Pequeno', 8),
      ...makeQuestions('Fundamentos', 25),
      ...makeQuestions('Prompt', 25),
      ...makeQuestions('Seguranca', 25),
    ]
    const smallConfig: ExamConfig = { ...config, themeIds: smallThemes }

    const session = generateExam(smallConfig, smallPool)
    expect(session.questions).toHaveLength(60)
  })

  it('re-sorteia outro doador quando o primeiro sorteado não tem questões suficientes', () => {
    const smallThemes = ['Pequeno', 'DoadorPequeno', 'Fundamentos']
    const smallPool = [
      ...makeQuestions('Pequeno', 8),
      // DoadorPequeno tem sua própria cota de 15 completa, mas só 3 de sobra —
      // insuficiente para emprestar as 7 que faltam a "Pequeno", forçando o
      // re-sorteio para o próximo doador candidato.
      ...makeQuestions('DoadorPequeno', 18),
      ...makeQuestions('Fundamentos', 25),
    ]
    const smallConfig: ExamConfig = {
      themeIds: smallThemes,
      questionsPerTheme: QUESTIONS_PER_THEME,
      durationMs: EXAM_DURATION_MS,
    }

    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0)

    const session = generateExam(smallConfig, smallPool)
    const pequenoSection = session.questions.filter((q) => q.theme === 'Pequeno')
    const borrowed = pequenoSection.filter((q) => q.sourceTheme !== undefined)

    expect(borrowed.every((q) => q.sourceTheme === 'Fundamentos')).toBe(true)

    randomSpy.mockRestore()
  })

  it('o doador pode variar entre gerações (não é determinístico fixo)', () => {
    const smallThemes = ['Pequeno', 'Fundamentos', 'Prompt', 'Seguranca']
    const smallPool = [
      ...makeQuestions('Pequeno', 8),
      ...makeQuestions('Fundamentos', 25),
      ...makeQuestions('Prompt', 25),
      ...makeQuestions('Seguranca', 25),
    ]
    const smallConfig: ExamConfig = { ...config, themeIds: smallThemes }

    const donors = Array.from({ length: 30 }, () => {
      const session = generateExam(smallConfig, smallPool)
      const borrowed = session.questions.find(
        (q) => q.theme === 'Pequeno' && q.sourceTheme !== undefined,
      )
      return borrowed?.sourceTheme
    })

    expect(new Set(donors).size).toBeGreaterThan(1)
  })

  it('nenhuma questão emprestada aparece duplicada em mais de um tema do simulado', () => {
    const smallThemes = ['Pequeno', 'Fundamentos', 'Prompt', 'Seguranca']
    const smallPool = [
      ...makeQuestions('Pequeno', 8),
      ...makeQuestions('Fundamentos', 25),
      ...makeQuestions('Prompt', 25),
      ...makeQuestions('Seguranca', 25),
    ]
    const smallConfig: ExamConfig = { ...config, themeIds: smallThemes }

    for (let i = 0; i < 20; i++) {
      const session = generateExam(smallConfig, smallPool)
      const ids = session.questions.map((q) => q.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('lança erro quando nenhum doador entre os selecionados tem questões suficientes', () => {
    const smallThemes = ['Pequeno', 'OutroPequeno']
    const smallPool = [...makeQuestions('Pequeno', 8), ...makeQuestions('OutroPequeno', 3)]
    const smallConfig: ExamConfig = {
      themeIds: smallThemes,
      questionsPerTheme: QUESTIONS_PER_THEME,
      durationMs: EXAM_DURATION_MS,
    }

    expect(() => generateExam(smallConfig, smallPool)).toThrow()
  })
})
