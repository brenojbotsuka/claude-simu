import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

export interface QuestionBankErrorStateProps {
  onRetry: () => void
}

/**
 * Estado de erro quando o carregamento/validação do banco de questões falha.
 * Mensagem genérica única (não diferencia causa técnica) — decisão registrada
 * em `.sdd/tela-inicial/design.md` §7.
 */
export function QuestionBankErrorState({ onRetry }: QuestionBankErrorStateProps) {
  return (
    <Alert variant="destructive">
      <AlertTitle>Não foi possível carregar as questões</AlertTitle>
      <AlertDescription>
        <p>Verifique sua conexão e tente novamente.</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          Tentar novamente
        </Button>
      </AlertDescription>
    </Alert>
  )
}
