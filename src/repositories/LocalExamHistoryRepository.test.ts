import { describe, expect, it } from 'vitest'
import type { ExamResult } from '@/domain/types'
import { EXAM_HISTORY_STORAGE_KEY, LocalExamHistoryRepository } from './LocalExamHistoryRepository'

function makeFakeStorage(initial?: ExamResult[]): Pick<Storage, 'getItem' | 'setItem'> {
  let data = initial ? JSON.stringify(initial) : null
  return {
    getItem: (key: string) => (key === EXAM_HISTORY_STORAGE_KEY ? data : null),
    setItem: (key: string, value: string) => {
      if (key === EXAM_HISTORY_STORAGE_KEY) data = value
    },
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
    endReason: 'submitted',
    incorrectQuestions: [],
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

  it('save seguido de get faz round-trip', async () => {
    const repository = new LocalExamHistoryRepository(makeFakeStorage())
    const result = makeResult({ id: 'novo' })

    await repository.save(result)

    expect(await repository.get('novo')).toEqual(result)
  })

  it('get com id inexistente retorna null', async () => {
    const repository = new LocalExamHistoryRepository(makeFakeStorage([makeResult({ id: 'a' })]))

    expect(await repository.get('inexistente')).toBeNull()
  })

  it('save de dois resultados não sobrescreve o anterior', async () => {
    const repository = new LocalExamHistoryRepository(makeFakeStorage())

    await repository.save(makeResult({ id: 'primeiro' }))
    await repository.save(makeResult({ id: 'segundo' }))

    expect(await repository.get('primeiro')).not.toBeNull()
    expect(await repository.get('segundo')).not.toBeNull()
  })
})
