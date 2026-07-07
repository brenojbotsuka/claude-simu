import Dexie, { type EntityTable } from 'dexie'
import type { Question } from '@/domain/types'
import { JsonQuestionBankRepository } from './JsonQuestionBankRepository'
import type { QuestionBankRepository } from './QuestionBankRepository'

/**
 * Banco IndexedDB local, indexado por tema — permite ler/filtrar por
 * domínio sem reprocessar o JSON inteiro a cada acesso.
 */
class QuestionBankDatabase extends Dexie {
  questions!: EntityTable<Question, 'id'>

  constructor(name: string) {
    super(name)
    this.version(1).stores({
      questions: 'id, theme',
    })
  }
}

/**
 * Implementação de {@link QuestionBankRepository} com persistência em
 * IndexedDB. No primeiro acesso, delega a {@link JsonQuestionBankRepository}
 * para buscar/validar/normalizar o JSON e grava o resultado no IndexedDB
 * (seed); nos acessos seguintes, lê direto do banco local — sem repetir
 * fetch nem revalidar o JSON.
 */
export class IndexedDbQuestionBankRepository implements QuestionBankRepository {
  private readonly db: QuestionBankDatabase
  private readonly seedRepository: QuestionBankRepository

  constructor(loadRawData: () => Promise<unknown>, databaseName = 'claude-simu-question-bank') {
    this.db = new QuestionBankDatabase(databaseName)
    this.seedRepository = new JsonQuestionBankRepository(loadRawData)
  }

  async getQuestions(): Promise<Question[]> {
    const existingCount = await this.db.questions.count()
    if (existingCount === 0) {
      const questions = await this.seedRepository.getQuestions()
      await this.db.questions.bulkAdd(questions)
      return questions
    }

    return this.db.questions.toArray()
  }
}
