import { IndexedDbQuestionBankRepository } from './IndexedDbQuestionBankRepository'
import { LocalExamHistoryRepository } from './LocalExamHistoryRepository'
import { LocalExamSessionRepository } from './LocalExamSessionRepository'
import type { QuestionBankRepository } from './QuestionBankRepository'
import type { ExamHistoryRepository } from './ExamHistoryRepository'
import type { ExamSessionRepository } from './ExamSessionRepository'

/**
 * Fonte de dados atual: `public/questoes.json`, o banco real de questões da
 * Certificação Anthropic (329 questões, 6 domínios). No primeiro acesso é
 * buscado via fetch, validado e normalizado, e persistido em IndexedDB
 * ({@link IndexedDbQuestionBankRepository}); os acessos seguintes leem
 * direto do IndexedDB. Trocar pela API Python mais tarde é só trocar esta
 * função — nada acima dela muda.
 */
export function createQuestionBankRepository(): QuestionBankRepository {
  return new IndexedDbQuestionBankRepository(async () => {
    const response = await fetch('/questoes.json')
    if (!response.ok) {
      throw new Error('Falha ao carregar o banco de questões')
    }
    return response.json()
  })
}

export function createExamHistoryRepository(): ExamHistoryRepository {
  return new LocalExamHistoryRepository()
}

export function createExamSessionRepository(): ExamSessionRepository {
  return new LocalExamSessionRepository()
}
