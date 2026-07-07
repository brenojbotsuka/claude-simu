import type { QuestionStatus } from '@/domain/examSession'

/** Símbolo e rótulo de cada estado de questão, compartilhados entre a legenda e os indicadores do painel de progresso. */
export const QUESTION_STATUS_PRESENTATION: Record<
  QuestionStatus,
  { symbol: string; label: string }
> = {
  unread: { symbol: '□', label: 'Não lida' },
  visited: { symbol: '◐', label: 'Visitada' },
  correct: { symbol: '✔', label: 'Correta' },
  incorrect: { symbol: '✖', label: 'Incorreta' },
}
