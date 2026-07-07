import { useId, type KeyboardEvent } from 'react'
import { Check } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { ThemeId } from '@/domain/types'

export interface ThemeCardProps {
  theme: ThemeId
  questionCount: number
  selected: boolean
  /** Presente quando o tema não pode ser (des)selecionado; o texto vira a descrição acessível do card. */
  disabledReason?: string
  /** Nota de complemento quando o tema tem menos questões próprias que o necessário (ex. "+ 7 de outro tema"). Entra na mesma descrição acessível da contagem. */
  paddingNote?: string
  onToggle: () => void
}

/**
 * Card selecionável de um tema, na tela inicial. Se comporta como um
 * checkbox (role, aria-checked, teclado) mas ocupa o card inteiro como alvo
 * de clique/toque.
 */
export function ThemeCard({
  theme,
  questionCount,
  selected,
  disabledReason,
  paddingNote,
  onToggle,
}: ThemeCardProps) {
  const disabled = Boolean(disabledReason)
  const descriptionId = useId()

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onToggle()
    }
  }

  return (
    <Card
      role="checkbox"
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      aria-describedby={descriptionId}
      tabIndex={disabled ? -1 : 0}
      onClick={disabled ? undefined : onToggle}
      onKeyDown={handleKeyDown}
      data-state={selected ? 'selected' : 'unselected'}
      className={cn(
        'select-none py-4',
        disabled
          ? 'cursor-not-allowed shadow-none opacity-60'
          : 'cursor-pointer active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
        selected && 'border-primary bg-primary/10',
      )}
    >
      <CardContent className="flex items-start gap-3 px-4">
        {/* Puramente decorativo — a semântica de checkbox vive no Card (role, aria-checked) */}
        <div
          aria-hidden
          className={cn(
            'mt-1 flex size-4 shrink-0 items-center justify-center rounded-[4px] border-2 border-foreground',
            selected && 'border-primary bg-primary text-primary-foreground',
          )}
        >
          {selected && <Check className="size-3" strokeWidth={3} />}
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-semibold">{theme}</span>
          <span id={descriptionId} className="font-mono text-sm text-muted-foreground">
            {questionCount} questões
            {paddingNote ? ` (${paddingNote})` : ''}
            {disabledReason ? ` — ${disabledReason}` : ''}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
