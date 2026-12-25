import React, { useState } from 'react'
import { ArrowUpCircle, ExternalLink, Loader2, RefreshCw } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { useUpdateState } from '@/hooks/useUpdateState'
import { getReleaseNotesUrl, getUpdateButtonMeta, updateStatusDescription } from '@/lib/updateStatus'
import { api } from '@/lib/ipc'
import { placeNewTab } from '@/lib/tabPlacement'
import { useBrowserStore } from '@/store/useBrowserStore'
import { useT } from '@/lib/i18n'

/**
 * Brave-style update pill in the top bar next to the menu button.
 * Hidden while up to date; appears automatically when a newer GitHub Release
 * is found, while downloading, and when ready to restart and install.
 */
export const UpdateButton: React.FC = () => {
  const t = useT()
  const state = useUpdateState()
  const [open, setOpen] = useState(false)
  const [installing, setInstalling] = useState(false)

  const meta = getUpdateButtonMeta(state)
  if (!meta.visible || !state) return null

  const pillCls =
    meta.phase === 'ready'
      ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
      : meta.phase === 'downloading'
      ? 'bg-primary/10 hover:bg-primary/20 text-primary border-primary/25'
      : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border-amber-500/35'

  const handleInstall = async (): Promise<void> => {
    if (installing || !meta.canInstall) return
    setInstalling(true)
    try {
      const ok = await api.essentials.updates.install()
      if (!ok) setInstalling(false)
    } catch {
      setInstalling(false)
    }
  }

  const handleOpenReleaseNotes = async (): Promise<void> => {
    setOpen(false)
    const store = useBrowserStore.getState()
    const spaceId = store.activeSpaceId || store.spaces[0]?.id
    if (!spaceId) return
    try {
      const tab = await api.tabs.create({
        spaceId,
        url: getReleaseNotesUrl(state.version),
        title: meta.versionLabel ? `Kunlong ${meta.versionLabel}` : 'Kunlong Releases'
      })
      placeNewTab(spaceId, tab, true)
    } catch {
      // ignore
    }
  }

  const heading =
    meta.phase === 'ready'
      ? 'Update ready'
      : meta.phase === 'downloading'
      ? 'Downloading update'
      : 'Update available'

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onMouseDown={(e) => e.stopPropagation()}
          title={meta.ariaLabel}
          aria-label={meta.ariaLabel}
          className={`h-6 px-2 flex items-center gap-1.5 rounded-full border text-[11px] font-semibold transition-colors cursor-pointer shrink-0 select-none animate-in fade-in zoom-in-95 duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${pillCls}`}
        >
          {meta.phase === 'downloading' ? (
            <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
          ) : (
            <ArrowUpCircle className="w-3.5 h-3.5 shrink-0" />
          )}
          <span className="hidden sm:inline leading-none whitespace-nowrap">{meta.label}</span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-72 rounded-2xl bg-popover/95 backdrop-blur-2xl border border-border shadow-2xl p-3.5 z-50 text-xs"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {meta.phase === 'downloading' ? (
              <Loader2 className="w-4 h-4 text-primary shrink-0 animate-spin" />
            ) : (
              <ArrowUpCircle
                className={`w-4 h-4 shrink-0 ${
                  meta.phase === 'ready' ? 'text-emerald-500' : 'text-amber-500'
                }`}
              />
            )}
            <span className="font-semibold text-foreground truncate">{heading}</span>
          </div>
          {meta.versionLabel && (
            <span className="px-1.5 py-0.5 rounded-md bg-muted border border-border/60 font-mono text-[10.5px] font-semibold text-foreground shrink-0">
              {meta.versionLabel}
            </span>
          )}
        </div>

        <p className="mt-2 text-[11.5px] text-muted-foreground leading-relaxed" aria-live="polite">
          {updateStatusDescription(state)}
        </p>

        {meta.phase === 'downloading' && (
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300"
              style={{ width: `${meta.percent ?? 15}%` }}
            />
          </div>
        )}

        {meta.phase === 'ready' && (
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            Your open tabs will be restored after restarting.
          </p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => void handleOpenReleaseNotes()}
            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <span>Release notes</span>
            <ExternalLink className="w-3 h-3" />
          </button>

          {meta.canInstall ? (
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => setOpen(false)}
              >
                Later
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-7 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5"
                disabled={installing}
                onClick={() => void handleInstall()}
              >
                <RefreshCw className={`w-3 h-3 ${installing ? 'animate-spin' : ''}`} />
                {t('Restart to update')}
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setOpen(false)}
            >
              Close
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
