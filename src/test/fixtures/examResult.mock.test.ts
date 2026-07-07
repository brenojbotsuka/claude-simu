import { describe, expect, it } from 'vitest'
import { makeMockExamResult, makeMockExpiredExamResult } from './examResult.mock'

describe('examResult.mock fixture', () => {
  it('makeMockExamResult gera um resultado aprovado com incorretas em pelo menos 2 domínios', () => {
    const result = makeMockExamResult()

    expect(result.totalQuestions).toBe(60)
    expect(result.passed).toBe(true)
    expect(result.endReason).toBe('submitted')

    const themesWithMistakes = new Set(result.incorrectQuestions.map((q) => q.theme))
    expect(themesWithMistakes.size).toBeGreaterThanOrEqual(2)
  })

  it('makeMockExpiredExamResult marca endReason como expired', () => {
    expect(makeMockExpiredExamResult().endReason).toBe('expired')
  })
})
