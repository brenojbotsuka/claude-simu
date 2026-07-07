import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { isAnswerCorrect } from '@/domain/examSession'
import type { Question } from '@/domain/types'
import { AnswerFeedback } from './AnswerFeedback'
import { AnswerOptionsList } from './AnswerOptionsList'

export interface QuestionPanelProps {
  question: Question
  /** Opção já registrada para esta questão, se houver. */
  selectedOptionId?: string
  onSelect: (optionId: string) => void
  /** Se existe alguma questão não respondida para onde avançar. */
  hasNextUnanswered: boolean
  onAdvance: () => void
  /** Finaliza o simulado e navega para o resultado (chamado quando não há mais questões pendentes). */
  onViewResult: () => void
}

/**
 * Questão atual do simulado: enunciado, alternativas, feedback após
 * responder, e o controle para avançar para a próxima não respondida. Move o
 * foco para o enunciado sempre que a questão exibida muda.
 */
export function QuestionPanel({
  question,
  selectedOptionId,
  onSelect,
  hasNextUnanswered,
  onAdvance,
  onViewResult,
}: QuestionPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [question.id])

  const isAnswered = selectedOptionId !== undefined

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 ref={headingRef} tabIndex={-1} className="text-xl outline-none sm:text-2xl">
          {question.prompt}
        </h2>
      </div>

      <AnswerOptionsList
        // Força remount ao trocar de questão: o RadioGroup do Radix guarda
        // internamente a última seleção quando `value` volta a ser
        // `undefined` (transição controlado -> "sem valor"), o que fazia uma
        // alternativa da questão anterior continuar marcada na próxima.
        key={question.id}
        question={question}
        selectedOptionId={selectedOptionId}
        onSelect={onSelect}
      />

      {isAnswered && (
        <AnswerFeedback
          isCorrect={isAnswerCorrect(question, selectedOptionId)}
          justification={question.justification}
        />
      )}

      <div className="flex justify-end">
        {hasNextUnanswered ? (
          <Button onClick={onAdvance}>Próxima questão não respondida &gt;</Button>
        ) : (
          <Button onClick={onViewResult}>Ver resultado</Button>
        )}
      </div>
    </div>
  )
}
