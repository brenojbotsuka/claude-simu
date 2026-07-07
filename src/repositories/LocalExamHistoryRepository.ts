import type { ExamResult } from '@/domain/types'
import type { ExamHistoryRepository } from './ExamHistoryRepository'

/** Chave usada no localStorage — quem grava resultados deve usar a mesma. */
export const EXAM_HISTORY_STORAGE_KEY = 'claude-simu:exam-history'

/**
 * Implementação de {@link ExamHistoryRepository} baseada em localStorage.
 * Recebe o storage como dependência (padrão `Storage` do DOM) para poder
 * ser testada sem depender do `window` do navegador.
 */
export class LocalExamHistoryRepository implements ExamHistoryRepository {
  private readonly storage: Pick<Storage, 'getItem' | 'setItem'>

  constructor(storage: Pick<Storage, 'getItem' | 'setItem'> = window.localStorage) {
    this.storage = storage
  }

  private readAll(): ExamResult[] {
    const raw = this.storage.getItem(EXAM_HISTORY_STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as ExamResult[]
  }

  async listRecent(limit: number): Promise<ExamResult[]> {
    return [...this.readAll()]
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
      .slice(0, limit)
  }

  async get(resultId: string): Promise<ExamResult | null> {
    return this.readAll().find((result) => result.id === resultId) ?? null
  }

  async save(result: ExamResult): Promise<void> {
    const results = [...this.readAll(), result]
    this.storage.setItem(EXAM_HISTORY_STORAGE_KEY, JSON.stringify(results))
  }
}
