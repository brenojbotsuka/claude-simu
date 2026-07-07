import { useId } from 'react'
import { Badge } from '@/components/ui/badge'
import { ThemeCard } from './ThemeCard'
import { REQUIRED_THEME_COUNT } from '@/domain/theme'
import { QUESTIONS_PER_THEME } from '@/domain/exam'
import type { ThemeId, ThemeSummary } from '@/domain/types'

/** Id da seção, usado para rolar/focar até aqui (ex.: a partir do estado vazio de recentes). */
export const THEME_SELECTION_SECTION_ID = 'escolha-os-temas'

export interface ThemeSelectionGridProps {
  summaries: ThemeSummary[]
  selectedThemeIds: ThemeId[]
  onToggleTheme: (theme: ThemeId) => void
}

/**
 * Seção "Escolha os temas": grade de {@link ThemeCard} + contador de
 * seleção. Bloqueia novos temas ao atingir {@link REQUIRED_THEME_COUNT} e
 * marca como indisponível apenas o tema sem nenhuma questão; temas com
 * menos de {@link QUESTIONS_PER_THEME} questões próprias permanecem
 * selecionáveis e exibem uma nota de complemento (o padding real só é
 * decidido na geração do simulado).
 */
export function ThemeSelectionGrid({
  summaries,
  selectedThemeIds,
  onToggleTheme,
}: ThemeSelectionGridProps) {
  const headingId = useId()
  const selectedCount = selectedThemeIds.length
  const limitReached = selectedCount >= REQUIRED_THEME_COUNT

  return (
    <section id={THEME_SELECTION_SECTION_ID} aria-labelledby={headingId} className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 id={headingId} className="text-xl">
          Escolha os temas
        </h2>
        <Badge aria-live="polite" variant={limitReached ? 'success' : 'secondary'}>
          {selectedCount} de {REQUIRED_THEME_COUNT} selecionados
        </Badge>
      </div>

      <div
        role="group"
        aria-label="Escolha os temas"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {summaries.map((summary) => {
          const selected = selectedThemeIds.includes(summary.theme)
          const disabledReason =
            summary.questionCount === 0
              ? 'Nenhuma questão disponível para este tema'
              : limitReached && !selected
                ? `Você já selecionou ${REQUIRED_THEME_COUNT} temas`
                : undefined
          const paddingNote =
            summary.questionCount > 0 && summary.questionCount < QUESTIONS_PER_THEME
              ? `+ ${QUESTIONS_PER_THEME - summary.questionCount} de outro tema`
              : undefined

          return (
            <ThemeCard
              key={summary.theme}
              theme={summary.theme}
              questionCount={summary.questionCount}
              selected={selected}
              disabledReason={disabledReason}
              paddingNote={disabledReason ? undefined : paddingNote}
              onToggle={() => onToggleTheme(summary.theme)}
            />
          )
        })}
      </div>
    </section>
  )
}
