import React from 'react'
import { HEADER_FEATURES, useHeaderPins } from '@/lib/headerPins'
import { isPrivateWindow } from '@/lib/privateWindow'
import { useBrowserStore } from '@/store/useBrowserStore'

/** Tools-menu features the user pinned to the title bar */
export const PinnedHeaderTools: React.FC = () => {
  const pinned = useHeaderPins((s) => s.pinned)
  const toggle = useHeaderPins((s) => s.toggle)
  const blurLinks = useBrowserStore((s) => !!s.settings?.blurLinks)
  const browserBlurred = useBrowserStore((s) => s.browserBlurred)
  const visible = isPrivateWindow ? pinned.filter((id) => id !== 'history') : pinned
  if (visible.length === 0) return null
  return (
    <>
      {visible.map((id) => {
        const f = HEADER_FEATURES[id]
        const Icon = f.icon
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
            title={`${f.label} (right-click to unpin)`}
          >
            <Icon className={`w-3.5 h-3.5 ${'iconCls' in f ? f.iconCls : ''}`} />
          </button>
        )
      })}
    </>
  )
}
