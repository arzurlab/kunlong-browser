import React, { useEffect, useState } from 'react'
import { Eye, EyeOff, KeyRound, Lock, RotateCcw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { usePrivacyPin } from '@/hooks/usePrivacyPin'

type PinModalMode = 'setup' | 'enable' | 'disable' | 'reset' | null

interface PinInputProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  autoFocus?: boolean
  disabled?: boolean
}

const PinInputField: React.FC<PinInputProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoFocus,
  disabled
}) => {
  const [visible, setVisible] = useState(false)
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[11.5px] font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          inputMode="numeric"
          autoComplete="off"
          autoFocus={autoFocus}
          maxLength={16}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-9 pl-3 pr-9 rounded-lg border border-border bg-background/80 text-xs font-mono tracking-widest text-foreground placeholder:tracking-normal placeholder:font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-60"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide PIN' : 'Show PIN'}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          {visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  )
}

export const PrivacyPinSection: React.FC = () => {
  const { pinStatus, isPinActive, setInitialPin, setPinEnabled, changePin, removePin } = usePrivacyPin()
  const [modalMode, setModalMode] = useState<PinModalMode>(null)
  const [oldPin, setOldPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!modalMode || pinStatus.lockedUntil <= Date.now()) return
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= pinStatus.lockedUntil) window.clearInterval(timer)
    }, 500)
    return () => window.clearInterval(timer)
  }, [modalMode, pinStatus.lockedUntil])

  const openModal = (mode: Exclude<PinModalMode, null>): void => {
    setNow(Date.now())
    setOldPin('')
    setNewPin('')
    setConfirmPin('')
    setError('')
    setModalMode(mode)
  }

  const closeModal = (): void => {
    if (submitting) return
    setModalMode(null)
    setOldPin('')
    setNewPin('')
    setConfirmPin('')
    setError('')
  }

  const cooldownSeconds = pinStatus.lockedUntil > now ? Math.max(1, Math.ceil((pinStatus.lockedUntil - now) / 1000)) : 0

  const handleSwitchToggle = (checked: boolean): void => {
    if (checked) {
      openModal(pinStatus.hasPin ? 'enable' : 'setup')
    } else {
      openModal('disable')
    }
  }

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!modalMode || submitting || cooldownSeconds > 0) return
    setError('')

    if (modalMode === 'setup') {
      if (newPin.length < 4 || newPin.length > 16 || /\s/.test(newPin)) {
        setError('PIN must be 4-16 characters without spaces.')
        return
      }
      if (newPin !== confirmPin) {
        setError('New PIN and confirmation do not match.')
        return
      }
      setSubmitting(true)
      try {
        const res = await setInitialPin(newPin)
        if (!res.ok) {
          setError(res.error || 'Could not save PIN code.')
          return
        }
        toast.success('PIN code lock enabled')
        setModalMode(null)
      } finally {
        setSubmitting(false)
      }
      return
    }

    if (modalMode === 'enable' || modalMode === 'disable') {
      if (!oldPin) {
        setError('Please enter your PIN code.')
        return
      }
      const nextEnabled = modalMode === 'enable'
      setSubmitting(true)
      try {
        const res = await setPinEnabled(nextEnabled, oldPin)
        if (!res.ok) {
          setNow(Date.now())
          setError(res.error || 'Incorrect PIN code.')
          setOldPin('')
          return
        }
        toast.success(nextEnabled ? 'PIN code lock enabled' : 'PIN code lock disabled')
        setModalMode(null)
      } finally {
        setSubmitting(false)
      }
      return
    }

    if (modalMode === 'reset') {
      if (!oldPin) {
        setError('Please enter your old PIN code.')
        return
      }
      if (newPin.length < 4 || newPin.length > 16 || /\s/.test(newPin)) {
        setError('New PIN must be 4-16 characters without spaces.')
        return
      }
      if (newPin !== confirmPin) {
        setError('New PIN and confirmation do not match.')
        return
      }
      setSubmitting(true)
      try {
        const res = await changePin(oldPin, newPin)
        if (!res.ok) {
          setNow(Date.now())
          setError(res.error || 'Could not reset PIN code.')
          return
        }
        toast.success('PIN code updated')
        setModalMode(null)
      } finally {
        setSubmitting(false)
      }
    }
  }

  const handleRemovePin = async (): Promise<void> => {
    if (submitting || cooldownSeconds > 0) return
    if (!oldPin) {
      setError('Enter your old PIN code to remove the PIN.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const res = await removePin(oldPin)
      if (!res.ok) {
        setNow(Date.now())
        setError(res.error || 'Incorrect PIN code.')
        setOldPin('')
        return
      }
      toast.success('PIN code removed')
      setModalMode(null)
    } finally {
      setSubmitting(false)
    }
  }

  const modalCopy: Record<Exclude<PinModalMode, null>, { title: string; description: string; submitLabel: string }> = {
    setup: {
      title: 'Set Privacy PIN Code',
      description: 'Create a 4-16 character PIN code required to reveal the blurred browser or change lock settings.',
      submitLabel: 'Enable PIN Lock'
    },
    enable: {
      title: 'Enable PIN Code Lock',
      description: 'Enter your current PIN code to turn lock protection back on.',
      submitLabel: 'Enable PIN Lock'
    },
    disable: {
      title: 'Disable PIN Code Lock',
      description: 'Enter your current PIN code to turn off lock protection.',
      submitLabel: 'Disable PIN Lock'
    },
    reset: {
      title: 'Reset Privacy PIN Code',
      description: 'Enter your old PIN code first, then choose a new PIN code.',
      submitLabel: 'Save New PIN'
    }
  }

  const activeCopy = modalMode ? modalCopy[modalMode] : null

  return (
    <>
      <div className="ml-0 pl-3 py-2.5 pr-2.5 rounded-xl bg-muted/35 border border-border/80 flex items-center justify-between gap-3">
        <div className="min-w-0 pr-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Lock className={`w-3.5 h-3.5 shrink-0 ${isPinActive ? 'text-emerald-500' : 'text-muted-foreground'}`} />
            <p className="text-xs font-semibold text-foreground">
              PIN Code Lock
            </p>
            <Badge
              variant="subtle"
              className={`text-[9.5px] px-1.5 py-0 font-semibold ${
                isPinActive
                  ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/25'
                  : pinStatus.hasPin
                  ? 'bg-amber-500/15 text-amber-500 border-amber-500/25'
                  : 'text-muted-foreground'
              }`}
            >
              {isPinActive ? 'Active' : pinStatus.hasPin ? 'Disabled' : 'Not set'}
            </Badge>
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Require a PIN code to unlock the blurred browser, toggle lock protection, or reset the PIN
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {pinStatus.hasPin && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => openModal('reset')}
              className="h-7 px-2.5 text-[11px] gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset PIN</span>
            </Button>
          )}
          <Switch
            checked={isPinActive}
            onCheckedChange={handleSwitchToggle}
            aria-label="Toggle PIN code lock"
          />
        </div>
      </div>

      <Dialog open={modalMode !== null} onOpenChange={(next) => !next && closeModal()}>
        <DialogContent className="sm:max-w-[390px] z-[60]">
          {activeCopy && modalMode && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <DialogTitle className="text-sm">{activeCopy.title}</DialogTitle>
                </div>
                <DialogDescription className="text-xs pt-1">
                  {activeCopy.description}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3">
                {(modalMode === 'enable' || modalMode === 'disable' || modalMode === 'reset') && (
                  <PinInputField
                    id="privacy-old-pin"
                    label={modalMode === 'reset' ? 'Old PIN code' : 'Current PIN code'}
                    value={oldPin}
                    onChange={(v) => {
                      setOldPin(v)
                      if (error) setError('')
                    }}
                    placeholder="Enter current PIN"
                    autoFocus
                    disabled={submitting || cooldownSeconds > 0}
                  />
                )}

                {(modalMode === 'setup' || modalMode === 'reset') && (
                  <>
                    <PinInputField
                      id="privacy-new-pin"
                      label="New PIN code"
                      value={newPin}
                      onChange={(v) => {
                        setNewPin(v)
                        if (error) setError('')
                      }}
                      placeholder="4-16 characters (no spaces)"
                      autoFocus={modalMode === 'setup'}
                      disabled={submitting || cooldownSeconds > 0}
                    />
                    <PinInputField
                      id="privacy-confirm-pin"
                      label="Confirm new PIN code"
                      value={confirmPin}
                      onChange={(v) => {
                        setConfirmPin(v)
                        if (error) setError('')
                      }}
                      placeholder="Re-enter new PIN"
                      disabled={submitting || cooldownSeconds > 0}
                    />
                  </>
                )}

                {modalMode === 'enable' && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => openModal('reset')}
                      className="text-[11px] text-primary hover:underline cursor-pointer"
                    >
                      Change PIN using old PIN
                    </button>
                  </div>
                )}

                {(error || cooldownSeconds > 0) && (
                  <p className="text-[11.5px] text-destructive font-medium">
                    {cooldownSeconds > 0 ? `Too many incorrect attempts. Try again in ${cooldownSeconds}s.` : error}
                  </p>
                )}
              </div>

              <DialogFooter className="gap-2 sm:gap-2 flex-row items-center justify-between pt-1">
                {modalMode === 'reset' ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemovePin}
                    disabled={submitting || cooldownSeconds > 0}
                    className="h-8 px-2 text-[11px] text-destructive hover:text-destructive hover:bg-destructive/10 gap-1 mr-auto cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove PIN</span>
                  </Button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={closeModal}
                    disabled={submitting}
                    className="h-8 text-xs cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={submitting || cooldownSeconds > 0}
                    className="h-8 text-xs cursor-pointer"
                  >
                    {submitting ? 'Verifying...' : activeCopy.submitLabel}
                  </Button>
                </div>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
