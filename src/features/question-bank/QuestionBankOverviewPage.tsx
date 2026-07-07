import { useQuery } from '@tanstack/react-query'
import { deriveThemeSummaries } from '@/domain/theme'
import { createQuestionBankRepository } from '@/repositories/instances'
import { QuestionBankOverview } from './components/QuestionBankOverview'

const questionBankRepository = createQuestionBankRepository()

/** Página do Banco de Questões: carrega o banco e deriva os 6 domínios com suas contagens reais. */
export function QuestionBankOverviewPage() {
  const questionsQuery = useQuery({
    queryKey: ['questions'],
    queryFn: () => questionBankRepository.getQuestions(),
    retry: false,
  })

  const summaries = questionsQuery.data ? deriveThemeSummaries(questionsQuery.data) : []
  const status = questionsQuery.isLoading ? 'loading' : questionsQuery.isError ? 'error' : 'loaded'

  return (
    <QuestionBankOverview
      status={status}
      summaries={summaries}
      onRetry={() => questionsQuery.refetch()}
    />
  )
}
