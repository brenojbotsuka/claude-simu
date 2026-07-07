import { useId } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { ExamResult } from '@/domain/types'

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(iso))
}

function formatDuration(durationMs: number): string {
  const totalMinutes = Math.round(durationMs / 60_000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${hours}h${String(minutes).padStart(2, '0')}`
}

function formatThemes(result: ExamResult): string {
  return result.themeScores.map((score) => score.theme).join(', ')
}

export interface RecentExamsPreviewProps {
  status: 'loading' | 'error' | 'loaded'
  results: ExamResult[]
  onRetry: () => void
  onViewAll: () => void
  onStartFirstExam: () => void
}

/** Seção "Simulados recentes": prévia dos últimos resultados + link para o histórico completo. */
export function RecentExamsPreview({
  status,
  results,
  onRetry,
  onViewAll,
  onStartFirstExam,
}: RecentExamsPreviewProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 id={headingId} className="text-xl">
          Simulados recentes
        </h2>
        <Button variant="link" onClick={onViewAll}>
          Ver histórico completo →
        </Button>
      </div>

      {status === 'loading' && (
        <div className="flex flex-col gap-2" aria-hidden>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {status === 'error' && (
        <Alert variant="destructive">
          <AlertTitle>Não foi possível carregar os simulados recentes</AlertTitle>
          <AlertDescription>
            <Button variant="outline" size="sm" onClick={onRetry}>
              Tentar novamente
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {status === 'loaded' && results.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 px-6 py-8 text-center">
            <p className="text-muted-foreground">Você ainda não fez nenhum simulado.</p>
            <Button onClick={onStartFirstExam}>Fazer meu primeiro simulado</Button>
          </CardContent>
        </Card>
      )}

      {status === 'loaded' && results.length > 0 && (
        <>
          {/* Mobile: lista de cards empilhados, para não forçar scroll horizontal. */}
          <div className="flex flex-col gap-3 sm:hidden">
            {results.map((result) => (
              <Card key={result.id}>
                <CardContent className="flex flex-col gap-2 px-4 py-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-mono">{formatDate(result.completedAt)}</span>
                    <Badge variant={result.passed ? 'success' : 'fail'}>
                      {result.passed ? 'Aprovado' : 'Reprovado'}
                    </Badge>
                  </div>
                  <span>{formatThemes(result)}</span>
                  <div className="flex items-center gap-4 font-mono text-muted-foreground">
                    <span>
                      {result.totalCorrect}/{result.totalQuestions}
                    </span>
                    <span>{formatDuration(result.durationMs)}</span>
                  </div>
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
                  <TableHead>Temas</TableHead>
                  <TableHead>Pontuação</TableHead>
                  <TableHead>Tempo</TableHead>
                  <TableHead>Resultado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result) => (
                  <TableRow key={result.id}>
                    <TableCell className="font-mono">{formatDate(result.completedAt)}</TableCell>
                    <TableCell>{formatThemes(result)}</TableCell>
                    <TableCell className="font-mono">
                      {result.totalCorrect}/{result.totalQuestions}
                    </TableCell>
                    <TableCell className="font-mono">
                      {formatDuration(result.durationMs)}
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
      )}
    </section>
  )
}
