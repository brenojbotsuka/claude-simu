import { beforeEach, describe, expect, it } from 'vitest'
import type { ExamResult, ExamSession } from '@/domain/types'
import type { ExamHistoryRepository } from '@/repositories/ExamHistoryRepository'
import type { ExamSessionRepository } from '@/repositories/ExamSessionRepository'
import { useExamSessionStore } from './useExamSessionStore'

function makeSession(overrides: Partial<ExamSession> = {}): ExamSession {
  const questions = overrides.questions ?? [
    {
      id: 'q-0',
      theme: 'Fundamentos',
      prompt: 'P0',
      options: [
        { id: 'opt-0', text: 'A' },
        { id: 'opt-1', text: 'B' },
      ],
      correctOptionId: 'opt-0',
      justification: '...',
    },
    {
      id: 'q-1',
      theme: 'Fundamentos',
      prompt: 'P1',
      options: [
        { id: 'opt-0', text: 'A' },
        { id: 'opt-1', text: 'B' },
      ],
      correctOptionId: 'opt-0',
      justification: '...',
    },
  ]

  return {
    id: 'session-1',
    config: { themeIds: ['Fundamentos'], questionsPerTheme: 2, durationMs: 1000 },
    questions,
    answers: {},
    status: 'in_progress',
    startedAt: '2026-01-01T00:00:00.000Z',
    deadline: '2026-01-01T02:00:00.000Z',
    currentQuestionId: questions[0].id,
    visitedQuestionIds: [],
    ...overrides,
  }
}

function makeFakeRepository(initial?: ExamSession): ExamSessionRepository {
  const store = new Map<string, ExamSession>()
  if (initial) store.set(initial.id, initial)

  return {
    get: async (sessionId) => store.get(sessionId) ?? null,
    save: async (session) => {
      store.set(session.id, session)
    },
  }
}

function makeFakeHistoryRepository(): ExamHistoryRepository & { saved: ExamResult[] } {
  const saved: ExamResult[] = []

  return {
    saved,
    listRecent: async (limit) => saved.slice(0, limit),
    get: async (resultId) => saved.find((r) => r.id === resultId) ?? null,
    save: async (result) => {
      saved.push(result)
    },
  }
}

beforeEach(() => {
  useExamSessionStore.setState({ session: null, status: 'loading', requestedSessionId: null })
})

describe('useExamSessionStore', () => {
  it('hidrata a partir do repositório quando a sessão já está persistida', async () => {
    const persisted = makeSession({ answers: { 'q-0': 'opt-0' } })
    const repository = makeFakeRepository(persisted)

    await useExamSessionStore.getState().hydrate(repository, 'session-1')

    expect(useExamSessionStore.getState().status).toBe('ready')
    expect(useExamSessionStore.getState().session).toEqual(persisted)
  })

  it('hidrata a partir da sessão recebida e a persiste, quando não há nada salvo', async () => {
    const repository = makeFakeRepository()
    const incoming = makeSession()

    await useExamSessionStore.getState().hydrate(repository, 'session-1', incoming)

    expect(useExamSessionStore.getState().status).toBe('ready')
    expect(await repository.get('session-1')).toEqual(incoming)
  })

  it('descarta o resultado de uma hydrate() anterior que resolve fora de ordem', async () => {
    const sessionA = makeSession({ id: 'session-A' })
    const sessionB = makeSession({ id: 'session-B' })

    let resolvePendingA: (value: ExamSession | null) => void = () => {}
    const pendingA = new Promise<ExamSession | null>((resolve) => {
      resolvePendingA = resolve
    })

    const repository: ExamSessionRepository = {
      get: async (sessionId) => (sessionId === 'session-A' ? pendingA : sessionB),
      save: async () => {},
    }

    const firstHydrate = useExamSessionStore.getState().hydrate(repository, 'session-A')
    await useExamSessionStore.getState().hydrate(repository, 'session-B')
    expect(useExamSessionStore.getState().session?.id).toBe('session-B')

    resolvePendingA(sessionA)
    await firstHydrate

    expect(useExamSessionStore.getState().session?.id).toBe('session-B')
  })

  it('vira erro quando não há sessão persistida nem recebida', async () => {
    const repository = makeFakeRepository()

    await useExamSessionStore.getState().hydrate(repository, 'inexistente')

    expect(useExamSessionStore.getState().status).toBe('error')
    expect(useExamSessionStore.getState().session).toBeNull()
  })

  it('answer registra a resposta e persiste a sessão atualizada', async () => {
    const session = makeSession()
    const repository = makeFakeRepository(session)
    await useExamSessionStore.getState().hydrate(repository, session.id)

    await useExamSessionStore.getState().answer(repository, 'q-0', 'opt-0')

    expect(useExamSessionStore.getState().session?.answers['q-0']).toBe('opt-0')
    expect((await repository.get(session.id))?.answers['q-0']).toBe('opt-0')
  })

  it('advanceToNextUnanswered move para a próxima não respondida e persiste', async () => {
    const session = makeSession({ answers: { 'q-0': 'opt-0' } })
    const repository = makeFakeRepository(session)
    await useExamSessionStore.getState().hydrate(repository, session.id)

    await useExamSessionStore.getState().advanceToNextUnanswered(repository)

    expect(useExamSessionStore.getState().session?.currentQuestionId).toBe('q-1')
    expect((await repository.get(session.id))?.currentQuestionId).toBe('q-1')
  })

  it('advanceToNextUnanswered não faz nada quando não há próxima não respondida', async () => {
    const session = makeSession({ answers: { 'q-0': 'opt-0', 'q-1': 'opt-0' } })
    const repository = makeFakeRepository(session)
    await useExamSessionStore.getState().hydrate(repository, session.id)

    await useExamSessionStore.getState().advanceToNextUnanswered(repository)

    expect(useExamSessionStore.getState().session?.currentQuestionId).toBe(
      session.currentQuestionId,
    )
  })

  describe('finalize', () => {
    it('finaliza uma sessão in_progress e persiste em ambos os repositórios', async () => {
      const session = makeSession({ answers: { 'q-0': 'opt-0' } })
      const sessionRepository = makeFakeRepository(session)
      const historyRepository = makeFakeHistoryRepository()
      await useExamSessionStore.getState().hydrate(sessionRepository, session.id)

      const result = await useExamSessionStore
        .getState()
        .finalize(sessionRepository, historyRepository, 'submitted')

      expect(result).not.toBeNull()
      expect(useExamSessionStore.getState().session?.status).toBe('submitted')
      expect((await sessionRepository.get(session.id))?.status).toBe('submitted')
      expect(historyRepository.saved).toHaveLength(1)
    })

    it('retorna null e não persiste nada se a sessão já não está in_progress', async () => {
      const session = makeSession({ status: 'submitted' })
      const sessionRepository = makeFakeRepository(session)
      const historyRepository = makeFakeHistoryRepository()
      await useExamSessionStore.getState().hydrate(sessionRepository, session.id)

      const result = await useExamSessionStore
        .getState()
        .finalize(sessionRepository, historyRepository, 'expired')

      expect(result).toBeNull()
      expect(historyRepository.saved).toHaveLength(0)
    })

    it('retorna null quando não há sessão hidratada', async () => {
      const sessionRepository = makeFakeRepository()
      const historyRepository = makeFakeHistoryRepository()

      const result = await useExamSessionStore
        .getState()
        .finalize(sessionRepository, historyRepository, 'submitted')

      expect(result).toBeNull()
    })
  })
})
