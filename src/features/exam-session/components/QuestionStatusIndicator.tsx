import type { QuestionStatus } from '@/domain/examSession'
import type { ThemeId } from '@/domain/types'
import { cn } from '@/lib/utils'
import { QUESTION_STATUS_PRESENTATION } from './questionStatusPresentation'

export interface QuestionStatusIndicatorProps {
  theme: ThemeId
  /** Posição da questão dentro do tema (1-based), só para o rótulo acessível. */
  questionNumber: number
  status: QuestionStatus
  /** Se esta é a questão em exibição no momento. */
  isCurrent?: boolean
}

const STATUS_STYLES: Record<QuestionStatus, string> = {
  unread: 'text-muted-foreground',
  visited: 'text-muted-foreground',
  correct: 'bg-success text-success-foreground rounded-sm',
  incorrect: 'bg-fail text-fail-foreground rounded-sm',
}

/**
 * Indicador não interativo do estado de uma questão no painel de progresso.
 * Não faz parte da ordem de Tab — navegar diretamente por ele está fora do
 * escopo desta feature (requirements.md §2).
 */
export function QuestionStatusIndicator({
  theme,
  questionNumber,
  status,
  isCurrent = false,
}: QuestionStatusIndicatorProps) {
  const { symbol, label } = QUESTION_STATUS_PRESENTATION[status]

  return (
    <span
      role="img"
      aria-label={`${theme}, questão ${questionNumber}, ${label.toLowerCase()}${isCurrent ? ', questão atual' : ''}`}
      aria-current={isCurrent ? 'true' : undefined}
      className={cn(
        'inline-flex size-5 items-center justify-center text-xs',
        STATUS_STYLES[status],
        isCurrent && 'ring-2 ring-ring ring-offset-1',
      )}
    >
      {symbol}
    </span>
  )
}
