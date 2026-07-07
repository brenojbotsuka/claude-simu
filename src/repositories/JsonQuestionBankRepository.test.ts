import { describe, expect, it } from 'vitest'
import { JsonQuestionBankRepository } from './JsonQuestionBankRepository'

function makeRawQuestion(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    dominio: 'Fundamentos de LLMs',
    questao: 'O que é um LLM?',
    alternativas: ['Um modelo de linguagem', 'Um banco de dados', 'Um protocolo de rede'],
    resposta_correta: 0,
    justificativa: 'LLM significa large language model.',
    ...overrides,
  }
}

function makeRawBank(questoes: ReturnType<typeof makeRawQuestion>[]) {
  return { total_questoes: questoes.length, questoes }
}

describe('JsonQuestionBankRepository', () => {
  it('normaliza um JSON válido, convertendo o índice em correctOptionId', async () => {
    const repository = new JsonQuestionBankRepository(async () => makeRawBank([makeRawQuestion()]))

    const questions = await repository.getQuestions()

    expect(questions).toHaveLength(1)
    expect(questions[0]).toMatchObject({
      theme: 'Fundamentos de LLMs',
      prompt: 'O que é um LLM?',
      correctOptionId: 'opt-0',
      justification: 'LLM significa large language model.',
    })
    expect(questions[0].options).toEqual([
      { id: 'opt-0', text: 'Um modelo de linguagem' },
      { id: 'opt-1', text: 'Um banco de dados' },
      { id: 'opt-2', text: 'Um protocolo de rede' },
    ])
  })

  it('rejeita quando resposta_correta está fora do intervalo de alternativas', async () => {
    const repository = new JsonQuestionBankRepository(async () =>
      makeRawBank([makeRawQuestion({ resposta_correta: 5 })]),
    )

    await expect(repository.getQuestions()).rejects.toThrow()
  })

  it('carrega normalmente um tema com menos de 15 questões (seletividade não é responsabilidade do repositório)', async () => {
    const rawQuestions = Array.from({ length: 3 }, () => makeRawQuestion({ dominio: 'Agentes' }))
    const repository = new JsonQuestionBankRepository(async () => makeRawBank(rawQuestions))

    const questions = await repository.getQuestions()

    expect(questions).toHaveLength(3)
    expect(questions.every((q) => q.theme === 'Agentes')).toBe(true)
  })

  it('rejeita quando total_questoes não bate com a quantidade de itens em questoes', async () => {
    const repository = new JsonQuestionBankRepository(async () => ({
      total_questoes: 2,
      questoes: [makeRawQuestion()],
    }))

    await expect(repository.getQuestions()).rejects.toThrow()
  })
})
