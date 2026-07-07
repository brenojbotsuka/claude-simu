import { Card, CardContent } from '@/components/ui/card'
import { formatChosenAnswer } from '@/lib/format'
import type { IncorrectQuestionRecord } from '@/domain/types'

export interface IncorrectQuestionCardProps {
  question: IncorrectQuestionRecord
}

/** Uma questão incorreta na revisão: enunciado, resposta escolhida (✖), correta (✔) e justificativa. */
export function IncorrectQuestionCard({ question }: IncorrectQuestionCardProps) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2 px-4 py-3 text-sm">
        <p className="font-medium">
          {question.order}. {question.prompt}
        </p>
        <p>
          <span aria-hidden>✖ </span>
          Sua resposta: {formatChosenAnswer(question.chosenOptionText)}
        </p>
        <p>
          <span aria-hidden>✔ </span>
          Resposta correta: {question.correctOptionText}
        </p>
        <p className="text-muted-foreground">Justificativa: {question.justification}</p>
      </CardContent>
    </Card>
  )
}
