import { useId } from 'react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import type { Question } from '@/domain/types'
import { cn } from '@/lib/utils'

export interface AnswerOptionsListProps {
  question: Question
  /** Opção já registrada para esta questão, se houver — trava as demais alternativas. */
  selectedOptionId?: string
  onSelect: (optionId: string) => void
}

/**
 * Lista de alternativas de uma questão. Enquanto não respondida, funciona
 * como um grupo de rádio comum — selecionar uma alternativa já registra a
 * resposta (não há um "confirmar" separado). Depois de respondida, a seleção
 * fica travada e a opção correta e a escolhida (se incorreta) são destacadas.
 */
export function AnswerOptionsList({
  question,
  selectedOptionId,
  onSelect,
}: AnswerOptionsListProps) {
  const groupId = useId()
  const isAnswered = selectedOptionId !== undefined

  return (
    <RadioGroup
      value={selectedOptionId}
      onValueChange={onSelect}
      disabled={isAnswered}
      aria-label="Alternativas"
    >
      {question.options.map((option) => {
        const optionId = `${groupId}-${option.id}`
        const isCorrectOption = option.id === question.correctOptionId
        const isSelectedOption = option.id === selectedOptionId
        const showAsCorrect = isAnswered && isCorrectOption
        const showAsIncorrect = isAnswered && isSelectedOption && !isCorrectOption

        return (
          <label
            key={option.id}
            htmlFor={optionId}
            className={cn(
              'flex items-center gap-3 rounded-lg border-2 border-foreground bg-card px-4 py-3',
              !isAnswered && 'cursor-pointer',
              showAsCorrect && 'border-success bg-success/20',
              showAsIncorrect && 'border-fail bg-fail/20',
            )}
          >
            <RadioGroupItem value={option.id} id={optionId} />
            <span>{option.text}</span>
          </label>
        )
      })}
    </RadioGroup>
  )
}
