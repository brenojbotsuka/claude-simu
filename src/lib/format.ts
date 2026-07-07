/** Formata uma razão (0–1) como percentual pt-BR com 1 casa decimal e vírgula, ex. `81,7%`. */
export function formatPercentage(ratio: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(ratio)
}

/** Formata uma duração em milissegundos como horas e minutos, ex. `1h37min`. */
export function formatDurationHm(durationMs: number): string {
  const totalMinutes = Math.round(durationMs / 60_000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${hours}h${String(minutes).padStart(2, '0')}min`
}

/** Formata uma duração em milissegundos como minutos e segundos, ex. `1min37s`. */
export function formatAverageTimeMs(durationMs: number): string {
  const totalSeconds = Math.round(durationMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}min${String(seconds).padStart(2, '0')}s`
}

/** Formata o texto de uma resposta escolhida — vazio vira `"(sem resposta)"`. */
export function formatChosenAnswer(text: string): string {
  return text === '' ? '(sem resposta)' : text
}
