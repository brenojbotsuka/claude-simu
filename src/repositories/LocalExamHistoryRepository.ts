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
  private readonly storage: Pick<Storage, 'getItem'>

  constructor(storage: Pick<Storage, 'getItem'> = window.localStorage) {
    this.storage = storage
  }

  async listRecent(limit: number): Promise<ExamResult[]> {
    const raw = this.storage.getItem(EXAM_HISTORY_STORAGE_KEY)
    if (!raw) return []

    const results = JSON.parse(raw) as ExamResult[]

    return [...results]
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
      .slice(0, limit)
  }
}
