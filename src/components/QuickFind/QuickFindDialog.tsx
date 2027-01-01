import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Check, ChevronRight, CornerDownLeft, Globe, Search } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useBrowserStore } from '@/store/useBrowserStore'
import { useThemeStore } from '@/store/useThemeStore'
import { usePomodoroStore } from '@/store/usePomodoroStore'
import { useMeetingStore } from '@/store/useMeetingStore'
import { useSmartStore } from '@/store/useSmartStore'
import { isPrivateWindow } from '@/lib/privateWindow'
import { buildQuickFindThemeItems, filterQuickFindItems, type QuickFindItem } from '@/lib/quickFind'
import { modKey } from '@/lib/platform'
import { displayCombo, combosFor } from '@shared/shortcuts'
import { api } from '@/lib/ipc'

const emit = (name: string, detail?: unknown): boolean => window.dispatchEvent(new CustomEvent(name, { detail }))
const runShortcut = (action: string): boolean => emit('tct:shortcut-action', action)

const SYMBOL_MAP: Record<string, string> = {
  Mod: modKey === '⌘' ? '⌘' : 'Ctrl',
  Shift: modKey === '⌘' ? '⇧' : 'Shift',
  Alt: modKey === '⌘' ? '⌥' : 'Alt',
  Tab: modKey === '⌘' ? '⇥' : 'Tab',
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
  Escape: 'Esc'
}

function formatShortcut(actionId: string | undefined, overrides: Record<string, string[]> | undefined): string {
  if (!actionId) return ''
  const combos = combosFor(actionId, overrides)
  const first = combos[0]
  if (!first) return ''
  const parts = displayCombo(first, SYMBOL_MAP.Mod).map((part) => SYMBOL_MAP[part] ?? part)
  return modKey === '⌘' ? parts.join('') : parts.join('+')
}

type PaletteMode = 'main' | 'themes'

/** Ctrl+Shift+P: Quick find palette for commands, themes, spaces, and open tabs */
export const QuickFindDialog: React.FC = () => {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<PaletteMode>('main')
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const spaces = useBrowserStore((s) => s.spaces)
  const tabsBySpace = useBrowserStore((s) => s.tabsBySpace)
  const activeSpaceId = useBrowserStore((s) => s.activeSpaceId)
  const activeTabId = useBrowserStore((s) => s.activeTabId)
  const shortcutOverrides = useBrowserStore((s) => s.settings?.shortcuts)
  const currentAccent = useThemeStore((s) => s.accent)
  const themes = useThemeStore((s) => s.themes)
  const resolvedTheme = useThemeStore((s) => s.resolved)

  const handleOpenChange = (next: boolean): void => {
    setOpen(next)
    if (next) {
      setMode('main')
      setQuery('')
      setSelectedIndex(0)
    }
  }

  useEffect(() => {
    const onOpen = (): void => {
      setOpen((prev) => {
        const next = !prev
        if (next) {
          setMode('main')
          setQuery('')
          setSelectedIndex(0)
        }
        return next
      })
    }
    window.addEventListener('tct:open-quick-find', onOpen)
    return () => window.removeEventListener('tct:open-quick-find', onOpen)
  }, [])

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  const items: QuickFindItem[] = useMemo(() => {
    if (mode === 'themes') {
      return buildQuickFindThemeItems(query, currentAccent, themes)
    }
    return filterQuickFindItems({
      query,
      spaces,
      tabsBySpace,
      activeSpaceId,
      activeTabId,
      currentAccent,
      themes,
      isPrivateWindow
    })
  }, [mode, query, spaces, tabsBySpace, activeSpaceId, activeTabId, currentAccent, themes, isPrivateWindow])

  useEffect(() => {
    if (!open || !listRef.current) return
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-index="${selectedIndex}"]`)
    activeEl?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex, open])

  const openShortcutsSettings = (): void => {
    setOpen(false)
    emit('open-settings', { tab: 'shortcuts' })
  }

  const backToMain = (): void => {
    setMode('main')
    setQuery('')
    setSelectedIndex(0)
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  const executeItem = async (item: QuickFindItem): Promise<void> => {
    if (item.kind === 'command' && item.id === 'switch-space') {
      setQuery('space ')
      setSelectedIndex(0)
      requestAnimationFrame(() => inputRef.current?.focus())
      return
    }

    if (item.kind === 'command' && item.id === 'choose-theme') {
      setMode('themes')
      setQuery('')
      setSelectedIndex(0)
      requestAnimationFrame(() => inputRef.current?.focus())
      return
    }

    if (item.kind === 'theme') {
      await useThemeStore.getState().setAccent(item.themeId)
      toast.success(`Theme changed to ${item.label}`)
      setOpen(false)
      return
    }

    setOpen(false)
    const store = useBrowserStore.getState()

    if (item.kind === 'space') {
      if (store.activeSpaceId !== item.space.id) {
        store.setActiveSpaceId(item.space.id)
        for (const sp of store.spaces) store.updateSpaceInStore(sp.id, { isActive: sp.id === item.space.id })
        try {
          await api.spaces.setActive(item.space.id)
        } catch {
          // ignore
        }
      }
      return
    }

    if (item.kind === 'tab') {
      if (store.activeSpaceId !== item.spaceId) {
        store.setActiveSpaceId(item.spaceId)
        for (const sp of store.spaces) store.updateSpaceInStore(sp.id, { isActive: sp.id === item.spaceId })
        try {
          await api.spaces.setActive(item.spaceId)
        } catch {
          // ignore
        }
      }
      store.setActiveTabId(item.tab.id)
      return
    }

    switch (item.id) {
      case 'toggle-theme':
        void useThemeStore.getState().toggleTheme()
        break
      case 'theme-mode-dark':
        void useThemeStore.getState().setThemeMode('dark')
        toast.success('Switched to Dark Mode')
        break
      case 'theme-mode-light':
        void useThemeStore.getState().setThemeMode('light')
        toast.success('Switched to Light Mode')
        break
      case 'theme-mode-system':
        void useThemeStore.getState().setThemeMode('system')
        toast.success('Theme mode set to System')
        break
      case 'toggle-pin-tab': {
        const tabs = store.activeSpaceId ? store.tabsBySpace[store.activeSpaceId] || [] : []
        const active = tabs.find((t) => t.id === store.activeTabId)
        if (active) {
          if (active.isPrivate) {
            toast('Private tabs cannot be pinned', { description: 'Pinned tabs are restored after restart.' })
            break
          }
          const next = !active.isPinned
          store.updateTabInStore(active.id, { isPinned: next })
          void api.tabs.update(active.id, { isPinned: next }).catch(() => {})
        }
        break
      }
      case 'toggle-mute-tab': {
        if (store.activeTabId) emit('tct:toggle-mute-tab', { tabId: store.activeTabId })
        break
      }
      case 'open-bookmarks':
        store.setBookmarksDialogOpen(true)
        break
      case 'open-history':
        if (!isPrivateWindow) store.setHistoryDialogOpen(true)
        break
      case 'open-downloads':
        emit('open-downloads')
        break
      case 'open-passwords':
        emit('tct:open-passwords')
        break
      case 'open-addresses':
        emit('tct:open-addresses')
        break
      case 'open-task-manager':
        store.setTaskManagerOpen(true)
        break
      case 'open-extensions':
        emit('tct:open-extensions')
        break
      case 'open-extensions-folder':
        void api.extensions?.openFolder()
        break
      case 'open-privacy-report':
        emit('tct:open-privacy-report')
        break
      case 'open-focus-timer':
        usePomodoroStore.getState().setIsOpen(true)
        break
      case 'open-meeting-mode': {
        const meeting = useMeetingStore.getState()
        if (meeting.active) meeting.focus()
        else meeting.setDialogOpen(true)
        break
      }
      case 'open-space-templates':
        emit('tct:open-space-templates')
        break
      case 'open-boosts':
        emit('tct:open-boosts')
        break
      case 'hide-element':
        emit('tct:hide-element')
        break
      case 'open-highlights':
        if (!isPrivateWindow) emit('tct:open-highlights')
        break
      case 'open-snoozed-tabs':
        if (!isPrivateWindow) useSmartStore.getState().openSmartTools('snoozed')
        break
      case 'open-smart-tools':
        if (!isPrivateWindow) useSmartStore.getState().openSmartTools()
        break
      case 'read-aloud':
        emit('tct:read-aloud')
        break
      case 'translate-page':
        emit('tct:translate-page')
        break
      case 'toggle-fullscreen':
        void api.window.toggleFullScreen?.()
        break
      case 'open-about':
        emit('tct:open-about')
        break
      case 'open-onboarding':
        emit('tct:open-onboarding')
        break
      case 'shortcut-help':
        emit('tct:open-shortcut-help')
        break
      case 'open-settings':
        emit('open-settings')
        break
      case 'tab-search':
        emit('tct:open-tab-search')
        break
      case 'ask-page':
        emit('tct:ask-page')
        break
      case 'toggle-find':
        emit('tct:toggle-find')
        break
      case 'toggle-notes':
        emit('tct:toggle-notes')
        break
      case 'toggle-pip':
        emit('tct:toggle-pip')
        break
      case 'toggle-split-view':
        emit('tct:toggle-split-view')
        break
      case 'toggle-reader-mode':
        emit('tct:toggle-reader-mode')
        break
      default:
        runShortcut(item.id)
        break
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Escape' && mode === 'themes') {
      e.preventDefault()
      e.stopPropagation()
      backToMain()
      return
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      openShortcutsSettings()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (items.length === 0) return
      setSelectedIndex((i) => (i + 1) % items.length)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (items.length === 0) return
      setSelectedIndex((i) => (i - 1 + items.length) % items.length)
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      const selected = items[selectedIndex]
      if (selected) void executeItem(selected)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="w-[440px] max-w-[calc(100vw-2rem)] p-0 gap-0 overflow-hidden rounded-2xl bg-popover/95 backdrop-blur-2xl border border-border/80 shadow-2xl [&>button]:hidden"
      >
        <DialogTitle className="sr-only">Quick Find</DialogTitle>

        {/* Search input header */}
        <div className="p-2 border-b border-border/60">
          <div className="flex items-center gap-2 px-3 h-10 rounded-xl bg-muted/60 border border-border/50">
            {mode === 'themes' ? (
              <button
                type="button"
                onClick={backToMain}
                className="p-0.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-background/60 transition-colors cursor-pointer shrink-0"
                title="Back to commands (Esc)"
                aria-label="Back to commands"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <Search className="w-4 h-4 text-muted-foreground shrink-0" />
            )}
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setSelectedIndex(0)
              }}
              onKeyDown={handleKeyDown}
              placeholder={mode === 'themes' ? 'Choose a theme or accent color...' : 'Search commands, themes, spaces, and tabs...'}
              className="flex-1 bg-transparent border-none outline-none text-[13.5px] text-foreground placeholder:text-muted-foreground"
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </div>

        {/* Results list */}
        <div ref={listRef} className="max-h-[410px] overflow-y-auto p-1.5 space-y-0.5">
          {items.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              {mode === 'themes' ? 'No matching themes.' : 'No matching commands, themes, spaces, or tabs.'}
            </div>
          ) : (
            items.map((item, idx) => {
              const isSelected = idx === selectedIndex
              const shortcut = item.kind === 'command' ? formatShortcut(item.shortcutActionId, shortcutOverrides) : ''
              return (
                <button
                  key={item.id}
                  type="button"
                  data-index={idx}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => void executeItem(item)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-1.5 rounded-lg text-left text-[13px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-primary-foreground font-medium'
                      : 'text-foreground hover:bg-accent'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {item.kind === 'theme' && (
                      <span
                        data-accent={item.themeId}
                        aria-hidden="true"
                        className="flex h-4 w-6 shrink-0 overflow-hidden rounded border border-border/80 bg-background"
                      >
                        <span className="w-2 bg-chrome" />
                        <span
                          className="flex-1"
                          style={{ backgroundColor: resolvedTheme === 'dark' ? item.hex : item.lightPrimary }}
                        />
                      </span>
                    )}
                    {item.kind === 'space' && (
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-background/40"
                        style={{ backgroundColor: item.space.color || '#6366f1' }}
                      />
                    )}
                    {item.kind === 'tab' &&
                      (item.tab.favicon ? (
                        <img
                          src={item.tab.favicon}
                          alt=""
                          className="w-3.5 h-3.5 rounded-sm shrink-0"
                          onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
                        />
                      ) : (
                        <Globe className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'}`} />
                      ))}
                    <span className="truncate">{item.label}</span>
                    {item.kind === 'theme' && (
                      <span className={`text-[10.5px] shrink-0 ${isSelected ? 'text-primary-foreground/75' : 'text-muted-foreground'}`}>
                        {item.subtitle}
                      </span>
                    )}
                    {item.kind === 'tab' && (
                      <span className={`text-[11px] truncate shrink-0 max-w-[120px] ${isSelected ? 'text-primary-foreground/75' : 'text-muted-foreground'}`}>
                        {item.spaceName}
                      </span>
                    )}
                  </div>

                  <div className={`flex items-center gap-1.5 shrink-0 text-[11.5px] font-mono ${isSelected ? 'text-primary-foreground/90' : 'text-muted-foreground'}`}>
                    {shortcut && <span>{shortcut}</span>}
                    {item.kind === 'command' && item.hasArrow && <ChevronRight className="w-3.5 h-3.5 opacity-80" />}
                    {item.kind === 'theme' && item.isActive && (
                      <span className={`inline-flex items-center gap-1 text-[10px] font-sans px-1.5 py-0.5 rounded ${isSelected ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-primary/10 text-primary'}`}>
                        <Check className="w-2.5 h-2.5" />
                        Current
                      </span>
                    )}
                    {((item.kind === 'space' && item.isActive) || (item.kind === 'tab' && item.isActive)) && (
                      <span className={`text-[10px] font-sans px-1.5 py-0.5 rounded ${isSelected ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-primary/10 text-primary'}`}>
                        Current
                      </span>
                    )}
                  </div>
                </button>
              )
            })
          )}
        </div>

        {/* Footer matching quick-find palette */}
        <div className="flex items-center justify-end gap-4 px-3 py-2 border-t border-border/60 bg-muted/30 text-[11.5px] text-muted-foreground select-none">
          <button
            type="button"
            onClick={openShortcutsSettings}
            className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer"
          >
            <span>Change Keybinding</span>
            <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-background border border-border/70 font-mono text-[10.5px]">
              {modKey === '⌘' ? '⌘↵' : 'Ctrl+↵'}
            </kbd>
          </button>
          <button
            type="button"
            onClick={() => {
              const selected = items[selectedIndex]
              if (selected) void executeItem(selected)
            }}
            className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer"
          >
            <span>{mode === 'themes' ? 'Apply' : 'Action'}</span>
            <kbd className="inline-flex items-center px-1.5 py-0.5 rounded bg-background border border-border/70">
              <CornerDownLeft className="w-3 h-3" />
            </kbd>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
