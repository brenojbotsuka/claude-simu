import { Link } from 'react-router-dom'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

/** Estado de erro quando o `resultId` da URL não corresponde a nenhum resultado persistido. */
export function ExamReportNotFoundState() {
  return (
    <Alert variant="destructive">
      <AlertTitle>Relatório não encontrado</AlertTitle>
      <AlertDescription>
        <p>Este link não corresponde a nenhum simulado concluído.</p>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/">Voltar à tela inicial</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/historico">Ver histórico</Link>
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  )
}
