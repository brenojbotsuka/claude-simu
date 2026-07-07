import { Link } from 'react-router-dom'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

/**
 * Estado de erro quando não há sessão (nem em memória, nem persistida) para
 * o `sessionId` da URL — requisito funcional 12 de `.sdd/realizar-simulado`.
 */
export function ExamSessionNotFoundState() {
  return (
    <Alert variant="destructive">
      <AlertTitle>Simulado não encontrado</AlertTitle>
      <AlertDescription>
        <p>Este link não corresponde a nenhum simulado em andamento.</p>
        <Button asChild variant="outline" size="sm">
          <Link to="/">Voltar à tela inicial</Link>
        </Button>
      </AlertDescription>
    </Alert>
  )
}
