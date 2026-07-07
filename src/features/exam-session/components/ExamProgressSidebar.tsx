import { getQuestionStatus, groupQuestionsByTheme } from '@/domain/examSession'
import type { ExamSession } from '@/domain/types'
import { QuestionLegend } from './QuestionLegend'
import { QuestionStatusIndicator } from './QuestionStatusIndicator'

export interface ExamProgressSidebarProps {
  session: ExamSession
}

/**
 * Painel de progresso do simulado: questões agrupadas por domínio (cada
 * grupo expansível), com o estado de cada uma e a questão atual destacada, e
 * a legenda dos símbolos usados. Distinto da navegação global do app
 * (`SidebarNav`/`AppShell`).
 */
export function ExamProgressSidebar({ session }: ExamProgressSidebarProps) {
  const groups = groupQuestionsByTheme(session)

  return (
    <aside aria-label="Progresso do simulado" className="flex h-full flex-col">
      <h2 className="border-b-2 border-foreground px-4 py-4 font-mono text-sm font-bold uppercase tracking-wide">
        Progresso
      </h2>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-2">
          {groups.map((group) => {
            const isCurrentGroup = group.questions.some((q) => q.id === session.currentQuestionId)

            return (
              <details key={group.theme} open={isCurrentGroup}>
                <summary className="cursor-pointer font-medium">
                  {group.theme} ({group.questions.length})
                </summary>
                <div className="mt-2 grid grid-cols-5 gap-1.5 pl-1">
                  {group.questions.map((question, index) => (
                    <QuestionStatusIndicator
                      key={question.id}
                      theme={group.theme}
                      questionNumber={index + 1}
                      status={getQuestionStatus(session, question)}
                      isCurrent={question.id === session.currentQuestionId}
                    />
                  ))}
                </div>
              </details>
            )
          })}
        </div>

        <QuestionLegend />
      </div>
    </aside>
  )
}
