import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { EXAM_DURATION_MS, QUESTIONS_PER_THEME, generateExam } from '@/domain/exam'
import { deriveThemeSummaries, isSelectionValid } from '@/domain/theme'
import type { ExamConfig } from '@/domain/types'
import {
  createExamHistoryRepository,
  createExamSessionRepository,
  createQuestionBankRepository,
} from '@/repositories/instances'
import { ExamSummaryCard } from './components/ExamSummaryCard'
import { QuestionBankErrorState } from './components/QuestionBankErrorState'
import { QuestionBankLoadingSkeleton } from './components/QuestionBankLoadingSkeleton'
import { RecentExamsPreview } from './components/RecentExamsPreview'
import { THEME_SELECTION_SECTION_ID, ThemeSelectionGrid } from './components/ThemeSelectionGrid'
import { useThemeSelectionStore } from './store/useThemeSelectionStore'

/** Quantos simulados recentes mostrar na prévia (decisão assumida em design.md §7). */
const RECENT_EXAMS_LIMIT = 3

const questionBankRepository = createQuestionBankRepository()
const examHistoryRepository = createExamHistoryRepository()
const examSessionRepository = createExamSessionRepository()

/** Tela inicial: escolher 4 dos 6 temas, iniciar um simulado, ver os recentes. */
export function HomePage() {
  const navigate = useNavigate()

  const selectedThemeIds = useThemeSelectionStore((state) => state.selectedThemeIds)
  const toggleTheme = useThemeSelectionStore((state) => state.toggleTheme)
  const resetSelection = useThemeSelectionStore((state) => state.reset)

  // A seleção não persiste entre navegações — reinicia sempre que a tela monta.
  useEffect(() => {
    resetSelection()
  }, [resetSelection])

  // retry: false — o retry explícito é a própria ação "Tentar novamente" da UI,
  // não um retry silencioso automático do TanStack Query.
  const questionsQuery = useQuery({
    queryKey: ['questions'],
    queryFn: () => questionBankRepository.getQuestions(),
    retry: false,
  })

  const recentExamsQuery = useQuery({
    queryKey: ['recent-exams'],
    queryFn: () => examHistoryRepository.listRecent(RECENT_EXAMS_LIMIT),
    retry: false,
  })

  const summaries = useMemo(
    () => (questionsQuery.data ? deriveThemeSummaries(questionsQuery.data) : []),
    [questionsQuery.data],
  )

  const canStart = isSelectionValid(selectedThemeIds, summaries)

  const [isStarting, setIsStarting] = useState(false)

  async function handleStart() {
    if (!questionsQuery.data || !canStart || isStarting) return

    setIsStarting(true)
    try {
      const config: ExamConfig = {
        themeIds: selectedThemeIds,
        questionsPerTheme: QUESTIONS_PER_THEME,
        durationMs: EXAM_DURATION_MS,
      }
      const session = generateExam(config, questionsQuery.data)
      // Persistida aqui para já ser a fonte de verdade na primeira renderização de
      // `/prova/:sessionId` — o `state` da navegação vira só um fallback (design.md §6).
      await examSessionRepository.save(session)
      navigate(`/prova/${session.id}`, { state: { session } })
    } catch {
      // Ex.: localStorage cheio — permite ao usuário tentar de novo em vez de
      // deixar o botão preso em "iniciando" para sempre.
      setIsStarting(false)
    }
  }

  function handleViewHistory() {
    navigate('/historico')
  }

  function handleStartFirstExam() {
    document
      .getElementById(THEME_SELECTION_SECTION_ID)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const recentExamsStatus = recentExamsQuery.isLoading
    ? 'loading'
    : recentExamsQuery.isError
      ? 'error'
      : 'loaded'

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-2">
        <span className="font-mono text-xs font-bold tracking-wide text-link uppercase">
          Certificação Anthropic
        </span>
        <h1 className="text-3xl sm:text-4xl">Monte seu simulado</h1>
        <p className="text-muted-foreground">
          Escolha 4 dos 6 temas para gerar uma prova no formato oficial: 60 questões, 2 horas de
          duração.
        </p>
      </header>

      <ExamSummaryCard
        totalThemeCount={summaries.length}
        canStart={canStart && !isStarting}
        onStart={handleStart}
      />

      {questionsQuery.isLoading && <QuestionBankLoadingSkeleton />}
      {questionsQuery.isError && (
        <QuestionBankErrorState onRetry={() => questionsQuery.refetch()} />
      )}
      {questionsQuery.isSuccess && (
        <ThemeSelectionGrid
          summaries={summaries}
          selectedThemeIds={selectedThemeIds}
          onToggleTheme={toggleTheme}
        />
      )}

      <RecentExamsPreview
        status={recentExamsStatus}
        results={recentExamsQuery.data ?? []}
        onRetry={() => recentExamsQuery.refetch()}
        onViewAll={handleViewHistory}
        onStartFirstExam={handleStartFirstExam}
      />
    </div>
  )
}
