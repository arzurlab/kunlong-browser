import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/ipc'
import type { GoogleAuthStatus } from '@/types/api'
import { LogIn, LogOut, UserCircle2, Loader2 } from 'lucide-react'

interface GoogleAccountPanelProps {
  open: boolean
}

export const GoogleAccountPanel: React.FC<GoogleAccountPanelProps> = ({ open }) => {
  const [status, setStatus] = useState<GoogleAuthStatus | null>(null)
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    if (!open || !api.auth?.googleStatus) return
    let cancelled = false
    setLoading(true)
    setError(null)
    api.auth
      .googleStatus()
      .then((res) => {
        if (!cancelled) {
          setStatus(res)
          setImgFailed(false)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load account status.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open])

  const handleSignIn = async () => {
    if (!api.auth?.googleSignIn) return
    setBusy(true)
    setError(null)
    try {
      const next = await api.auth.googleSignIn()
      setStatus(next)
      setImgFailed(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleSignOut = async () => {
    if (!api.auth?.googleSignOut) return
    setBusy(true)
    setError(null)
    try {
      await api.auth.googleSignOut()
      setStatus((prev) => ({ configured: prev?.configured ?? true, user: null }))
      setImgFailed(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign out.')
    } finally {
      setBusy(false)
    }
  }

  const user = status?.user ?? null
  const initial = (user?.name || user?.email || '?').trim().charAt(0).toUpperCase() || '?'

  return (
    <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <UserCircle2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground">Kunlong Account (Google)</h3>
            <p className="text-xs text-muted-foreground">
              Optional sign-in using your system default browser.
            </p>
          </div>
        </div>
        {loading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground shrink-0 mt-1" />}
      </div>

      {status && !status.configured && !user && (
        <p className="text-xs text-muted-foreground rounded-lg bg-muted/50 border border-border/70 px-3 py-2">
          Google sign-in is not configured yet. Set{' '}
          <code className="font-mono text-[11px] text-foreground">GOOGLE_CLIENT_ID</code> in{' '}
          <code className="font-mono text-[11px] text-foreground">.env</code> (dev) or{' '}
          <code className="font-mono text-[11px] text-foreground">google-oauth.json</code> in your user data folder and restart Kunlong.
        </p>
      )}

      {status?.configured && !user && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
          <p className="text-xs text-muted-foreground">
            Opens your default browser to authenticate. This does not sign into Gmail or YouTube inside browser tabs.
          </p>
          <Button
            type="button"
            size="sm"
            onClick={handleSignIn}
            disabled={busy || loading}
            className="shrink-0 gap-1.5"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogIn className="w-3.5 h-3.5" />}
            {busy ? 'Waiting for browser…' : 'Sign in with Google'}
          </Button>
        </div>
      )}

      {user && (
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3 min-w-0">
            {user.picture && !imgFailed ? (
              <img
                src={user.picture}
                alt={user.name || user.email}
                onError={() => setImgFailed(true)}
                className="w-9 h-9 rounded-full object-cover border border-border shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-primary/15 text-primary font-semibold text-sm flex items-center justify-center border border-border shrink-0">
                {initial}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{user.name || user.email}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            disabled={busy}
            className="shrink-0 gap-1.5"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />}
            Sign out
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
