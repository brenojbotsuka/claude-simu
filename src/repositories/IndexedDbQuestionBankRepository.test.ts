import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { IndexedDbQuestionBankRepository } from './IndexedDbQuestionBankRepository'

function makeRawBank(count: number) {
  return {
    total_questoes: count,
    questoes: Array.from({ length: count }, (_, index) => ({
      dominio: 'Fundamentos de LLMs',
      questao: `Pergunta ${index}`,
      alternativas: ['A', 'B', 'C'],
      resposta_correta: 0,
      justificativa: `Justificativa ${index}`,
    })),
  }
}

describe('IndexedDbQuestionBankRepository', () => {
  it('faz o seed a partir dos dados brutos só na primeira chamada', async () => {
    let loadCount = 0
    const repository = new IndexedDbQuestionBankRepository(async () => {
      loadCount += 1
      return makeRawBank(3)
    }, 'seed-once-test')

    const first = await repository.getQuestions()
    const second = await repository.getQuestions()

    expect(loadCount).toBe(1)
    expect(first).toHaveLength(3)
    expect(second).toHaveLength(3)
    expect(second).toEqual(first)
  })

  it('leituras subsequentes vêm do IndexedDB, mesmo que o loader pare de funcionar', async () => {
    let shouldFail = false
    const repository = new IndexedDbQuestionBankRepository(async () => {
      if (shouldFail) throw new Error('loader não deveria ser chamado de novo')
      return makeRawBank(2)
    }, 'no-refetch-test')

    await repository.getQuestions()
    shouldFail = true

    const second = await repository.getQuestions()
    expect(second).toHaveLength(2)
  })

  it('propaga o erro de validação quando o seed falha', async () => {
    const repository = new IndexedDbQuestionBankRepository(async () => ({
      total_questoes: 1,
      questoes: [{ dominio: 'X', questao: 'Q', alternativas: ['A'], resposta_correta: 5 }],
    }), 'seed-error-test')

    await expect(repository.getQuestions()).rejects.toThrow()
  })
})
