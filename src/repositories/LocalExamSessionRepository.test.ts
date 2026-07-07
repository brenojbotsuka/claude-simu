import { describe, expect, it } from 'vitest'
import type { ExamSession } from '@/domain/types'
import {
  EXAM_SESSION_STORAGE_KEY_PREFIX,
  LocalExamSessionRepository,
} from './LocalExamSessionRepository'

function makeFakeStorage(): Pick<Storage, 'getItem' | 'setItem'> {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
  }
}

function makeSession(overrides: Partial<ExamSession> = {}): ExamSession {
  return {
    id: 'session-1',
    config: { themeIds: ['Fundamentos'], questionsPerTheme: 15, durationMs: 2 * 60 * 60 * 1000 },
    questions: [],
    answers: {},
    status: 'in_progress',
    startedAt: '2026-01-01T00:00:00.000Z',
    deadline: '2026-01-01T02:00:00.000Z',
    currentQuestionId: 'q-0',
    visitedQuestionIds: [],
    ...overrides,
  }
}

describe('LocalExamSessionRepository', () => {
  it('retorna null quando não há sessão salva para o id', async () => {
    const repository = new LocalExamSessionRepository(makeFakeStorage())

    expect(await repository.get('inexistente')).toBeNull()
  })

  it('retorna null (em vez de rejeitar) quando a entrada salva está corrompida', async () => {
    const storage = makeFakeStorage()
    storage.setItem(`${EXAM_SESSION_STORAGE_KEY_PREFIX}corrompida`, '{ isso não é JSON válido')
    const repository = new LocalExamSessionRepository(storage)

    await expect(repository.get('corrompida')).resolves.toBeNull()
  })

  it('faz round-trip: save seguido de get retorna a mesma sessão', async () => {
    const repository = new LocalExamSessionRepository(makeFakeStorage())
    const session = makeSession()

    await repository.save(session)

    expect(await repository.get(session.id)).toEqual(session)
  })

  it('save sobrescreve a versão anterior da mesma sessão', async () => {
    const repository = new LocalExamSessionRepository(makeFakeStorage())
    const session = makeSession()

    await repository.save(session)
    const updated = { ...session, answers: { 'q-0': 'opt-0' } }
    await repository.save(updated)

    expect(await repository.get(session.id)).toEqual(updated)
  })

  it('não interfere em sessões diferentes (chaves independentes)', async () => {
    const storage = makeFakeStorage()
    const repository = new LocalExamSessionRepository(storage)

    await repository.save(makeSession({ id: 'a' }))
    await repository.save(makeSession({ id: 'b', currentQuestionId: 'q-1' }))

    expect((await repository.get('a'))?.currentQuestionId).toBe('q-0')
    expect((await repository.get('b'))?.currentQuestionId).toBe('q-1')
  })
})

describe('EXAM_SESSION_STORAGE_KEY_PREFIX', () => {
  it('é usado como prefixo da chave de armazenamento', async () => {
    const storage = makeFakeStorage()
    const repository = new LocalExamSessionRepository(storage)
    await repository.save(makeSession({ id: 'abc' }))

    expect(storage.getItem(`${EXAM_SESSION_STORAGE_KEY_PREFIX}abc`)).not.toBeNull()
  })
})
