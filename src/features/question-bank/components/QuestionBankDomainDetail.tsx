import { Link } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { QuestionBankErrorState } from '@/features/home/components/QuestionBankErrorState'
import { QuestionBankLoadingSkeleton } from '@/features/home/components/QuestionBankLoadingSkeleton'
import type { Question, ThemeId } from '@/domain/types'

export interface QuestionBankDomainDetailProps {
  status: 'loading' | 'error' | 'not-found' | 'loaded'
  domain: ThemeId
  questions: Question[]
  onRetry: () => void
}

/** Detalhe de um domínio do banco de questões: lista somente leitura de suas questões. */
export function QuestionBankDomainDetail({
  status,
  domain,
  questions,
  onRetry,
}: QuestionBankDomainDetailProps) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to="/banco-de-questoes" className="text-link underline-offset-4 hover:underline">
          ← Banco de Questões
        </Link>
      </nav>

      <header className="flex flex-col gap-1">
        <h1 className="text-3xl sm:text-4xl">{domain}</h1>
        {status === 'loaded' && <p className="text-muted-foreground">{questions.length} questões</p>}
      </header>

      {status === 'loading' && <QuestionBankLoadingSkeleton />}
      {status === 'error' && <QuestionBankErrorState onRetry={onRetry} />}

      {status === 'not-found' && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 px-6 py-8 text-center">
            <p className="text-muted-foreground">Domínio não encontrado.</p>
            <Link to="/banco-de-questoes" className="text-link underline-offset-4 hover:underline">
              Voltar ao banco de questões
            </Link>
          </CardContent>
        </Card>
      )}

      {status === 'loaded' && (
        <ol className="flex flex-col gap-4">
          {questions.map((question, index) => (
            <li key={question.id}>
              <Card>
                <CardContent className="flex flex-col gap-3 px-6 py-4">
                  <h2 className="text-lg font-semibold">Questão {index + 1}</h2>
                  <p>{question.prompt}</p>
                  <ul className="flex flex-col gap-1.5">
                    {question.options.map((option) => {
                      const isCorrect = option.id === question.correctOptionId
                      return (
                        <li key={option.id} className={isCorrect ? 'font-semibold' : undefined}>
                          {option.text}
                          {isCorrect && (
                            <>
                              <span aria-hidden> ✓</span>
                              <span className="sr-only"> (resposta correta)</span>
                            </>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold">Justificativa:</span> {question.justification}
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
