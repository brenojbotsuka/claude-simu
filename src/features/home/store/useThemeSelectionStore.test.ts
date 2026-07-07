import { beforeEach, describe, expect, it } from 'vitest'
import { useThemeSelectionStore } from './useThemeSelectionStore'

beforeEach(() => {
  useThemeSelectionStore.getState().reset()
})

describe('useThemeSelectionStore', () => {
  it('adiciona um tema não selecionado', () => {
    useThemeSelectionStore.getState().toggleTheme('A')
    expect(useThemeSelectionStore.getState().selectedThemeIds).toEqual(['A'])
  })

  it('remove um tema já selecionado', () => {
    useThemeSelectionStore.getState().toggleTheme('A')
    useThemeSelectionStore.getState().toggleTheme('A')
    expect(useThemeSelectionStore.getState().selectedThemeIds).toEqual([])
  })

  it('bloqueia a seleção de um 5º tema', () => {
    const { toggleTheme } = useThemeSelectionStore.getState()
    ;['A', 'B', 'C', 'D'].forEach(toggleTheme)
    toggleTheme('E')

    expect(useThemeSelectionStore.getState().selectedThemeIds).toEqual(['A', 'B', 'C', 'D'])
  })

  it('reset limpa a seleção', () => {
    useThemeSelectionStore.getState().toggleTheme('A')
    useThemeSelectionStore.getState().reset()
    expect(useThemeSelectionStore.getState().selectedThemeIds).toEqual([])
  })
})
