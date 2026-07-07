import { describe, expect, it } from 'vitest'
import { getRemainingMs, getTimeAnnouncementThreshold } from './timer'

describe('getRemainingMs', () => {
  it('calcula o tempo restante a partir do deadline absoluto', () => {
    const now = new Date('2026-01-01T00:00:00.000Z')
    const deadline = '2026-01-01T01:00:00.000Z'
    expect(getRemainingMs(deadline, now)).toBe(60 * 60 * 1000)
  })

  it('nunca retorna um valor negativo quando o deadline já passou', () => {
    const now = new Date('2026-01-01T02:00:00.000Z')
    const deadline = '2026-01-01T01:00:00.000Z'
    expect(getRemainingMs(deadline, now)).toBe(0)
  })
})

describe('getTimeAnnouncementThreshold', () => {
  it('retorna o limiar de 30 min quando o tempo restante está na janela de 30 min', () => {
    expect(getTimeAnnouncementThreshold(30 * 60_000)).toBe(30)
  })

  it('retorna o limiar de 10 min', () => {
    expect(getTimeAnnouncementThreshold(10 * 60_000)).toBe(10)
  })

  it('retorna o limiar de 5 min', () => {
    expect(getTimeAnnouncementThreshold(5 * 60_000)).toBe(5)
  })

  it('retorna o limiar de 1 min', () => {
    expect(getTimeAnnouncementThreshold(1 * 60_000)).toBe(1)
  })

  it('retorna null fora de qualquer janela de limiar', () => {
    expect(getTimeAnnouncementThreshold(45 * 60_000)).toBeNull()
    expect(getTimeAnnouncementThreshold(29 * 60_000)).toBeNull()
  })

  it('retorna null quando o tempo já expirou', () => {
    expect(getTimeAnnouncementThreshold(0)).toBeNull()
  })
})
