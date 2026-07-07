import { Badge } from '@/components/ui/badge'

export interface AnswerFeedbackProps {
  isCorrect: boolean
  justification: string
}

/**
 * Resultado da resposta registrada para a questão atual: se foi correta ou
 * incorreta, mais a justificativa da questão. Anunciado a leitores de tela
 * assim que aparece (`aria-live="polite"`), distinto da região do cronômetro.
 */
export function AnswerFeedback({ isCorrect, justification }: AnswerFeedbackProps) {
  return (
    <div aria-live="polite" className="flex flex-col gap-2 border-t-2 border-foreground pt-4">
      <Badge variant={isCorrect ? 'success' : 'fail'}>{isCorrect ? 'Correta' : 'Incorreta'}</Badge>
      <p className="text-sm text-muted-foreground">{justification}</p>
    </div>
  )
}
