import React from 'react'
import browserLogo from '@/assets/logo-sm.png'
import { useBrowserStore } from '@/store/useBrowserStore'
import { openStartPageTab } from '@/lib/startPage'
import { useT } from '@/lib/i18n'

const CHANNEL_CLS: Record<string, string> = {
  nova: 'bg-purple-500/15 text-purple-400 border border-purple-500/25',
  deep: 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25',
  canary: 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
}

/** Kunlong logo + name (+ channel badge on non-stable builds), used in both tab layouts */
export const BrandMark: React.FC<{ className?: string; nameClassName?: string }> = ({
  className = '',
  nameClassName = 'hidden xl:inline'
}) => {
  const channel = useBrowserStore((s) => s.appInfo?.channel)
  const t = useT()
  return (
    <button
      type="button"
      onClick={() => void openStartPageTab()}
      onDoubleClick={(e) => e.stopPropagation()}
      title={t('New Tab')}
      aria-label={t('New Tab')}
      className={`app-no-drag flex items-center gap-1.5 px-1.5 py-1 rounded-lg font-semibold text-foreground shrink-0 hover:bg-muted/80 active:scale-95 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${className}`}
    >
      <img src={browserLogo} alt="Kunlong" className="w-4 h-4 object-contain" draggable={false} />
      <span className={`tracking-wide text-[13px] font-semibold ${nameClassName}`}>Kunlong</span>
      {channel && channel !== 'stable' && (
        <span
          className={`h-3.5 px-1.5 rounded-full text-[8px] font-semibold uppercase tracking-wider inline-flex items-center justify-center leading-none shrink-0 ${
            CHANNEL_CLS[channel] ?? CHANNEL_CLS.canary
          }`}
        >
          {channel}
        </span>
      )}
    </button>
  )
}
