import type { ExamSession } from '@/domain/types'

/**
 * Ponto de acesso à sessão de simulado em andamento. Hoje persiste em
 * localStorage ({@link LocalExamSessionRepository}); a troca futura pela API
 * Python deve ser só uma nova implementação desta interface.
 */
export interface ExamSessionRepository {
  /** A sessão persistida para `sessionId`, ou `null` se não existir. */
  get(sessionId: string): Promise<ExamSession | null>
  /** Persiste (ou sobrescreve) a sessão, indexada por `session.id`. */
  save(session: ExamSession): Promise<void>
}
