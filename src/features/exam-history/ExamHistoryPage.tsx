import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { createExamHistoryRepository } from '@/repositories/instances'
import { THEME_SELECTION_SECTION_ID } from '@/features/home/components/ThemeSelectionGrid'
import { ExamHistoryEmptyState } from './components/ExamHistoryEmptyState'
import { ExamHistoryList } from './components/ExamHistoryList'

const examHistoryRepository = createExamHistoryRepository()

/** Tela de histórico completo de simulados concluídos. */
export function ExamHistoryPage() {
  const navigate = useNavigate()

  const historyQuery = useQuery({
    queryKey: ['exam-history'],
    queryFn: () => examHistoryRepository.listRecent(Number.MAX_SAFE_INTEGER),
    retry: false,
  })

  function handleStartFirstExam() {
    navigate('/')
    requestAnimationFrame(() => {
      document
        .getElementById(THEME_SELECTION_SECTION_ID)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl sm:text-4xl">Histórico de Simulados</h1>

      {historyQuery.isLoading && (
        <div className="flex flex-col gap-2" aria-hidden>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {historyQuery.isError && (
        <Alert variant="destructive">
          <AlertTitle>Não foi possível carregar o histórico</AlertTitle>
          <AlertDescription>
            <Button variant="outline" size="sm" onClick={() => historyQuery.refetch()}>
              Tentar novamente
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {historyQuery.isSuccess && historyQuery.data.length === 0 && (
        <ExamHistoryEmptyState onStartFirstExam={handleStartFirstExam} />
      )}

      {historyQuery.isSuccess && historyQuery.data.length > 0 && (
        <ExamHistoryList
          results={historyQuery.data}
          onSelect={(resultId) => navigate(`/relatorio/${resultId}`)}
        />
      )}
    </div>
  )
}
