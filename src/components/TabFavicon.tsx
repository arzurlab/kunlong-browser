import React, { useEffect, useState } from 'react'
import { EyeOff, Globe, Loader2 } from 'lucide-react'
import { AppIconImage } from '@/components/AppIconImage'
import { faviconCandidates } from '@/lib/favicon'
import { isPrivateStartUrl, isStartPageUrl } from '@/lib/startPage'
import { useBrowserStore } from '@/store/useBrowserStore'
import type { Tab } from '@/types/api'

/** Tab favicon with loading state, start-page icon, broken-image fallback, and dark-mode contrast chip */
export const TabFavicon: React.FC<{ tab: Tab; active: boolean; className?: string; plate?: boolean }> = ({
  tab,
  active,
  className = 'w-3.5 h-3.5',
  plate = true
}) => {
  const loading = useBrowserStore((s) => !!s.loadingTabs[tab.id])
  const isStart = isStartPageUrl(tab.url)
  const [attempt, setAttempt] = useState(0)
  const sources = faviconCandidates(tab.url, tab.favicon)
  const src = sources[attempt]

  useEffect(() => {
    setAttempt(0)
  }, [tab.url, tab.favicon, loading])

  // Give a failed icon another chance when the user returns to this tab.
  useEffect(() => {
    if (active) setAttempt(0)
  }, [active])

  const icon = loading ? (
    <Loader2 className={`${className} shrink-0 animate-spin text-primary`} aria-label="Loading" />
  ) : src ? (
    <img
      key={src}
      src={src}
      alt=""
      className={`${className} shrink-0 rounded-[3px] object-contain`}
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setAttempt(attempt + 1)}
    />
  ) : isStart ? (
    isPrivateStartUrl(tab.url) ? (
      <EyeOff className={`${className} shrink-0 text-violet-500`} />
    ) : (
      <AppIconImage
        alt=""
        className={`${className} shrink-0`}
        draggable={false}
      />
    )
  ) : tab.isPrivate ? (
    <EyeOff className={`${className} shrink-0 text-violet-500`} />
  ) : (
    <Globe className={`${className} shrink-0 text-muted-foreground/80`} />
  )

  if (!plate) return icon
  return (
    <span className="w-[18px] h-[18px] shrink-0 flex items-center justify-center rounded-[5px] dark:bg-white/[0.07] bg-transparent">
      {icon}
    </span>
  )
}
