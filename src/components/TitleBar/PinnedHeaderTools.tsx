import React from 'react'
import { Moon, Sun } from 'lucide-react'
import { HEADER_FEATURES, useHeaderPins } from '@/lib/headerPins'
import { isPrivateWindow } from '@/lib/privateWindow'
import { useBrowserStore } from '@/store/useBrowserStore'
import { useThemeStore } from '@/store/useThemeStore'

/** Tools-menu features the user pinned to the title bar */
export const PinnedHeaderTools: React.FC = () => {
  const pinned = useHeaderPins((s) => s.pinned)
  const toggle = useHeaderPins((s) => s.toggle)
  const blurLinks = useBrowserStore((s) => !!s.settings?.blurLinks)
  const browserBlurred = useBrowserStore((s) => s.browserBlurred)
  const resolvedTheme = useThemeStore((s) => s.resolved)
  const isDark = resolvedTheme === 'dark'
  const visible = isPrivateWindow ? pinned.filter((id) => id !== 'history') : pinned
  if (visible.length === 0) return null
  return (
    <>
      {visible.map((id) => {
        const f = HEADER_FEATURES[id]
        const isTheme = id === 'theme'
        const Icon = isTheme ? (isDark ? Sun : Moon) : f.icon
        const iconCls = isTheme ? (isDark ? 'text-amber-400' : 'text-indigo-500') : 'iconCls' in f ? f.iconCls : ''
        const label = isTheme ? (isDark ? 'Switch to light mode' : 'Switch to dark mode') : f.label
        const isActive = (id === 'blur-links' && blurLinks) || (id === 'blur-browser' && browserBlurred)
        return (
          <button
            key={id}
            onClick={f.run}
            onContextMenu={(e) => {
              e.preventDefault()
              toggle(id)
            }}
            className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
              isActive
                ? 'text-primary bg-primary/15 hover:bg-primary/25'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
            title={`${label} (right-click to unpin)`}
            aria-label={label}
          >
            <Icon className={`w-3.5 h-3.5 ${iconCls}`} />
          </button>
        )
      })}
    </>
  )
}
