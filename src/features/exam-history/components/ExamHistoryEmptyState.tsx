import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export interface ExamHistoryEmptyStateProps {
  onStartFirstExam: () => void
}

/** Estado exibido quando ainda não há nenhum simulado concluído no histórico. */
export function ExamHistoryEmptyState({ onStartFirstExam }: ExamHistoryEmptyStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 px-6 py-8 text-center">
        <p className="text-muted-foreground">Você ainda não concluiu nenhum simulado.</p>
        <Button onClick={onStartFirstExam}>Fazer meu primeiro simulado</Button>
      </CardContent>
    </Card>
  )
}
