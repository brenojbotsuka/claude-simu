import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ExamTimer } from './ExamTimer'

describe('ExamTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('exibe o tempo restante formatado a partir do deadline', () => {
    const now = new Date('2026-01-01T00:00:00.000Z')
    vi.setSystemTime(now)
    const deadline = new Date(now.getTime() + 90 * 60 * 1000).toISOString()

    render(<ExamTimer deadline={deadline} />)

    expect(screen.getByText('⏱ 01:30:00')).toBeInTheDocument()
  })

  it('anuncia em aria-live="polite" ao cruzar o limiar de 5 minutos restantes', () => {
    const now = new Date('2026-01-01T00:00:00.000Z')
    vi.setSystemTime(now)
    // 5:30 restantes — ainda fora de qualquer limiar.
    const deadline = new Date(now.getTime() + 5 * 60 * 1000 + 30 * 1000).toISOString()

    render(<ExamTimer deadline={deadline} />)

    // Avança 31s: cruza para dentro da janela do limiar de 5 min.
    act(() => {
      vi.advanceTimersByTime(31 * 1000)
    })

    const announcement = screen.getByText(/5 minutos restantes de simulado\./)
    expect(announcement).toHaveAttribute('aria-live', 'polite')
  })

  it('escala para aria-live="assertive" ao cruzar o limiar final de 1 minuto restante', () => {
    const now = new Date('2026-01-01T00:00:00.000Z')
    vi.setSystemTime(now)
    // 1:30 restantes — ainda fora de qualquer limiar.
    const deadline = new Date(now.getTime() + 60 * 1000 + 30 * 1000).toISOString()

    render(<ExamTimer deadline={deadline} />)

    // Avança 31s: cruza para dentro da janela do limiar final de 1 min.
    act(() => {
      vi.advanceTimersByTime(31 * 1000)
    })

    const announcement = screen.getByText(/1 minuto restante de simulado\./)
    expect(announcement).toHaveAttribute('aria-live', 'assertive')
  })

  it('não anuncia nada enquanto o tempo restante está fora de qualquer limiar', () => {
    const now = new Date('2026-01-01T00:00:00.000Z')
    vi.setSystemTime(now)
    const deadline = new Date(now.getTime() + 45 * 60 * 1000).toISOString()

    render(<ExamTimer deadline={deadline} />)

    expect(screen.queryByText(/restante(s)? de simulado\./)).not.toBeInTheDocument()
  })

  it('chama onExpire uma única vez ao cruzar zero', () => {
    const now = new Date('2026-01-01T00:00:00.000Z')
    vi.setSystemTime(now)
    const deadline = new Date(now.getTime() + 2000).toISOString()
    const onExpire = vi.fn()

    render(<ExamTimer deadline={deadline} onExpire={onExpire} />)

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('não chama onExpire antes do tempo esgotar', () => {
    const now = new Date('2026-01-01T00:00:00.000Z')
    vi.setSystemTime(now)
    const deadline = new Date(now.getTime() + 5000).toISOString()
    const onExpire = vi.fn()

    render(<ExamTimer deadline={deadline} onExpire={onExpire} />)

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(onExpire).not.toHaveBeenCalled()
  })
})
