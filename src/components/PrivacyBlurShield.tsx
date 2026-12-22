import React, { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, Lock, MonitorOff } from 'lucide-react'
import { useBrowserStore } from '@/store/useBrowserStore'
import { usePrivacyPin } from '@/hooks/usePrivacyPin'
import { shortcutLabel } from '@/lib/shortcuts'

const PrivacyBlurShieldInner: React.FC = () => {
  const setBrowserBlurred = useBrowserStore((s) => s.setBrowserBlurred)
  const { pinStatus, isPinActive, verifyPin } = usePrivacyPin()

  const [pin, setPin] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const id = window.setTimeout(() => inputRef.current?.focus(), 20)
    const onFocusPin = (): void => {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
    window.addEventListener('tct:focus-privacy-pin', onFocusPin)
    return () => {
      window.clearTimeout(id)
      window.removeEventListener('tct:focus-privacy-pin', onFocusPin)
    }
  }, [isPinActive])

  useEffect(() => {
    if (pinStatus.lockedUntil <= Date.now()) return
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= pinStatus.lockedUntil) {
        window.clearInterval(timer)
      }
    }, 500)
    return () => window.clearInterval(timer)
  }, [pinStatus.lockedUntil])

  const cooldownSeconds = pinStatus.lockedUntil > now ? Math.max(1, Math.ceil((pinStatus.lockedUntil - now) / 1000)) : 0

  const handleUnlock = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (submitting || cooldownSeconds > 0) return
    if (!pin) {
      setError('Please enter your PIN code.')
      inputRef.current?.focus()
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const res = await verifyPin(pin)
      if (res.ok) {
        setPin('')
        setBrowserBlurred(false)
      } else {
        setNow(Date.now())
        setError(res.error || 'Incorrect PIN code.')
        setPin('')
        inputRef.current?.focus()
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      data-privacy-shield="true"
      role="dialog"
      aria-modal="true"
      aria-label={isPinActive ? 'Browser locked' : 'Browser screen hidden'}
      className="fixed inset-0 z-[9990] flex flex-col items-center justify-center bg-background/65 backdrop-blur-2xl select-none"
    >
      <div className="fixed top-0 left-0 right-0 h-10 app-drag" />
      <div className="flex flex-col items-center text-center px-7 py-6 rounded-2xl border border-border/80 bg-card/90 shadow-2xl max-w-xs w-[88vw] app-no-drag">
        <div className="w-12 h-12 rounded-2xl bg-primary/15 border border-primary/25 text-primary flex items-center justify-center mb-3.5">
          {isPinActive ? <Lock className="w-6 h-6" /> : <MonitorOff className="w-6 h-6" />}
        </div>

        <h2 className="text-sm font-semibold text-foreground">
          {isPinActive ? 'Browser locked' : 'Browser screen hidden'}
        </h2>
        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
          {isPinActive
            ? 'Enter your PIN code to unlock and reveal your tabs.'
            : 'Your tabs and pages are blurred while you are away.'}
        </p>

        {isPinActive ? (
          <form onSubmit={handleUnlock} className="w-full mt-4 space-y-2.5">
            <div className="relative">
              <input
                ref={inputRef}
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                maxLength={16}
                disabled={cooldownSeconds > 0 || submitting}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value)
                  if (error) setError('')
                }}
                placeholder="Enter PIN code"
                aria-label="PIN code"
                className="w-full h-9 pl-3 pr-9 rounded-xl border border-border bg-background/80 text-center text-sm font-mono tracking-widest text-foreground placeholder:tracking-normal placeholder:font-sans placeholder:text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-60"
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            {(error || cooldownSeconds > 0) && (
              <p className="text-[11px] text-destructive font-medium">
                {cooldownSeconds > 0 ? `Too many incorrect attempts. Try again in ${cooldownSeconds}s.` : error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || cooldownSeconds > 0}
              className="w-full h-9 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60 text-xs font-semibold transition-colors cursor-pointer"
            >
              {submitting ? 'Verifying...' : 'Unlock browser'}
            </button>
          </form>
        ) : (
          <button
            type="button"
            autoFocus
            onClick={() => setBrowserBlurred(false)}
            className="mt-4 w-full h-9 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold transition-colors cursor-pointer"
          >
            Reveal browser
          </button>
        )}

        <p className="mt-2.5 text-[11px] text-muted-foreground font-mono">
          {shortcutLabel('toggle-blur-browser')}
        </p>
      </div>
    </div>
  )
}

export const PrivacyBlurShield: React.FC = () => {
  const browserBlurred = useBrowserStore((s) => s.browserBlurred)
  if (!browserBlurred) return null
  return <PrivacyBlurShieldInner />
}
