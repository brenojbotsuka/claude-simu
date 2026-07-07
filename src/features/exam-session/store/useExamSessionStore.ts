import { create } from 'zustand'
import { scoreExam } from '@/domain/examReport'
import {
  answerQuestion,
  finalizeSession,
  findNextUnansweredQuestionId,
  visitQuestion,
} from '@/domain/examSession'
import type { ExamEndReason, ExamResult, ExamSession } from '@/domain/types'
import type { ExamHistoryRepository } from '@/repositories/ExamHistoryRepository'
import type { ExamSessionRepository } from '@/repositories/ExamSessionRepository'

export type ExamSessionStoreStatus = 'loading' | 'error' | 'ready'

interface ExamSessionState {
  session: ExamSession | null
  status: ExamSessionStoreStatus
  /** Id da sessão requisitada pela chamada de `hydrate` mais recente — usado para descartar respostas de chamadas anteriores que resolvem fora de ordem. */
  requestedSessionId: string | null
  /**
   * Hidrata a sessão para `sessionId`: prioriza a versão persistida no
   * repositório; se não houver, usa `incomingSession` (vinda da navegação) e
   * a persiste imediatamente. Sem nenhuma das duas, o estado vira `error`.
   */
  hydrate: (
    repository: ExamSessionRepository,
    sessionId: string,
    incomingSession?: ExamSession,
  ) => Promise<void>
  /** Registra a resposta e persiste a sessão resultante (write-through). */
  answer: (repository: ExamSessionRepository, questionId: string, optionId: string) => Promise<void>
  /** Avança para a próxima questão não respondida, se houver, e persiste. */
  advanceToNextUnanswered: (repository: ExamSessionRepository) => Promise<void>
  /**
   * Encerra a sessão atual com `reason`, apura o resultado e persiste ambos.
   * Retorna `null` sem persistir nada se não houver sessão ou ela já não
   * estiver `in_progress` (idempotência entre finalização manual e expiração).
   */
  finalize: (
    sessionRepository: ExamSessionRepository,
    historyRepository: ExamHistoryRepository,
    reason: ExamEndReason,
  ) => Promise<ExamResult | null>
}

/** Estado da sessão de prova em andamento, com persistência write-through via {@link ExamSessionRepository}. */
export const useExamSessionStore = create<ExamSessionState>((set, get) => ({
  session: null,
  status: 'loading',
  requestedSessionId: null,

  async hydrate(repository, sessionId, incomingSession) {
    set({ status: 'loading', session: null, requestedSessionId: sessionId })

    // Uma navegação subsequente (sessionId diferente) pode disparar outra
    // hydrate() antes desta terminar — só aplicamos o resultado se ainda
    // formos a chamada mais recente quando cada passo assíncrono resolver.
    const isStale = () => get().requestedSessionId !== sessionId

    const persisted = await repository.get(sessionId)
    if (isStale()) return
    if (persisted) {
      set({ session: persisted, status: 'ready' })
      return
    }

    if (incomingSession && incomingSession.id === sessionId) {
      await repository.save(incomingSession)
      if (isStale()) return
      set({ session: incomingSession, status: 'ready' })
      return
    }

    set({ session: null, status: 'error' })
  },

  async answer(repository, questionId, optionId) {
    const { session } = get()
    if (!session) return

    const updated = answerQuestion(session, questionId, optionId)
    set({ session: updated })
    await repository.save(updated)
  },

  async advanceToNextUnanswered(repository) {
    const { session } = get()
    if (!session) return

    const nextQuestionId = findNextUnansweredQuestionId(session, session.currentQuestionId)
    if (!nextQuestionId) return

    const updated = visitQuestion(session, nextQuestionId)
    set({ session: updated })
    await repository.save(updated)
  },

  async finalize(sessionRepository, historyRepository, reason) {
    const { session } = get()
    if (!session || session.status !== 'in_progress') return null

    const finalized = finalizeSession(session, reason)
    const result = scoreExam(finalized)

    await Promise.all([sessionRepository.save(finalized), historyRepository.save(result)])
    set({ session: finalized })

    return result
  },
}))
