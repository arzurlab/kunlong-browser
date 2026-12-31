import React, { useEffect, useState } from 'react'
import { AlertCircle, Copy, ExternalLink, X } from 'lucide-react'
import { api } from '@/lib/ipc'
import { googleAuthorizationRequest } from '@shared/googleAuthorization'
import {
  buildExternalGoogleSignInUrl,
  GMAIL_URL,
  GOOGLE_ACCOUNT_URL,
  isGoogleSignInRejectedUrl
} from '@/lib/googleSignIn'

export const GoogleSignInBanner: React.FC<{ url?: string }> = ({ url }) => {
  const request = googleAuthorizationRequest(url)
  if (request) return <SignInNotice key={request} target={request} oauth />
  if (!isGoogleSignInRejectedUrl(url)) return null

  const target = buildExternalGoogleSignInUrl(url)
  return <SignInNotice key={target} target={target} />
}

function SignInNotice({ target: initialTarget, oauth }: { target: string; oauth?: boolean }): React.ReactElement | null {
  const [target, setTarget] = useState(initialTarget)
  const gmail = target === GMAIL_URL
  const [dismissed, setDismissed] = useState(false)
  const [isDefault, setIsDefault] = useState<boolean>()
  const [message, setMessage] = useState('')
  const [opening, setOpening] = useState(false)
  const [hasChrome, setHasChrome] = useState(false)

  useEffect(() => {
    api.defaultBrowser.status().then(status => setIsDefault(status.isDefault)).catch(() => setIsDefault(false))
    api.auth?.hasChrome?.().then(setHasChrome).catch(() => setHasChrome(false))
  }, [])

  if (dismissed) return null

  async function openBrowser(chrome = false): Promise<void> {
    setOpening(true)
    try {
      if (oauth) {
        if (chrome) await api.auth.openGoogleAuthorizationInChrome(target)
        else await api.navigation.openExternal(target)
        setMessage('Finish in the other browser, then return to the app that requested access.')
      } else if (chrome) {
        await api.auth.openGmailInChrome()
        setMessage('Continue in Chrome. Signing in there leaves Kunlong signed out.')
      } else {
        await api.navigation.openExternal(target)
        setMessage('Continue in your default browser. Signing in there leaves Kunlong signed out.')
      }
    } catch {
      setMessage('Could not open your browser. Copy the link and paste it into Chrome, Edge or Firefox.')
    } finally {
      setOpening(false)
    }
  }

  async function copyLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(target)
      if (oauth) {
        setMessage('Paste the link into Chrome, Edge or Firefox. Keep this sign-in link private.')
        return
      }
      setMessage(gmail
        ? 'Gmail link copied. Paste it into Chrome, Edge or Firefox. Kunlong will stay signed out.'
        : 'Link copied. Paste it into Chrome, Edge or Firefox. Kunlong will stay signed out.')
    } catch {
      setMessage(oauth ? 'Could not copy the link. Restart sign-in from the original app.' :
        `Could not copy the link. Open ${gmail ? 'mail.google.com' : 'accounts.google.com'} in Chrome, Edge or Firefox.`)
    }
  }

  return (
    <div
      style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      className="flex flex-wrap items-center justify-between gap-3 px-3 py-1.5 shrink-0 border-b border-amber-500/25 bg-amber-500/10 text-foreground text-xs relative z-20"
    >
      <div role="status" className="flex flex-1 items-center gap-2 min-w-[12rem]">
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
        <span>
          {message || (oauth
            ? 'Google may block sign-in here. Continue in another browser to authorize the app. Kunlong won’t share that session.'
            : isDefault
            ? 'Google rejected sign-in. Copy the link to try another browser.'
            : 'Google rejected sign-in. You can try another browser.')}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {initialTarget === GOOGLE_ACCOUNT_URL && (
          <select
            aria-label="Destination"
            className="rounded-md bg-background text-foreground px-2 py-1"
            value={target}
            disabled={opening}
            onChange={event => {
              setTarget(event.target.value === GMAIL_URL ? GMAIL_URL : GOOGLE_ACCOUNT_URL)
              setMessage('')
            }}
          >
            <option value={GOOGLE_ACCOUNT_URL}>Google Account</option>
            <option value={GMAIL_URL}>Gmail</option>
          </select>
        )}
        {hasChrome && (oauth || gmail || initialTarget === GOOGLE_ACCOUNT_URL) && (
          <button
            type="button"
            disabled={opening}
            onClick={() => openBrowser(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500 hover:bg-amber-400 text-black font-medium"
          >
            <ExternalLink className="h-3 w-3" />
            {oauth ? 'Continue in Chrome' : 'Open Gmail in Chrome'}
          </button>
        )}
        {isDefault === false && (
          <button
            type="button"
            disabled={opening}
            onClick={() => openBrowser()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500 hover:bg-amber-400 text-black font-medium transition-colors cursor-pointer"
          >
            <ExternalLink className="h-3 w-3" />
            {gmail ? 'Open Gmail in default browser' : 'Open in default browser'}
          </button>
        )}
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md hover:bg-foreground/10 cursor-pointer"
        >
          <Copy className="h-3 w-3" />
          {gmail ? 'Copy Gmail link' : 'Copy sign-in link'}
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
          title="Dismiss"
          className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
