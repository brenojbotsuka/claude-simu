import type { ExamResult } from '@/domain/types'

/**
 * Ponto de acesso ao histórico de simulados finalizados. Hoje persiste em
 * localStorage ({@link LocalExamHistoryRepository}); a troca futura pela API
 * Python deve ser só uma nova implementação desta interface.
 */
export interface ExamHistoryRepository {
  /** Os `limit` resultados mais recentes, ordenados do mais novo para o mais antigo. */
  listRecent(limit: number): Promise<ExamResult[]>
  /** O resultado com este id, ou `null` se não existir. */
  get(resultId: string): Promise<ExamResult | null>
  /** Persiste permanentemente um novo resultado (append — resultados nunca são sobrescritos). */
  save(result: ExamResult): Promise<void>
}
