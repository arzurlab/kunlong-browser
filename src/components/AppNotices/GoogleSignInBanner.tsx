import React, { useEffect, useState } from 'react'
import { AlertCircle, ExternalLink, X } from 'lucide-react'
import { api } from '@/lib/ipc'
import { buildExternalGoogleSignInUrl, isGoogleSignInRejectedUrl } from '@/lib/googleSignIn'

interface GoogleSignInBannerProps {
  url?: string
}

/**
 * Compact, dismissible fallback banner shown when the active tab lands on a
 * Google sign-in rejection page. Never modifies the page DOM or auto-launches
 * an external browser without an explicit click.
 */
export const GoogleSignInBanner: React.FC<GoogleSignInBannerProps> = ({ url }) => {
  const [dismissedUrl, setDismissedUrl] = useState<string | null>(null)
  const isRejected = isGoogleSignInRejectedUrl(url)

  useEffect(() => {
    if (!isRejected) setDismissedUrl(null)
  }, [isRejected, url])

  if (!url || !isRejected || dismissedUrl === url) return null

  const handleOpenExternal = () => {
    const targetUrl = buildExternalGoogleSignInUrl(url)
    if (api.navigation?.openExternal) {
      void api.navigation.openExternal(targetUrl).catch((err) => {
        console.warn('[GoogleSignInBanner] Failed to open external browser:', err)
      })
    }
  }

  return (
    <div
      role="status"
      style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      className="flex items-center justify-between gap-3 px-3 py-1.5 shrink-0 border-b border-amber-500/25 bg-amber-500/10 text-foreground text-xs relative z-20"
    >
      <div className="flex items-center gap-2 min-w-0">
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
        <span className="truncate">
          Google blocks sign-in in embedded browsers. Opening in your default browser won&apos;t copy session cookies back into Kunlong.
        </span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleOpenExternal}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-medium transition-colors cursor-pointer"
        >
          <ExternalLink className="h-3 w-3" />
          Open in default browser
        </button>
        <button
          type="button"
          onClick={() => setDismissedUrl(url)}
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
