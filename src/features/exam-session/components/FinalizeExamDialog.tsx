import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export interface FinalizeExamDialogProps {
  open: boolean
  /** Quantas questões ainda não têm resposta — contadas como erradas ao finalizar. */
  unansweredCount: number
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Confirmação exibida ao clicar em "Finalizar Simulado" quando há questões
 * sem resposta — avisa quantas serão contadas como erradas antes de encerrar
 * a sessão em definitivo.
 */
export function FinalizeExamDialog({
  open,
  unansweredCount,
  onConfirm,
  onCancel,
}: FinalizeExamDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(nextOpen) => !nextOpen && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Finalizar simulado?</AlertDialogTitle>
          <AlertDialogDescription>
            Você ainda tem {unansweredCount} questão{unansweredCount === 1 ? '' : 'ões'} sem
            resposta. Ela{unansweredCount === 1 ? '' : 's'} será{unansweredCount === 1 ? '' : 'ão'}{' '}
            contada{unansweredCount === 1 ? '' : 's'} como errada
            {unansweredCount === 1 ? '' : 's'}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Finalizar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
