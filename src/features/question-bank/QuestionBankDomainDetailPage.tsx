import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { createQuestionBankRepository } from '@/repositories/instances'
import { QuestionBankDomainDetail } from './components/QuestionBankDomainDetail'

const questionBankRepository = createQuestionBankRepository()

/** Página de detalhe de um domínio do Banco de Questões. */
export function QuestionBankDomainDetailPage() {
  const { domain: encodedDomain } = useParams<{ domain: string }>()
  const domain = encodedDomain ? decodeURIComponent(encodedDomain) : ''

  const questionsQuery = useQuery({
    queryKey: ['questions'],
    queryFn: () => questionBankRepository.getQuestions(),
    retry: false,
  })

  const questionsForDomain = questionsQuery.data?.filter((q) => q.theme === domain) ?? []

  const status = questionsQuery.isLoading
    ? 'loading'
    : questionsQuery.isError
      ? 'error'
      : questionsQuery.isSuccess && questionsForDomain.length === 0
        ? 'not-found'
        : 'loaded'

  return (
    <QuestionBankDomainDetail
      status={status}
      domain={domain}
      questions={questionsForDomain}
      onRetry={() => questionsQuery.refetch()}
    />
  )
}
