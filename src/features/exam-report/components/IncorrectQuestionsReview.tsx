import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import type { IncorrectQuestionRecord, ThemeId } from '@/domain/types'
import { IncorrectQuestionCard } from './IncorrectQuestionCard'
import { NoMistakesMessage } from './NoMistakesMessage'

export interface IncorrectQuestionsReviewProps {
  /** Todos os temas do simulado (inclusive os sem nenhuma incorreta), na ordem de exibição. */
  themes: ThemeId[]
  incorrectQuestions: IncorrectQuestionRecord[]
}

/**
 * Acordeão de revisão das questões incorretas, agrupadas por domínio —
 * `type="multiple"` permite expandir vários domínios simultaneamente, cada
 * um independente dos demais.
 */
export function IncorrectQuestionsReview({
  themes,
  incorrectQuestions,
}: IncorrectQuestionsReviewProps) {
  return (
    <Accordion type="multiple">
      {themes.map((theme) => {
        const questionsForTheme = incorrectQuestions.filter((q) => q.theme === theme)

        return (
          <AccordionItem key={theme} value={theme}>
            <AccordionTrigger>
              {theme} ({questionsForTheme.length} incorreta{questionsForTheme.length === 1 ? '' : 's'})
            </AccordionTrigger>
            <AccordionContent>
              {questionsForTheme.length === 0 ? (
                <NoMistakesMessage />
              ) : (
                <div className="flex flex-col gap-3">
                  {questionsForTheme.map((question) => (
                    <IncorrectQuestionCard key={question.questionId} question={question} />
                  ))}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}
