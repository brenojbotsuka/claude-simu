import { describe, expect, it } from 'vitest'
import type { ExamResult } from '@/domain/types'
import { EXAM_HISTORY_STORAGE_KEY, LocalExamHistoryRepository } from './LocalExamHistoryRepository'

function makeFakeStorage(initial?: ExamResult[]): Pick<Storage, 'getItem'> {
  const data = initial ? JSON.stringify(initial) : null
  return {
    getItem: (key: string) => (key === EXAM_HISTORY_STORAGE_KEY ? data : null),
  }
}

function makeResult(overrides: Partial<ExamResult>): ExamResult {
  return {
    id: 'result-1',
    sessionId: 'session-1',
    completedAt: '2026-01-01T00:00:00.000Z',
    totalCorrect: 48,
    totalQuestions: 60,
    passed: true,
    themeScores: [],
    durationMs: 60 * 60 * 1000,
    ...overrides,
  }
}

describe('LocalExamHistoryRepository', () => {
  it('retorna lista vazia quando não há nada salvo', async () => {
    const repository = new LocalExamHistoryRepository(makeFakeStorage())

    expect(await repository.listRecent(3)).toEqual([])
  })

  it('respeita o limit informado', async () => {
    const results = [
      makeResult({ id: 'a', completedAt: '2026-01-01T00:00:00.000Z' }),
      makeResult({ id: 'b', completedAt: '2026-01-02T00:00:00.000Z' }),
      makeResult({ id: 'c', completedAt: '2026-01-03T00:00:00.000Z' }),
    ]
    const repository = new LocalExamHistoryRepository(makeFakeStorage(results))

    const recent = await repository.listRecent(2)

    expect(recent).toHaveLength(2)
  })

  it('ordena do resultado mais recente para o mais antigo', async () => {
    const results = [
      makeResult({ id: 'antigo', completedAt: '2026-01-01T00:00:00.000Z' }),
      makeResult({ id: 'recente', completedAt: '2026-01-03T00:00:00.000Z' }),
      makeResult({ id: 'meio', completedAt: '2026-01-02T00:00:00.000Z' }),
    ]
    const repository = new LocalExamHistoryRepository(makeFakeStorage(results))

    const recent = await repository.listRecent(3)

    expect(recent.map((r) => r.id)).toEqual(['recente', 'meio', 'antigo'])
  })
})
