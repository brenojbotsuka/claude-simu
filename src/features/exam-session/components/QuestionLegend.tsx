import { QUESTION_STATUS_PRESENTATION } from './questionStatusPresentation'

/** Legenda explicando os símbolos de estado usados no painel de progresso do simulado. */
export function QuestionLegend() {
  return (
    <dl className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
      {Object.values(QUESTION_STATUS_PRESENTATION).map(({ symbol, label }) => (
        <div key={label} className="flex items-center gap-1">
          <dt aria-hidden className="text-foreground">
            {symbol}
          </dt>
          <dd>{label}</dd>
        </div>
      ))}
    </dl>
  )
}
