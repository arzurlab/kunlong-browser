import { useCallback, useEffect, useState } from 'react'
import { PartyPopper, Sparkles } from 'lucide-react'
import { Fireworks } from './Fireworks'
import { newYearCountdown } from '@/lib/newYear'
import { useThemeStore } from '@/store/useThemeStore'
import { useBrowserStore } from '@/store/useBrowserStore'

export function NewYearCountdown({ compact = false }: { compact?: boolean }) {
  const enabled = useThemeStore((state) => state.accent === 'ide-new-year')
  return enabled ? <Countdown compact={compact} /> : null
}

function Countdown({ compact }: { compact: boolean }) {
  const animate = useBrowserStore((s) => !!s.settings && s.settings.themeAnimations !== false)
  const [now, setNow] = useState(() => new Date())
  const [preview, setPreview] = useState(false)
  const endPreview = useCallback(() => setPreview(false), [])
  useEffect(() => {
    let timer: number
    const tick = () => {
      window.clearTimeout(timer)
      if (document.hidden) return
      const date = new Date()
      setNow(date)
      const { milliseconds } = newYearCountdown(date)
      const interval = milliseconds > 0 && milliseconds <= 10000 ? 100 : 1000
      timer = window.setTimeout(tick, interval - (date.getTime() % interval))
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])

  const { year, celebrating, days, clock, finalClock, milliseconds } = newYearCountdown(now)
  // Only the single toolbar instance launches the show, even in split view.
  const midnight = celebrating && milliseconds > -12000
  useEffect(() => {
    if (midnight || !animate) setPreview(false)
  }, [midnight, animate])
  const label = celebrating ? `Happy New Year ${year}!` : `New Year ${year}`
  return (
    <>
      {animate && (compact ? midnight : preview && !midnight) && (
        <Fireworks onFinish={compact ? undefined : endPreview} />
      )}
      <div
        role="timer"
        aria-label={label}
        title={label}
        className={
          compact
            ? 'hidden xl:flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2 py-1 text-primary text-[11px]'
            : 'mx-auto mb-3 flex w-fit max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-primary/30 bg-gradient-to-r from-card via-primary/10 to-card px-4 py-2 text-primary shadow-sm'
        }
      >
        <Sparkles size={compact ? 13 : 17} aria-hidden />
        {(!compact || celebrating) && (
          <span className="text-xs font-semibold tracking-wide">{label}</span>
        )}
        {(!celebrating || finalClock) && (
          <span
            className={`font-mono font-semibold tabular-nums ${compact ? '' : 'text-lg tracking-wide'}`}
          >
            {days > 0 && `${days}d `}
            {finalClock ?? clock}
          </span>
        )}
        {animate && !compact && !midnight && (
          <button
            type="button"
            aria-label="Preview fireworks"
            title="Preview fireworks"
            aria-pressed={preview}
            className="motion-reduce:hidden rounded-full p-1.5 hover:bg-primary/15 focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => setPreview((active) => !active)}
          >
            <PartyPopper size={16} />
          </button>
        )}
      </div>
    </>
  )
}
