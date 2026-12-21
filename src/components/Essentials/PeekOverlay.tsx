import React, { useEffect, useState } from 'react'
import { ExternalLink, Globe, X } from 'lucide-react'
import { peekHostLabel, sanitizePeekUrl } from '@/lib/peekUrl'
import { DEFAULT_WEB_PARTITION } from '@shared/webSession'
import { isPrivateWindow } from '@/lib/privateWindow'
import { openInNewTab } from './EssentialsRuntime'

/**
 * "Little Kunlong" — Arc-style floating Peek preview overlay.
 * Trigger with `window.dispatchEvent(new CustomEvent('tct:peek-url', { detail: { url } }))`.
 * Strictly allows only http/https URLs and inherits the current window's session partition.
 */
export const PeekOverlay: React.FC = () => {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    const onPeek = (e: Event) => {
      const detail = (e as CustomEvent<{ url?: unknown }>).detail
      const safe = sanitizePeekUrl(detail?.url)
      if (!safe) return
      setUrl(safe)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && url) {
        e.preventDefault()
        setUrl(null)
      }
    }
    window.addEventListener('tct:peek-url', onPeek)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('tct:peek-url', onPeek)
      window.removeEventListener('keydown', onKey)
    }
  }, [url])

  if (!url) return null

  const partition = isPrivateWindow ? 'private-tabs' : DEFAULT_WEB_PARTITION

  const promoteToTab = () => {
    void openInNewTab(url)
    setUrl(null)
  }

  return (
    <div
      className="fixed inset-0 z-[95] bg-background/60 backdrop-blur-sm flex items-center justify-center p-6"
      onClick={() => setUrl(null)}
    >
      <div
        role="dialog"
        aria-label="Peek preview"
        className="w-full max-w-4xl h-[78vh] rounded-2xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col animate-in fade-in-50 zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-11 px-3 border-b border-border bg-muted/40 flex items-center gap-2 shrink-0">
          <Globe className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <span className="text-xs font-medium text-foreground truncate flex-1 font-mono" title={url}>
            {peekHostLabel(url)}
          </span>
          <button
            type="button"
            onClick={promoteToTab}
            className="h-7 px-2.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-primary/90 shrink-0"
          >
            <ExternalLink className="w-3 h-3" /> Open in tab
          </button>
          <button
            type="button"
            onClick={() => setUrl(null)}
            className="h-7 w-7 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground flex items-center justify-center shrink-0"
            title="Close (Esc)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <webview
          src={url}
          partition={partition}
          className="w-full flex-1 bg-background"
          allowpopups={false as any}
          webpreferences="contextIsolation=yes, nodeIntegration=no, javascript=yes, sandbox=yes, webSecurity=yes, backgroundThrottling=yes"
        />
      </div>
    </div>
  )
}
