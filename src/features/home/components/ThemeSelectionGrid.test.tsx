import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ThemeSelectionGrid } from './ThemeSelectionGrid'
import type { ThemeSummary } from '@/domain/types'

const summaries: ThemeSummary[] = [
  { theme: 'Pequeno', questionCount: 8, selectable: true },
  { theme: 'Vazio', questionCount: 0, selectable: false },
]

describe('ThemeSelectionGrid', () => {
  it('mantém habilitado e clicável um tema com poucas questões, exibindo a nota de complemento', () => {
    render(
      <ThemeSelectionGrid summaries={summaries} selectedThemeIds={[]} onToggleTheme={vi.fn()} />,
    )

    const pequeno = screen.getByText('Pequeno').closest('[role="checkbox"]') as HTMLElement
    expect(pequeno).not.toHaveAttribute('aria-disabled')
    expect(pequeno.tabIndex).toBe(0)
    expect(screen.getByText(/\+ 7 de outro tema/)).toBeInTheDocument()
  })

  it('mantém bloqueado um tema com 0 questões', () => {
    render(
      <ThemeSelectionGrid summaries={summaries} selectedThemeIds={[]} onToggleTheme={vi.fn()} />,
    )

    const vazio = screen.getByText('Vazio').closest('[role="checkbox"]') as HTMLElement
    expect(vazio).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText(/Nenhuma questão disponível para este tema/)).toBeInTheDocument()
  })
})
