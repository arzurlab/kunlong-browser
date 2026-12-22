import { shortcutLabel } from '@/lib/shortcuts'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Plus,
  X,
  Globe,
  Volume2,
  VolumeX,
  EyeOff,
  Pin,
  PinOff,
  Copy,
  RotateCw,
  ChevronDown,
  Check,
  PanelLeft,
  Settings,
  UserRound,
  SlidersHorizontal,
  AppWindow,
  Loader2,
  Moon,
  Columns2,
  ShieldCheck
} from 'lucide-react'
import { toast } from 'sonner'
import { useSpaces } from '@/hooks/useSpaces'
import { useTabs } from '@/hooks/useTabs'
import { useSettings } from '@/hooks/useSettings'
import { openNewTab, isStartPageUrl, isPrivateStartUrl } from '@/lib/startPage'
import { getUnreadCount, stripUnreadPrefix } from '@/lib/liveTabs'
import { cleanUrl } from '@/lib/urlCleaner'
import { modKey, isMac } from '@/lib/platform'
import { WindowControls } from '@/components/TitleBar/WindowControls'
import { BrandMark } from '@/components/TitleBar/BrandMark'
import browserLogo from '@/assets/logo-sm.png'
import { useDraggingTabId, useTabDrop, tabDragProps, droppedOutside, type DropPosition } from '@/components/Sidebar/TabReorder'
import { useBrowserStore } from '@/store/useBrowserStore'
import { useSmartStore } from '@/store/useSmartStore'
import { useThumbnailStore } from '@/store/useThumbnailStore'
import { SnoozeMenu } from '@/components/Smart/SnoozeMenu'
import { api } from '@/lib/ipc'
import { isPrivateWindow } from '@/lib/privateWindow'
import { canMoveToNewWindow, isExtraWindow, isMainWindow } from '@/lib/extraWindow'
import { moveTabToOtherWindow } from '@/lib/tabLifecycle'
import { useT } from '@/lib/i18n'
import { useLinkDrop } from '@/lib/linkDrop'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger
} from '@/components/ui/context-menu'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import type { Tab } from '@/types/api'

const menuItem = 'text-xs rounded-lg cursor-pointer gap-2'
const emit = (name: string, detail?: unknown) => window.dispatchEvent(new CustomEvent(name, { detail }))

function tabHostnameOf(url: string | undefined): string {
  if (!url || isStartPageUrl(url)) return ''
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

/** Thin reading-progress line along the bottom of a tab (only while the page is partly read) */
const ReadingProgressLine: React.FC<{ tabId: string; color: string; active: boolean }> = ({ tabId, color, active }) => {
  const progress = useSmartStore((s) => s.progress[tabId])
  if (progress === undefined || progress <= 0.03 || progress >= 0.97) return null
  return (
    <span
      className={`pointer-events-none absolute left-3 right-3 h-[2px] rounded-full bg-muted-foreground/15 overflow-hidden ${
        active ? 'bottom-[3px]' : 'bottom-[2px]'
      }`}
      aria-hidden
    >
      <span
        className="block h-full rounded-full transition-[width] duration-300"
        style={{ width: `${Math.round(progress * 100)}%`, backgroundColor: `${color}cc` }}
      />
    </span>
  )
}

/** Tab favicon with loading state, start-page icon, broken-image fallback, and dark-mode contrast chip */
const TabFavicon: React.FC<{ tab: Tab; className?: string; plate?: boolean }> = ({
  tab,
  className = 'w-3.5 h-3.5',
  plate = true
}) => {
  const loading = useBrowserStore((s) => !!s.loadingTabs[tab.id])
  const [failed, setFailed] = useState(false)
  const isStart = isStartPageUrl(tab.url)

  useEffect(() => {
    setFailed(false)
  }, [tab.favicon, tab.url])

  let src = tab.favicon
  if (!src && tab.url && !isStart) {
    try {
      src = `${new URL(tab.url).origin}/favicon.ico`
    } catch {
      src = null
    }
  }

  const icon = loading ? (
    <Loader2 className={`${className} shrink-0 animate-spin text-primary`} aria-label="Loading" />
  ) : src && !failed ? (
    <img
      src={src}
      alt=""
      className={`${className} shrink-0 rounded-[3px] object-contain`}
      draggable={false}
      onError={() => setFailed(true)}
    />
  ) : isStart ? (
    isPrivateStartUrl(tab.url) ? (
      <EyeOff className={`${className} shrink-0 text-violet-500`} />
    ) : (
      <img
        src={browserLogo}
        alt=""
        className={`${className} shrink-0 object-contain`}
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

/** Per-tab drop zone for drag-to-reorder (render prop so the hook runs once per tab) */
const TabDrop: React.FC<{
  tab: Tab
  draggingTab: Tab | null
  onReorder: (dragId: string, targetId: string, position: DropPosition) => void
  children: (drop: ReturnType<typeof useTabDrop>) => React.ReactElement
}> = ({ tab, draggingTab, onReorder, children }) =>
  children(useTabDrop({ tab, draggingTab, onReorder, orientation: 'horizontal' }))

interface TabContextMenuContentProps {
  tab: Tab
  active: boolean
  movable: boolean
  onTogglePin: (tab: Tab) => void
  onDuplicate: (tab: Tab) => void
  onRemove: (tabId: string) => void
  onCloseOthers: (tabId: string) => void
  onCloseRight: (tabId: string) => void
  t: (key: string) => string
}

const TabContextMenuContent: React.FC<TabContextMenuContentProps> = ({
  tab,
  active,
  movable,
  onTogglePin,
  onDuplicate,
  onRemove,
  onCloseOthers,
  onCloseRight,
  t
}) => {
  const openInSplit = () => {
    const store = useBrowserStore.getState()
    if (tab.id === store.activeTabId) {
      toast.info('This tab is already showing. Pick another tab for split view.')
      return
    }
    store.setSplitTabId(tab.id)
    store.setSplitActivePane('secondary')
  }

  return (
    <ContextMenuContent className="w-52 rounded-xl p-1 bg-popover text-popover-foreground border border-border shadow-2xl">
      <ContextMenuItem onClick={() => onTogglePin(tab)} className={menuItem}>
        {tab.isPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
        {tab.isPinned ? t('Unpin Tab') : t('Pin Tab')}
      </ContextMenuItem>
      <ContextMenuItem onClick={() => onDuplicate(tab)} className={menuItem}>
        <Copy className="w-3.5 h-3.5" /> {t('Duplicate Tab')}
      </ContextMenuItem>
      {active && (
        <ContextMenuItem onClick={() => emit('tct:webview-reload')} className={menuItem}>
          <RotateCw className="w-3.5 h-3.5" /> {t('Reload')}
        </ContextMenuItem>
      )}
      {!active && (
        <ContextMenuItem onClick={openInSplit} className={menuItem}>
          <Columns2 className="w-3.5 h-3.5 text-primary" /> {t('Open in Split View')}
        </ContextMenuItem>
      )}
      <ContextMenuItem onClick={() => emit('tct:toggle-mute-tab', { tabId: tab.id })} className={menuItem}>
        {tab.isMuted ? (
          <>
            <Volume2 className="w-3.5 h-3.5 text-primary" /> {t('Unmute Tab')}
          </>
        ) : (
          <>
            <VolumeX className="w-3.5 h-3.5 text-muted-foreground" /> {t('Mute Tab')}
          </>
        )}
      </ContextMenuItem>
      {!active && !tab.isPinned && !tab.isSleeping && (
        <ContextMenuItem
          onClick={() => useBrowserStore.getState().setTabSleeping(tab.id, true)}
          className={menuItem}
        >
          <Moon className="w-3.5 h-3.5 text-indigo-400" /> {t('Sleep Tab (Save RAM)')}
        </ContextMenuItem>
      )}
      {movable && (
        <ContextMenuItem onClick={() => void moveTabToOtherWindow(tab.id)} className={menuItem}>
          <AppWindow className="w-3.5 h-3.5" /> {t(isExtraWindow ? 'Move to main window' : 'Move to new window')}
        </ContextMenuItem>
      )}
      {!isExtraWindow && <SnoozeMenu tab={tab} onClose={() => onRemove(tab.id)} className={menuItem} />}
      <ContextMenuSeparator />
      <ContextMenuItem
        onClick={() => {
          if (tab.url) {
            navigator.clipboard.writeText(tab.url)
            toast.success('URL copied')
          }
        }}
        className={menuItem}
      >
        <Copy className="w-3.5 h-3.5" /> {t('Copy URL')}
      </ContextMenuItem>
      <ContextMenuItem
        onClick={() => {
          if (tab.url) {
            navigator.clipboard.writeText(cleanUrl(tab.url))
            toast.success('Clean URL copied (trackers stripped)')
          }
        }}
        className={menuItem}
      >
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> {t('Copy Clean Link')}
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem onClick={() => onRemove(tab.id)} className={`${menuItem} text-destructive hover:bg-destructive/10`}>
        <X className="w-3.5 h-3.5" /> {t('Close Tab')}
      </ContextMenuItem>
      <ContextMenuItem onClick={() => onCloseOthers(tab.id)} className={menuItem}>
        {t('Close Other Tabs')}
      </ContextMenuItem>
      <ContextMenuItem onClick={() => onCloseRight(tab.id)} className={menuItem}>
        {t('Close Tabs to Right')}
      </ContextMenuItem>
    </ContextMenuContent>
  )
}

interface HorizonTabProps {
  tab: Tab
  active: boolean
  collapsed: boolean
  showDivider: boolean
  accent: string
  draggingId: string | null
  draggingTab: Tab | null
  movable: boolean
  scrollRef: React.RefObject<HTMLDivElement | null>
  onSelect: (tabId: string) => void
  onRemove: (tabId: string) => void
  onTogglePin: (tab: Tab) => void
  onDuplicate: (tab: Tab) => void
  onCloseOthers: (tabId: string) => void
  onCloseRight: (tabId: string) => void
  onReorder: (dragId: string, targetId: string, position: DropPosition) => void
  tearOff: (tab: Tab) => (e: React.DragEvent) => void
  t: (key: string) => string
}

const HorizonTab: React.FC<HorizonTabProps> = React.memo(
  ({
    tab,
    active,
    collapsed,
    showDivider,
    accent,
    draggingId,
    draggingTab,
    movable,
    scrollRef,
    onSelect,
    onRemove,
    onTogglePin,
    onDuplicate,
    onCloseOthers,
    onCloseRight,
    onReorder,
    tearOff,
    t
  }) => {
    const thumbnail = useThumbnailStore((s) => s.thumbs[tab.id]?.dataUrl)
    const blurLinks = useBrowserStore((s) => !!s.settings?.blurLinks)
    const unread = getUnreadCount(tab.title)
    const displayTitle = unread ? stripUnreadPrefix(tab.title) : tab.title
    const isSleeping = !!tab.isSleeping && !active
    const hostname = tabHostnameOf(tab.url)
    const isDragging = draggingId === tab.id

    const activeStyle: React.CSSProperties | undefined = active
      ? {
          borderColor: `${accent}48`,
          boxShadow: `0 1px 4px rgba(0, 0, 0, 0.16), 0 0 12px ${accent}1f`
        }
      : undefined

    return (
      <TabDrop tab={tab} draggingTab={draggingTab} onReorder={onReorder}>
        {({ dropProps, indicator }) => (
          <ContextMenu>
            <Tooltip delayDuration={650}>
              <ContextMenuTrigger asChild>
                <TooltipTrigger asChild>
                  <div
                    data-tab-id={tab.id}
                    role="tab"
                    tabIndex={0}
                    aria-selected={active}
                    aria-label={displayTitle || 'New Tab'}
                    onClick={() => onSelect(tab.id)}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget) return
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        onSelect(tab.id)
                      } else if (e.key === 'Delete') {
                        e.preventDefault()
                        onRemove(tab.id)
                      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                        const all = Array.from(scrollRef.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])
                        const next = all[all.indexOf(e.currentTarget) + (e.key === 'ArrowRight' ? 1 : -1)]
                        if (next) {
                          e.preventDefault()
                          next.focus()
                        }
                      }
                    }}
                    {...tabDragProps(tab, tearOff(tab))}
                    {...dropProps}
                    onMouseDown={(e) => {
                      if (e.button === 1) e.preventDefault()
                    }}
                    onAuxClick={(e) => {
                      if (e.button === 1) {
                        e.preventDefault()
                        e.stopPropagation()
                        onRemove(tab.id)
                      }
                    }}
                    style={activeStyle}
                    className={`group relative flex items-center h-[26px] rounded-[8px] border cursor-default select-none transition-[width,background-color,border-color,color,opacity,box-shadow] duration-150 ${
                      collapsed
                        ? 'w-[34px] min-w-[34px] max-w-[34px] flex-none px-0 justify-center'
                        : 'gap-1.5 min-w-[64px] max-w-[210px] flex-1 basis-[190px] pl-2 pr-1'
                    } ${
                      active
                        ? 'bg-tab-active text-foreground z-10'
                        : isSleeping
                          ? 'bg-muted/20 border-dashed border-border/70 text-muted-foreground opacity-70 hover:opacity-100 hover:bg-tab-hover hover:text-foreground'
                          : 'bg-transparent border-transparent text-muted-foreground hover:bg-tab-hover hover:border-border/50 hover:text-foreground'
                    } ${isDragging ? 'opacity-40' : ''}`}
                  >
                    {indicator}

                    {/* Active tab bottom accent indicator */}
                    {active && (
                      <span
                        className={`pointer-events-none absolute bottom-0 h-[1.5px] rounded-t-full ${
                          collapsed ? 'left-1.5 right-1.5' : 'left-3 right-3'
                        }`}
                        style={{ backgroundColor: accent, boxShadow: `0 -1px 5px ${accent}66` }}
                      />
                    )}

                    <TabFavicon tab={tab} />

                    {collapsed ? (
                      <>
                        {unread && (
                          <span
                            className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-[3px] rounded-full bg-rose-500 text-white text-[8.5px] font-bold leading-[14px] text-center shadow-sm transition-opacity group-hover:opacity-0"
                            title={`${unread} unread`}
                          >
                            {unread}
                          </span>
                        )}
                        {/* Close button on hover (matches collapsed Rail tabs) */}
                        <button
                          type="button"
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation()
                            onRemove(tab.id)
                          }}
                          className="opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto focus:opacity-100 focus:pointer-events-auto absolute -top-1 -right-1 z-20 w-4 h-4 rounded-full bg-popover border border-border text-muted-foreground hover:text-destructive-foreground hover:bg-destructive hover:border-destructive shadow-sm flex items-center justify-center transition-all cursor-pointer"
                          aria-label={t('Close Tab')}
                          title={`${t('Close Tab')} (${modKey}+W)`}
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <span
                          className={`flex-1 min-w-0 truncate text-[12px] leading-none tracking-tight font-normal transition-[filter] duration-150 ${
                            active ? 'text-foreground' : isSleeping ? 'italic' : ''
                          } ${blurLinks ? 'blur-[4px] group-hover:blur-none' : ''}`}
                        >
                          {displayTitle || 'New Tab'}
                        </span>

                        {/* Live Work unread count badge */}
                        {unread && (
                          <span
                            className="shrink-0 min-w-[16px] h-[15px] px-1 rounded-full bg-rose-500 text-white text-[9.5px] font-bold leading-[15px] text-center tabular-nums"
                            title={`${unread} unread`}
                          >
                            {unread}
                          </span>
                        )}

                        {/* Private indicator for non-start pages */}
                        {tab.isPrivate && !isStartPageUrl(tab.url) && (
                          <EyeOff className="w-3 h-3 shrink-0 text-violet-500" aria-label="Private tab" />
                        )}

                        {/* Sleeping indicator */}
                        {isSleeping && (
                          <span
                            className="shrink-0 flex items-center justify-center w-4 h-4 rounded-md bg-indigo-500/15 text-indigo-400"
                            title="Sleeping to save memory"
                          >
                            <Moon className="w-2.5 h-2.5" />
                          </span>
                        )}

                        {/* Audio / mute toggle */}
                        {(tab.isAudible || tab.isMuted) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              emit('tct:toggle-mute-tab', { tabId: tab.id })
                            }}
                            className={`w-[18px] h-[18px] shrink-0 flex items-center justify-center rounded-md transition-colors cursor-pointer ${
                              tab.isMuted
                                ? 'text-destructive hover:bg-destructive/15'
                                : 'text-primary hover:bg-primary/15 animate-pulse'
                            }`}
                            aria-label={tab.isMuted ? 'Unmute tab' : 'Mute tab'}
                            title={tab.isMuted ? 'Unmute tab' : 'Mute tab'}
                          >
                            {tab.isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                          </button>
                        )}

                        {/* Close button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onRemove(tab.id)
                          }}
                          className={`w-[18px] h-[18px] shrink-0 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted-foreground/20 transition-all cursor-pointer ${
                            active
                              ? 'opacity-80 hover:opacity-100'
                              : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                          }`}
                          aria-label={t('Close Tab')}
                          title={`${t('Close Tab')} (${modKey}+W)`}
                        >
                          <X className="w-3 h-3" />
                        </button>

                        <ReadingProgressLine tabId={tab.id} color={accent} active={active} />
                      </>
                    )}

                    {/* Divider between adjacent inactive tabs */}
                    {showDivider && (
                      <span
                        className="pointer-events-none absolute -right-[5px] top-1.5 bottom-1.5 w-px bg-border/60 transition-opacity group-hover:opacity-0"
                        aria-hidden
                      />
                    )}
                  </div>
                </TooltipTrigger>
              </ContextMenuTrigger>
              <TooltipContent
                side="bottom"
                sideOffset={8}
                className="bg-popover border border-border text-popover-foreground shadow-2xl p-2 w-[248px] rounded-xl z-[100] pointer-events-none"
              >
                {thumbnail && !active && (
                  <img
                    src={thumbnail}
                    alt=""
                    className="w-full aspect-[16/10] object-cover object-top rounded-lg border border-border mb-1.5"
                  />
                )}
                <p className="font-semibold text-xs leading-snug line-clamp-2 text-foreground">
                  {tab.title || 'New Tab'}
                </p>
                {hostname && <p className="text-[11px] text-muted-foreground truncate font-mono mt-0.5">{hostname}</p>}
                {isSleeping && (
                  <p className="flex items-center gap-1 text-[10.5px] text-indigo-400 mt-1">
                    <Moon className="w-3 h-3" /> Sleeping to save memory · Click to wake
                  </p>
                )}
                {tab.isPrivate && (
                  <p className="flex items-center gap-1 text-[10.5px] text-violet-400 mt-1">
                    <EyeOff className="w-3 h-3" /> Private tab
                  </p>
                )}
              </TooltipContent>
            </Tooltip>
            <TabContextMenuContent
              tab={tab}
              active={active}
              movable={movable}
              onTogglePin={onTogglePin}
              onDuplicate={onDuplicate}
              onRemove={onRemove}
              onCloseOthers={onCloseOthers}
              onCloseRight={onCloseRight}
              t={t}
            />
          </ContextMenu>
        )}
      </TabDrop>
    )
  },
  (prev, next) =>
    prev.tab === next.tab &&
    prev.active === next.active &&
    prev.collapsed === next.collapsed &&
    prev.showDivider === next.showDivider &&
    prev.accent === next.accent &&
    prev.draggingId === next.draggingId &&
    prev.draggingTab === next.draggingTab &&
    prev.movable === next.movable
)
HorizonTab.displayName = 'HorizonTab'

/**
 * Top-bar tab layout (Settings → Tabs & Spaces → Tab layout: Horizon):
 *   [brand] [space ▾ · pinned icons] [tab | active pill | sleeping] [+] ···drag··· [– □ ×]
 * Replaces the window's title bar; the address toolbar sits cleanly underneath.
 */
export const TabStrip: React.FC = () => {
  const { spaces, activeSpace, activeSpaceId, setActive } = useSpaces()
  const { tabs, activeTabId, setActiveTab, removeTab, updateTab, createTab, closeOtherTabs, closeTabsToRight } =
    useTabs(activeSpaceId)
  const splitTabId = useBrowserStore((s) => s.splitTabId)
  const extraSplitTabIds = useBrowserStore((s) => s.extraSplitTabIds)
  const { settings, updateSettings } = useSettings()
  const collapsed = !!settings?.sidebarCollapsed
  const scrollRef = useRef<HTMLDivElement>(null)

  const pinned = tabs.filter((t) => t.isPinned)
  const normal = tabs.filter((t) => !t.isPinned)

  // Drag a tab left/right onto another tab to move it (pinned and normal tabs stay separate)
  const draggingId = useDraggingTabId()
  const draggingTab = draggingId ? tabs.find((t) => t.id === draggingId) ?? null : null
  const reorderTab = useCallback(
    (dragId: string, targetId: string, position: DropPosition) => {
      if (!activeSpaceId) return
      const store = useBrowserStore.getState()
      const all = store.tabsBySpace[activeSpaceId] || []
      const dragged = all.find((t) => t.id === dragId)
      if (!dragged || dragId === targetId) return
      const rest = all.filter((t) => t.id !== dragId)
      const at = rest.findIndex((t) => t.id === targetId) + (position === 'after' ? 1 : 0)
      if (at < 0) return
      const next = [...rest.slice(0, at), dragged, ...rest.slice(at)].map((t, order) => ({ ...t, order }))
      store.setTabsForSpace(activeSpaceId, next)
      api.tabs.reorder(activeSpaceId, next.map((t) => t.id)).catch((err) => console.error('[TabStrip] Reorder failed:', err))
    },
    [activeSpaceId]
  )

  const accent = activeSpace?.color || '#6366f1'
  const t = useT()
  const { over: linkOver, linkDropProps } = useLinkDrop('horizontal')
  const movable = useCallback((tab: Tab) => canMoveToNewWindow(tab, !!activeSpace?.isolated), [activeSpace?.isolated])
  const tearOff = useCallback(
    (tab: Tab) => (e: React.DragEvent) => {
      if (movable(tab) && !isExtraWindow && droppedOutside(e)) void moveTabToOtherWindow(tab.id)
    },
    [movable]
  )

  // Keep the active tab in view
  useEffect(() => {
    if (!activeTabId) return
    const el = scrollRef.current?.querySelector<HTMLElement>(`[data-tab-id="${activeTabId}"]`)
    el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [activeTabId])

  // Vertical mouse wheel scrolls the tabs sideways
  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!scrollRef.current || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
    scrollRef.current.scrollLeft += e.deltaY
  }

  const togglePin = useCallback(
    async (tab: Tab) => {
      if (tab.isPrivate) {
        toast('Private tabs cannot be pinned', { description: 'Pinned tabs are restored after restart.' })
        return
      }
      await updateTab(tab.id, { isPinned: !tab.isPinned })
    },
    [updateTab]
  )

  const duplicateTab = useCallback(
    (tab: Tab) => {
      void createTab({ url: tab.url, title: tab.title, favicon: tab.favicon })
    },
    [createTab]
  )

  const handleRemove = useCallback((tabId: string) => void removeTab(tabId), [removeTab])
  const handleCloseOthers = useCallback((tabId: string) => void closeOtherTabs(tabId), [closeOtherTabs])
  const handleCloseRight = useCallback((tabId: string) => void closeTabsToRight(tabId), [closeTabsToRight])
  const handleTogglePin = useCallback((tab: Tab) => void togglePin(tab), [togglePin])

  /** Pinned tab: compact icon chip inside the space pill */
  const renderPinned = (tab: Tab) => {
    const active = tab.id === activeTabId || (!!splitTabId && (tab.id === splitTabId || extraSplitTabIds.includes(tab.id)))
    const isSleeping = !!tab.isSleeping && !active
    return (
      <TabDrop key={tab.id} tab={tab} draggingTab={draggingTab} onReorder={reorderTab}>
        {({ dropProps, indicator }) => (
          <ContextMenu>
            <Tooltip delayDuration={450}>
              <ContextMenuTrigger asChild>
                <TooltipTrigger asChild>
                  <button
                    data-tab-id={tab.id}
                    role="tab"
                    aria-selected={active}
                    aria-label={tab.title || tab.url}
                    onClick={() => setActiveTab(tab.id)}
                    {...tabDragProps(tab, tearOff(tab))}
                    {...dropProps}
                    className={`relative w-6 h-6 flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-tab-active border-border/80 shadow-sm'
                        : isSleeping
                          ? 'opacity-60 border-dashed border-border/60 hover:opacity-100 hover:bg-background/40'
                          : 'border-transparent hover:bg-background/50'
                    } ${draggingId === tab.id ? 'opacity-40' : ''}`}
                    style={active ? { borderColor: `${accent}50`, boxShadow: `0 0 8px ${accent}22` } : undefined}
                  >
                    {indicator}
                    <TabFavicon tab={tab} plate={false} />
                    {active && (
                      <span
                        className="absolute left-1.5 right-1.5 bottom-0.5 h-[2px] rounded-full"
                        style={{ backgroundColor: accent }}
                      />
                    )}
                    {isSleeping && (
                      <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-indigo-400 border border-sidebar" />
                    )}
                  </button>
                </TooltipTrigger>
              </ContextMenuTrigger>
              <TooltipContent side="bottom" sideOffset={8} className="text-xs px-2.5 py-1.5 rounded-lg">
                <p className="font-medium text-foreground">{tab.title || 'New Tab'}</p>
                {isSleeping && <p className="text-[10.5px] text-indigo-400">Sleeping · Click to wake</p>}
              </TooltipContent>
            </Tooltip>
            <TabContextMenuContent
              tab={tab}
              active={active}
              movable={movable(tab)}
              onTogglePin={handleTogglePin}
              onDuplicate={duplicateTab}
              onRemove={handleRemove}
              onCloseOthers={handleCloseOthers}
              onCloseRight={handleCloseRight}
              t={t}
            />
          </ContextMenu>
        )}
      </TabDrop>
    )
  }

  const isShown = (id?: string) =>
    !!id && (id === activeTabId || (!!splitTabId && (id === splitTabId || extraSplitTabIds.includes(id))))

  return (
    <TooltipProvider delayDuration={450}>
    {/* app-drag: empty areas move the window; Windows/macOS maximize on double-click natively */}
    <div
      {...linkDropProps}
      className={`flex items-center h-10 w-full bg-sidebar border-b border-border/50 select-none app-drag animate-in fade-in slide-in-from-top-1 duration-200 ${
        linkOver ? 'ring-2 ring-inset ring-primary' : ''
      }`}
    >
      {/* macOS traffic lights */}
      {isMac && <div className="w-[74px] shrink-0" />}

      <div className="flex items-center gap-1 pl-2 pr-1 shrink-0 app-no-drag">
        <BrandMark className="px-1.5" nameClassName="hidden lg:inline" />

        <div className="w-px h-4 bg-border mx-1 shrink-0" />

        {isPrivateWindow && (
          <span className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[12px] font-semibold shrink-0">
            <EyeOff className="w-3.5 h-3.5" /> Private
          </span>
        )}
        {/* Space chip: opens the space menu; pinned tabs sit inside it */}
        {isExtraWindow && pinned.map(renderPinned)}
        {isMainWindow && (
          <div className="flex items-center gap-0.5 h-7 pl-0.5 pr-0.5 rounded-lg bg-muted/60 border border-border/40">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-1.5 h-6 pl-2 pr-1.5 rounded-md text-foreground hover:bg-background/50 transition-colors cursor-pointer"
                  title="Switch space"
                >
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: accent }} />
                  <span className="text-[11.5px] font-normal truncate max-w-[120px]">{activeSpace?.name || 'Space'}</span>
                  {activeSpace?.isolated && <UserRound className="w-3 h-3 text-primary shrink-0" />}
                  <ChevronDown className="w-3 h-3 shrink-0 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" sideOffset={6} className="w-56 rounded-xl p-1">
                {spaces.map((space) => (
                  <DropdownMenuItem key={space.id} onClick={() => void setActive(space.id)} className={menuItem}>
                    <span className="w-4 flex justify-center">
                      {space.id === activeSpaceId ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: space.color }} />
                      )}
                    </span>
                    <span className="flex-1 truncate">{space.name}</span>
                    {space.isolated && <UserRound className="w-3 h-3 text-primary" />}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem onClick={() => emit('tct:new-space')} className={menuItem}>
                  <span className="w-4 flex justify-center">
                    <Plus className="w-3.5 h-3.5" />
                  </span>
                  New space…
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => emit('open-settings', { tab: 'tabs' })} className={menuItem}>
                  <span className="w-4 flex justify-center">
                    <Settings className="w-3.5 h-3.5" />
                  </span>
                  Space settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => emit('open-settings')} className={menuItem}>
                  <span className="w-4 flex justify-center">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </span>
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => void updateSettings({ tabLayout: 'sidebar' })} className={menuItem}>
                  <span className="w-4 flex justify-center">
                    <PanelLeft className="w-3.5 h-3.5" />
                  </span>
                  Switch to Rail (side tabs)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {pinned.length > 0 && <span className="w-px h-4 bg-border mx-0.5" />}
            {pinned.map(renderPinned)}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div
        ref={scrollRef}
        onWheel={onWheel}
        className="flex items-center gap-2 min-w-0 overflow-x-auto overflow-y-hidden px-2.5 h-full app-no-drag [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
      >
        {normal.map((tab, index) => {
          const active = isShown(tab.id)
          const nextActive = isShown(normal[index + 1]?.id)
          const showDivider = !active && !nextActive && index < normal.length - 1
          return (
            <HorizonTab
              key={tab.id}
              tab={tab}
              active={active}
              collapsed={collapsed}
              showDivider={showDivider}
              accent={accent}
              draggingId={draggingId}
              draggingTab={draggingTab}
              movable={movable(tab)}
              scrollRef={scrollRef}
              onSelect={setActiveTab}
              onRemove={handleRemove}
              onTogglePin={handleTogglePin}
              onDuplicate={duplicateTab}
              onCloseOthers={handleCloseOthers}
              onCloseRight={handleCloseRight}
              onReorder={reorderTab}
              tearOff={tearOff}
              t={t}
            />
          )
        })}
      </div>

      <div className="flex items-center gap-1 shrink-0 pl-0.5 pr-1 app-no-drag">
        <ContextMenu>
          <ContextMenuTrigger asChild>
            <button
              onClick={() => void openNewTab()}
              className="w-6 h-6 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              title={`New Tab (${modKey}+T) · right-click for a private tab`}
              aria-label="New tab"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </ContextMenuTrigger>
          <ContextMenuContent className="w-52 rounded-xl p-1">
            <ContextMenuItem onClick={() => void openNewTab()} className={menuItem}>
              <Plus className="w-3.5 h-3.5" /> New tab
              <span className="ml-auto text-[10px] text-muted-foreground">{modKey}+T</span>
            </ContextMenuItem>
            <ContextMenuItem onClick={() => emit('tct:new-private-tab')} className={menuItem}>
              <EyeOff className="w-3.5 h-3.5 text-violet-500" /> {isPrivateWindow ? 'New tab' : 'New private window'}
              <span className="ml-auto text-[10px] text-muted-foreground">{shortcutLabel('new-private-tab')}</span>
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </div>

      {/* Empty space drags the window */}
      <div className="flex-1 min-w-[40px] h-full" />

      <WindowControls />
    </div>
    </TooltipProvider>
  )
}
