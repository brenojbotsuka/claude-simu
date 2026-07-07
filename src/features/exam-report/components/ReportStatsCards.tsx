import { Card, CardContent } from '@/components/ui/card'
import { formatAverageTimeMs, formatDurationHm } from '@/lib/format'

export interface ReportStatsCardsProps {
  durationMs: number
  totalQuestions: number
  totalCorrect: number
}

interface StatCardProps {
  label: string
  value: string
}

function StatCard({ label, value }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-1 px-6 py-4">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="font-mono text-xl">{value}</span>
      </CardContent>
    </Card>
  )
}

/** Cards de estatística do relatório: tempo total, tempo médio por questão, acertos/erros. */
export function ReportStatsCards({
  durationMs,
  totalQuestions,
  totalCorrect,
}: ReportStatsCardsProps) {
  const totalIncorrect = totalQuestions - totalCorrect
  const averageMs = totalQuestions > 0 ? durationMs / totalQuestions : 0

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard label="Tempo total" value={formatDurationHm(durationMs)} />
      <StatCard label="Tempo médio/questão" value={formatAverageTimeMs(averageMs)} />
      <StatCard label="Acertos/Erros" value={`${totalCorrect} / ${totalIncorrect}`} />
    </div>
  )
}
