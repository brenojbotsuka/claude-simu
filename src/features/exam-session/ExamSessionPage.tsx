import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { countUnanswered, findNextUnansweredQuestionId } from '@/domain/examSession'
import type { ExamSession } from '@/domain/types'
import { createExamHistoryRepository, createExamSessionRepository } from '@/repositories/instances'
import { ExamProgressSidebar } from './components/ExamProgressSidebar'
import { ExamSessionNotFoundState } from './components/ExamSessionNotFoundState'
import { ExamTimer } from './components/ExamTimer'
import { FinalizeExamDialog } from './components/FinalizeExamDialog'
import { QuestionPanel } from './components/QuestionPanel'
import { useExamSessionStore } from './store/useExamSessionStore'

const examSessionRepository = createExamSessionRepository()
const examHistoryRepository = createExamHistoryRepository()

interface LocationState {
  session?: ExamSession
}

/** Tela de execução do simulado: responder as questões uma de cada vez, com painel de progresso e cronômetro. */
export function ExamSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const incomingSession = (location.state as LocationState | null)?.session

  const session = useExamSessionStore((state) => state.session)
  const status = useExamSessionStore((state) => state.status)
  const hydrate = useExamSessionStore((state) => state.hydrate)
  const answer = useExamSessionStore((state) => state.answer)
  const advanceToNextUnanswered = useExamSessionStore((state) => state.advanceToNextUnanswered)
  const finalize = useExamSessionStore((state) => state.finalize)

  const [isProgressOpen, setIsProgressOpen] = useState(false)
  const [isFinalizeDialogOpen, setIsFinalizeDialogOpen] = useState(false)
  const hasFinalizedRef = useRef(false)

  useEffect(() => {
    if (!sessionId) return
    void hydrate(examSessionRepository, sessionId, incomingSession)
    // incomingSession só importa na primeira hidratação de cada sessionId; recriá-lo a cada
    // render (novo objeto de `location.state`) não deve disparar uma nova hidratação.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, hydrate])

  async function handleFinalize(reason: 'submitted' | 'expired') {
    if (hasFinalizedRef.current) return
    hasFinalizedRef.current = true

    const result = await finalize(examSessionRepository, examHistoryRepository, reason)
    if (result) navigate(`/relatorio/${result.id}`)
  }

  function handleFinalizeClick() {
    if (!session) return
    if (countUnanswered(session) > 0) {
      setIsFinalizeDialogOpen(true)
      return
    }
    void handleFinalize('submitted')
  }

  if (status === 'loading') return null
  if (status === 'error' || !session) return <ExamSessionNotFoundState />

  const currentQuestion = session.questions.find((q) => q.id === session.currentQuestionId)
  if (!currentQuestion) return <ExamSessionNotFoundState />

  const currentIndex = session.questions.indexOf(currentQuestion)
  const hasNextUnanswered =
    findNextUnansweredQuestionId(session, session.currentQuestionId) !== null

  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      <div className="lg:w-64 lg:shrink-0 lg:border-r-2 lg:border-foreground lg:bg-card">
        <div className="px-4 py-4 sm:px-6 lg:hidden">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-between"
            aria-expanded={isProgressOpen}
            aria-controls="exam-progress-panel"
            onClick={() => setIsProgressOpen((open) => !open)}
          >
            Progresso {isProgressOpen ? '▴' : '▾'}
          </Button>
        </div>
        <div id="exam-progress-panel" className={isProgressOpen ? 'block' : 'hidden lg:block'}>
          <ExamProgressSidebar session={session} />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-foreground px-4 py-4 font-mono text-sm sm:px-6 lg:px-8">
          <span className="font-bold uppercase tracking-wide">Simulado Anthropic</span>
          <div className="flex items-center gap-4">
            <span>
              Questão {currentIndex + 1}/{session.questions.length}
            </span>
            <ExamTimer deadline={session.deadline} onExpire={() => void handleFinalize('expired')} />
            <Button variant="outline" size="sm" onClick={handleFinalizeClick}>
              Finalizar
            </Button>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
          <QuestionPanel
            question={currentQuestion}
            selectedOptionId={session.answers[currentQuestion.id]}
            onSelect={(optionId) =>
              void answer(examSessionRepository, currentQuestion.id, optionId)
            }
            hasNextUnanswered={hasNextUnanswered}
            onAdvance={() => void advanceToNextUnanswered(examSessionRepository)}
            onViewResult={() => void handleFinalize('submitted')}
          />
        </div>
      </div>

      <FinalizeExamDialog
        open={isFinalizeDialogOpen}
        unansweredCount={countUnanswered(session)}
        onCancel={() => setIsFinalizeDialogOpen(false)}
        onConfirm={() => {
          setIsFinalizeDialogOpen(false)
          void handleFinalize('submitted')
        }}
      />
    </div>
  )
}
