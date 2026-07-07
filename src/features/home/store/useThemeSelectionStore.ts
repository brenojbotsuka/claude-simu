import { create } from 'zustand'
import { REQUIRED_THEME_COUNT } from '@/domain/theme'
import type { ThemeId } from '@/domain/types'

interface ThemeSelectionState {
  selectedThemeIds: ThemeId[]
  toggleTheme: (theme: ThemeId) => void
  reset: () => void
}

/**
 * Seleção de temas da tela inicial. Guarda só a lista de ids selecionados —
 * não persiste entre navegações (decisão assumida em design.md §7); quem
 * monta a tela é responsável por chamar `reset()` ao montar.
 */
export const useThemeSelectionStore = create<ThemeSelectionState>((set) => ({
  selectedThemeIds: [],
  toggleTheme: (theme) =>
    set((state) => {
      if (state.selectedThemeIds.includes(theme)) {
        return { selectedThemeIds: state.selectedThemeIds.filter((id) => id !== theme) }
      }
      if (state.selectedThemeIds.length >= REQUIRED_THEME_COUNT) {
        return state
      }
      return { selectedThemeIds: [...state.selectedThemeIds, theme] }
    }),
  reset: () => set({ selectedThemeIds: [] }),
}))
