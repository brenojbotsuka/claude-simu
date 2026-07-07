/** Limiares (em minutos) em que o cronômetro deve anunciar o tempo restante para leitores de tela. */
const ANNOUNCEMENT_THRESHOLDS_MIN = [30, 10, 5, 1] as const

type AnnouncementThresholdMin = (typeof ANNOUNCEMENT_THRESHOLDS_MIN)[number]

/**
 * Tempo restante até `deadline`, recalculado a partir do timestamp absoluto
 * de expiração — nunca armazenar "tempo restante" em si. Nunca negativo.
 */
export function getRemainingMs(deadline: string, now: Date = new Date()): number {
  return Math.max(0, new Date(deadline).getTime() - now.getTime())
}

/**
 * Limiar (em minutos) que `remainingMs` cruzou, para decidir se um anúncio de
 * leitor de tela deve ser disparado (30/10/5/1 min restantes). Retorna `null`
 * fora desses limiares — o cronômetro nunca deve anunciar a cada segundo.
 */
export function getTimeAnnouncementThreshold(remainingMs: number): AnnouncementThresholdMin | null {
  const remainingMinutes = Math.ceil(remainingMs / 60_000)
  return ANNOUNCEMENT_THRESHOLDS_MIN.find((threshold) => remainingMinutes === threshold) ?? null
}
