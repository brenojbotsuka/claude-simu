import { describe, expect, it } from 'vitest'
import {
  formatAverageTimeMs,
  formatChosenAnswer,
  formatDurationHm,
  formatPercentage,
} from './format'

describe('formatPercentage', () => {
  it('formata com vírgula decimal e 1 casa', () => {
    expect(formatPercentage(0.817)).toBe('81,7%')
  })

  it('arredonda para 1 casa decimal', () => {
    expect(formatPercentage(0.6667)).toBe('66,7%')
  })
})

describe('formatDurationHm', () => {
  it('formata duração com minutos residuais', () => {
    expect(formatDurationHm(97 * 60_000)).toBe('1h37min')
  })

  it('formata duração sem minutos residuais', () => {
    expect(formatDurationHm(120 * 60_000)).toBe('2h00min')
  })
})

describe('formatAverageTimeMs', () => {
  it('formata segundos sem padding necessário', () => {
    expect(formatAverageTimeMs(97_000)).toBe('1min37s')
  })

  it('formata segundos com padding', () => {
    expect(formatAverageTimeMs(65_000)).toBe('1min05s')
  })
})

describe('formatChosenAnswer', () => {
  it('retorna "(sem resposta)" para texto vazio', () => {
    expect(formatChosenAnswer('')).toBe('(sem resposta)')
  })

  it('retorna o texto inalterado quando não vazio', () => {
    expect(formatChosenAnswer('Alternativa A')).toBe('Alternativa A')
  })
})
