import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { QuestionBankErrorState } from '@/features/home/components/QuestionBankErrorState'
import { QuestionBankLoadingSkeleton } from '@/features/home/components/QuestionBankLoadingSkeleton'
import type { ThemeSummary } from '@/domain/types'

export interface QuestionBankOverviewProps {
  status: 'loading' | 'error' | 'loaded'
  summaries: ThemeSummary[]
  onRetry: () => void
}

/** Visão geral do banco de questões: os 6 domínios com a contagem real de cada um. */
export function QuestionBankOverview({ status, summaries, onRetry }: QuestionBankOverviewProps) {
  const total = summaries.reduce((sum, summary) => sum + summary.questionCount, 0)

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl sm:text-4xl">Banco de Questões</h1>
        {status === 'loaded' && (
          <p className="text-muted-foreground">
            {total} questões em {summaries.length} domínios
          </p>
        )}
      </header>

      {status === 'loading' && <QuestionBankLoadingSkeleton />}
      {status === 'error' && <QuestionBankErrorState onRetry={onRetry} />}
      {status === 'loaded' && (
        <ul className="flex flex-col gap-3">
          {summaries.map((summary) => (
            <li key={summary.theme}>
              <Link
                to={`/banco-de-questoes/${encodeURIComponent(summary.theme)}`}
                className="flex items-center justify-between gap-4 rounded-lg border-2 border-foreground bg-card px-4 py-4 shadow-retro"
              >
                <span className="flex flex-col gap-0.5">
                  <span className="font-semibold">{summary.theme}</span>
                  <span className="font-mono text-sm text-muted-foreground">
                    {summary.questionCount} questões
                  </span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
