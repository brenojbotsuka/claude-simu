import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatPercentage } from '@/lib/format'
import type { ExamEndReason } from '@/domain/types'

export interface ReportSummaryBannerProps {
  passed: boolean
  totalCorrect: number
  totalQuestions: number
  endReason: ExamEndReason
}

const END_REASON_LABEL: Record<ExamEndReason, string> = {
  submitted: 'Encerrado manualmente',
  expired: 'Encerrado por tempo esgotado',
}

/** Resumo geral do resultado: aprovado/reprovado, acertos, percentual e como a sessão foi encerrada. */
export function ReportSummaryBanner({
  passed,
  totalCorrect,
  totalQuestions,
  endReason,
}: ReportSummaryBannerProps) {
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={passed ? 'success' : 'fail'} className="text-sm">
            {passed ? 'Aprovado' : 'Reprovado'}
          </Badge>
          <span className="font-mono text-sm">
            {totalCorrect}/{totalQuestions} acertos (
            {formatPercentage(totalCorrect / totalQuestions)})
          </span>
        </div>
        <Badge variant="outline">{END_REASON_LABEL[endReason]}</Badge>
      </CardContent>
    </Card>
  )
}
