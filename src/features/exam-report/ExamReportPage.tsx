import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { createExamHistoryRepository } from '@/repositories/instances'
import { ExamReportNotFoundState } from './components/ExamReportNotFoundState'
import { IncorrectQuestionsReview } from './components/IncorrectQuestionsReview'
import { ReportStatsCards } from './components/ReportStatsCards'
import { ReportSummaryBanner } from './components/ReportSummaryBanner'
import { ThemeScoreTable } from './components/ThemeScoreTable'

const examHistoryRepository = createExamHistoryRepository()

function ReportLoadingSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden>
      <Skeleton className="h-20 w-full rounded-lg" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Skeleton className="h-20 w-full rounded-lg" />
        <Skeleton className="h-20 w-full rounded-lg" />
        <Skeleton className="h-20 w-full rounded-lg" />
      </div>
      <Skeleton className="h-40 w-full rounded-lg" />
      <Skeleton className="h-40 w-full rounded-lg" />
    </div>
  )
}

/** Tela de relatório de um simulado finalizado: resumo, estatísticas, desempenho por domínio e revisão das incorretas. */
export function ExamReportPage() {
  const { resultId } = useParams<{ resultId: string }>()
  const navigate = useNavigate()

  const resultQuery = useQuery({
    queryKey: ['exam-result', resultId],
    queryFn: () => examHistoryRepository.get(resultId!),
    enabled: !!resultId,
    retry: false,
  })

  if (resultQuery.isLoading) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <ReportLoadingSkeleton />
      </div>
    )
  }

  if (resultQuery.isError || !resultQuery.data) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <ExamReportNotFoundState />
      </div>
    )
  }

  const result = resultQuery.data
  const themes = result.themeScores.map((score) => score.theme)

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <ReportSummaryBanner
        passed={result.passed}
        totalCorrect={result.totalCorrect}
        totalQuestions={result.totalQuestions}
        endReason={result.endReason}
      />

      <ReportStatsCards
        durationMs={result.durationMs}
        totalQuestions={result.totalQuestions}
        totalCorrect={result.totalCorrect}
      />

      <section className="flex flex-col gap-4">
        <h2 className="text-xl">Desempenho por domínio</h2>
        <ThemeScoreTable themeScores={result.themeScores} />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl">Revisão das questões incorretas</h2>
        <IncorrectQuestionsReview themes={themes} incorrectQuestions={result.incorrectQuestions} />
      </section>

      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={() => navigate('/')}>Novo Simulado</Button>
        <Button variant="outline" onClick={() => navigate('/historico')}>
          Voltar ao Histórico
        </Button>
      </div>
    </div>
  )
}
