import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { EXAM_DURATION_MS, QUESTIONS_PER_THEME } from '@/domain/exam'
import { REQUIRED_THEME_COUNT } from '@/domain/theme'

const TOTAL_QUESTIONS = QUESTIONS_PER_THEME * REQUIRED_THEME_COUNT
const DURATION_HOURS = EXAM_DURATION_MS / (60 * 60 * 1000)

export interface ExamSummaryCardProps {
  /** Quantos temas existem no banco ao todo (para o rótulo "4 de N temas"). */
  totalThemeCount: number
  /** Se a seleção atual já permite iniciar o simulado (exatamente 4 temas válidos). */
  canStart: boolean
  onStart: () => void
}

/** Card "Novo simulado": resumo fixo do formato da prova + ação de iniciar. */
export function ExamSummaryCard({ totalThemeCount, canStart, onStart }: ExamSummaryCardProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-start gap-4 px-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Novo simulado</h2>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="font-mono">
              {TOTAL_QUESTIONS} questões
            </Badge>
            <Badge variant="outline" className="font-mono">
              {REQUIRED_THEME_COUNT} de {totalThemeCount} temas
            </Badge>
            <Badge variant="outline" className="font-mono">
              {DURATION_HOURS} horas
            </Badge>
          </div>
        </div>
        <Button size="lg" disabled={!canStart} onClick={onStart} className="w-full sm:w-auto">
          Iniciar simulado
        </Button>
      </CardContent>
    </Card>
  )
}
