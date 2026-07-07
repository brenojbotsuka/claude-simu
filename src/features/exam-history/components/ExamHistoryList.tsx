import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { ExamEndReason, ExamResult } from '@/domain/types'
import { formatDurationHm } from '@/lib/format'

export interface ExamHistoryListProps {
  results: ExamResult[]
  onSelect: (resultId: string) => void
}

const END_REASON_LABEL: Record<ExamEndReason, string> = {
  submitted: 'Encerrado manualmente',
  expired: 'Encerrado por tempo esgotado',
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(iso))
}

function formatThemes(result: ExamResult): string {
  return result.themeScores.map((score) => score.theme).join(', ')
}

function describeResult(result: ExamResult): string {
  const date = formatDate(result.completedAt)
  const status = result.passed ? 'aprovado' : 'reprovado'
  return `Ver relatório do simulado de ${date}, ${status}, ${result.totalCorrect} de ${result.totalQuestions}`
}

/** Lista completa do histórico de simulados: cards empilhados no mobile, tabela no desktop. */
export function ExamHistoryList({ results, onSelect }: ExamHistoryListProps) {
  return (
    <>
      {/* Mobile: lista de cards empilhados, para não forçar scroll horizontal. */}
      <div className="flex flex-col gap-3 sm:hidden">
        {results.map((result) => (
          <Card
            key={result.id}
            role="button"
            tabIndex={0}
            aria-label={describeResult(result)}
            className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            onClick={() => onSelect(result.id)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSelect(result.id)
              }
            }}
          >
            <CardContent className="flex flex-col gap-2 px-4 py-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-mono">{formatDate(result.completedAt)}</span>
                <Badge variant={result.passed ? 'success' : 'fail'}>
                  {result.passed ? 'Aprovado' : 'Reprovado'}
                </Badge>
              </div>
              <span>{formatThemes(result)}</span>
              <div className="flex flex-wrap items-center gap-4 font-mono text-muted-foreground">
                <span>
                  {result.totalCorrect}/{result.totalQuestions}
                </span>
                <span>{formatDurationHm(result.durationMs)}</span>
              </div>
              <Badge variant="outline" className="w-fit">
                {END_REASON_LABEL[result.endReason]}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tablet/desktop: tabela completa. */}
      <div className="hidden sm:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Domínios</TableHead>
              <TableHead>Pontuação</TableHead>
              <TableHead>Tempo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Resultado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((result) => (
              <TableRow
                key={result.id}
                role="button"
                tabIndex={0}
                aria-label={describeResult(result)}
                className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                onClick={() => onSelect(result.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onSelect(result.id)
                  }
                }}
              >
                <TableCell className="font-mono">{formatDate(result.completedAt)}</TableCell>
                <TableCell>{formatThemes(result)}</TableCell>
                <TableCell className="font-mono">
                  {result.totalCorrect}/{result.totalQuestions}
                </TableCell>
                <TableCell className="font-mono">{formatDurationHm(result.durationMs)}</TableCell>
                <TableCell>
                  <Badge variant="outline">{END_REASON_LABEL[result.endReason]}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={result.passed ? 'success' : 'fail'}>
                    {result.passed ? 'Aprovado' : 'Reprovado'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
