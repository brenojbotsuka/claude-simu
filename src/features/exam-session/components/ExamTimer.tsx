import { useEffect, useRef, useState } from 'react'
import { getRemainingMs, getTimeAnnouncementThreshold } from '@/domain/timer'
import { cn } from '@/lib/utils'

export interface ExamTimerProps {
  /** Timestamp absoluto (ISO) de expiração da sessão. */
  deadline: string
  /** Chamado exatamente uma vez quando o tempo restante chega a zero. */
  onExpire?: () => void
}

function formatHms(remainingMs: number): string {
  const totalSeconds = Math.floor(remainingMs / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds].map((unit) => String(unit).padStart(2, '0')).join(':')
}

function announcementMessage(remainingMinutes: number): string {
  return `${remainingMinutes} minuto${remainingMinutes === 1 ? '' : 's'} restante${remainingMinutes === 1 ? '' : 's'} de simulado.`
}

/**
 * Cronômetro regressivo do simulado: recalcula o tempo restante a cada
 * render a partir do `deadline` absoluto (nunca guarda "tempo restante" em
 * si). Uma região `aria-live` visualmente oculta só muda de conteúdo nos
 * limiares de 30/10/5/1 min restantes, escalando de `polite` para
 * `assertive` no limiar final — nunca anuncia a cada segundo.
 */
export function ExamTimer({ deadline, onExpire }: ExamTimerProps) {
  const [now, setNow] = useState(() => new Date())
  const [announcement, setAnnouncement] = useState('')
  const [lastAnnouncedThreshold, setLastAnnouncedThreshold] = useState<number | null>(null)
  const hasExpiredRef = useRef(false)

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(intervalId)
  }, [])

  const remainingMs = getRemainingMs(deadline, now)
  const threshold = getTimeAnnouncementThreshold(remainingMs)

  useEffect(() => {
    if (remainingMs === 0 && !hasExpiredRef.current) {
      hasExpiredRef.current = true
      onExpire?.()
    }
  }, [remainingMs, onExpire])

  // Ajuste de estado durante a renderização (padrão documentado do React para
  // "lembrar" um valor entre renders sem efeito): dispara uma única
  // re-renderização extra quando o limiar muda, sem chegar a pintar o DOM
  // intermediário.
  if (threshold !== null && threshold !== lastAnnouncedThreshold) {
    setLastAnnouncedThreshold(threshold)
    setAnnouncement(announcementMessage(threshold))
  }

  const isFinalThreshold = lastAnnouncedThreshold === 1

  return (
    <div className="flex items-center gap-1 font-mono text-sm">
      <span aria-hidden className={cn(remainingMs === 0 && 'text-destructive')}>
        ⏱ {formatHms(remainingMs)}
      </span>
      <span className="sr-only" role="timer">
        {formatHms(remainingMs)} restantes
      </span>
      <span aria-live={isFinalThreshold ? 'assertive' : 'polite'} className="sr-only">
        {announcement}
      </span>
    </div>
  )
}
