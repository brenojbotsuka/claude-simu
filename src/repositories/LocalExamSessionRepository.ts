import type { ExamSession } from '@/domain/types'
import type { ExamSessionRepository } from './ExamSessionRepository'

/** Prefixo da chave usada no localStorage — a chave final é `${PREFIX}${sessionId}`. */
export const EXAM_SESSION_STORAGE_KEY_PREFIX = 'claude-simu:exam-session:'

/**
 * Implementação de {@link ExamSessionRepository} baseada em localStorage.
 * Recebe o storage como dependência (padrão `Storage` do DOM) para poder
 * ser testada sem depender do `window` do navegador.
 */
export class LocalExamSessionRepository implements ExamSessionRepository {
  private readonly storage: Pick<Storage, 'getItem' | 'setItem'>

  constructor(storage: Pick<Storage, 'getItem' | 'setItem'> = window.localStorage) {
    this.storage = storage
  }

  async get(sessionId: string): Promise<ExamSession | null> {
    const raw = this.storage.getItem(EXAM_SESSION_STORAGE_KEY_PREFIX + sessionId)
    if (!raw) return null

    try {
      return JSON.parse(raw) as ExamSession
    } catch {
      // Entrada corrompida — tratada como "sem sessão salva" em vez de propagar
      // a exceção, para não deixar a tela travada em 'loading' indefinidamente.
      return null
    }
  }

  async save(session: ExamSession): Promise<void> {
    this.storage.setItem(EXAM_SESSION_STORAGE_KEY_PREFIX + session.id, JSON.stringify(session))
  }
}
