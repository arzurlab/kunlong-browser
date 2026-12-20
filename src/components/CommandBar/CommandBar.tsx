import React, { useState, useEffect } from 'react'
import {
  CommandDialog,
  CommandList,
  CommandEmpty
} from '@/components/ui/command'
import { Command as CommandPrimitive } from 'cmdk'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { SearchResults } from './SearchResults'
import { useBrowserStore } from '@/store/useBrowserStore'
import { useSpaces } from '@/hooks/useSpaces'
import { useTabs } from '@/hooks/useTabs'
import { useSettings } from '@/hooks/useSettings'
import {
  isUrl,
  normalizeUrl,
  buildSearchUrl,
  parseSearchBang,
  isSearchEngineId,
  DEFAULT_ENGINE,
  SEARCH_ENGINES,
  type SearchEngineId
} from '@/lib/searchEngines'
import { resolveIsDark } from '@/lib/theme'
import { spaceForLink, switchToSpace } from '@/lib/routes'
import { api } from '@/lib/ipc'
import { placeNewTab } from '@/lib/tabPlacement'
import { ChevronDown, Globe, Search, X, Check, Sparkles } from 'lucide-react'
import { filterCommandActions, isActionQuery, type CommandAction } from '@/lib/commandActions'
import { useThemeStore } from '@/store/useThemeStore'
import { isPrivateWindow, openPrivateWindow } from '@/lib/privateWindow'

export const CommandBar: React.FC = () => {
  const open = useBrowserStore((s) => s.commandBarOpen)
  const setOpen = useBrowserStore((s) => s.setCommandBarOpen)
  const initialQuery = useBrowserStore((s) => s.commandBarInitialQuery)
  const mode = useBrowserStore((s) => s.commandBarMode)

  const [query, setQuery] = useState('')
  const [activeActionIndex, setActiveActionIndex] = useState(0)
  const { spaces, activeSpace, activeSpaceId, setActive: setActiveSpace } = useSpaces()
  const { tabs, activeTab, updateTab, setActiveTab } = useTabs(activeSpaceId)
  const { settings, setDefaultSearchEngine } = useSettings()

  const currentEngine: SearchEngineId = isSearchEngineId(settings?.defaultSearchEngine)
    ? (settings?.defaultSearchEngine as SearchEngineId)
    : DEFAULT_ENGINE
  const trimmed = query.trim()
  const parsedBang = parseSearchBang(trimmed)
  const isActionMode = isActionQuery(trimmed)
  const matchedActions = isActionMode
    ? filterCommandActions(trimmed).filter((a) => !isPrivateWindow || a.id !== 'history')
    : []
  const isInputUrl = !parsedBang && !isActionMode && isUrl(trimmed)
  const effectiveEngine: SearchEngineId = parsedBang ? parsedBang.engineId : currentEngine
  const effectiveEngineMeta = SEARCH_ENGINES[effectiveEngine] || SEARCH_ENGINES[DEFAULT_ENGINE]

  // Update query when opening or initialQuery changes
  useEffect(() => {
    if (open) {
      setQuery(initialQuery || '')
      setActiveActionIndex(0)
    } else {
      setQuery('')
      setActiveActionIndex(0)
    }
  }, [open, initialQuery])

  useEffect(() => {
    setActiveActionIndex(0)
  }, [query])

  const handleNavigate = async (rawInput: string) => {
    const trimmedInput = rawInput.trim()
    const engine = SEARCH_ENGINES[currentEngine] || SEARCH_ENGINES[DEFAULT_ENGINE]
    const bang = parseSearchBang(trimmedInput)

    let targetUrl: string
    let tabTitle: string

    if (bang) {
      const bangEngine = SEARCH_ENGINES[bang.engineId]
      if (!bang.cleanQuery) {
        targetUrl = bangEngine.homeUrl
        tabTitle = bangEngine.name
      } else {
        const isDark = resolveIsDark(settings?.theme)
        targetUrl = buildSearchUrl(bang.cleanQuery, bang.engineId, isDark)
        tabTitle = `${bang.cleanQuery} - ${bangEngine.name} Search`
      }
    } else if (!trimmedInput) {
      if (mode === 'new-tab') {
        targetUrl = engine.homeUrl
        tabTitle = engine.name
      } else {
        return
      }
    } else if (isUrl(trimmedInput)) {
      targetUrl = normalizeUrl(trimmedInput)
      tabTitle = trimmedInput
    } else {
      const isDark = resolveIsDark(settings?.theme)
      targetUrl = buildSearchUrl(trimmedInput, currentEngine, isDark)
      tabTitle = `${trimmedInput} - ${engine.name} Search`
    }

    setOpen(false)

    // In 'new-tab' mode (or if no active tab exists), CREATE A BRAND NEW TAB
    if (mode === 'new-tab' || !activeTab) {
      if (activeSpaceId) {
        const targetSpace = spaceForLink(targetUrl, activeSpaceId)
        if (targetSpace !== activeSpaceId) switchToSpace(targetSpace)
        const newTab = await api.tabs.create({
          spaceId: targetSpace,
          url: targetUrl,
          title: tabTitle
        })
        placeNewTab(targetSpace, newTab, true)
      }
    } else {
      // In 'navigate' mode (user clicked address bar / Ctrl+L), UPDATE current active tab
      window.dispatchEvent(
        new CustomEvent('tct:webview-navigate', {
          detail: { tabId: activeTab.id, url: targetUrl }
        })
      )
      await updateTab(activeTab.id, {
        url: targetUrl,
        title: tabTitle
      })
    }
  }

  const handleSwitchTab = (tabId: string, spaceId: string) => {
    setOpen(false)
    if (spaceId !== activeSpaceId) {
      setActiveSpace(spaceId)
    }
    setActiveTab(tabId)
  }

  const handleSwitchSpace = (spaceId: string) => {
    setOpen(false)
    setActiveSpace(spaceId)
  }

  const handleSelectEngine = async (engineId: SearchEngineId) => {
    await setDefaultSearchEngine(engineId)
  }

  const runCommandAction = (action: CommandAction) => {
    setOpen(false)
    const store = useBrowserStore.getState()
    switch (action.id) {
      case 'ask-page':
        window.dispatchEvent(new CustomEvent('tct:ask-page'))
        break
      case 'read-aloud':
        window.dispatchEvent(new CustomEvent('tct:read-aloud'))
        break
      case 'reader-mode':
        window.dispatchEvent(new CustomEvent('tct:toggle-reader-mode'))
        break
      case 'toggle-theme':
        void useThemeStore.getState().toggleTheme()
        break
      case 'split-view':
        window.dispatchEvent(new CustomEvent('tct:toggle-split-view'))
        break
      case 'notes':
        window.dispatchEvent(new CustomEvent('tct:toggle-notes'))
        break
      case 'passwords':
        window.dispatchEvent(new CustomEvent('tct:open-passwords'))
        break
      case 'bookmarks':
        window.dispatchEvent(new CustomEvent('open-bookmarks'))
        break
      case 'history':
        if (!isPrivateWindow) window.dispatchEvent(new CustomEvent('open-history'))
        break
      case 'downloads':
        window.dispatchEvent(new CustomEvent('open-downloads'))
        break
      case 'capture':
        window.dispatchEvent(new CustomEvent('tct:web-capture'))
        break
      case 'devtools':
        window.dispatchEvent(new CustomEvent('tct:shortcut-action', { detail: 'toggle-devtools' }))
        break
      case 'new-private':
        void openPrivateWindow()
        break
      case 'settings':
        window.dispatchEvent(new CustomEvent('open-settings'))
        break
      case 'task-manager':
        store.setTaskManagerOpen(true)
        break
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (isActionMode) {
      if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
        e.preventDefault()
        if (matchedActions.length > 0) setActiveActionIndex((i) => (i + 1) % matchedActions.length)
        return
      }
      if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
        e.preventDefault()
        if (matchedActions.length > 0) setActiveActionIndex((i) => (i - 1 + matchedActions.length) % matchedActions.length)
        return
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        const target = matchedActions[activeActionIndex] ?? matchedActions[0]
        if (target) runCommandAction(target)
        return
      }
      return
    }

    // Tab key cycles through search engines
    if (e.key === 'Tab') {
      e.preventDefault()
      const engineKeys = Object.keys(SEARCH_ENGINES) as SearchEngineId[]
      const currentIndex = engineKeys.indexOf(currentEngine)
      const nextIndex = (currentIndex + 1) % engineKeys.length
      handleSelectEngine(engineKeys[nextIndex])
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      handleNavigate(trimmed)
    }
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      {/* Top Header with Dynamic Leading Icon, Search Input and Inline Engine Switcher */}
      <div className="relative flex items-center px-4 h-14 border-b border-border bg-popover/95 backdrop-blur-md gap-3">
        {/* Dynamic Leading Icon */}
        <div className="shrink-0 flex items-center justify-center">
          {trimmed ? (
            isInputUrl ? (
              <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/25 text-blue-500 dark:text-blue-400 flex items-center justify-center shadow-sm">
                <Globe className="w-4 h-4" />
              </div>
            ) : (
              <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/25 text-primary flex items-center justify-center shadow-sm">
                <Search className="w-4 h-4" />
              </div>
            )
          ) : (
            <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
              <Search className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Command Input Field */}
        <div className="flex-1 min-w-0">
          <CommandPrimitive.Input
            placeholder={
              mode === 'new-tab'
                ? 'Search, type !bang, or enter URL for new tab...'
                : 'Search the web, type !bang, or enter URL...'
            }
            value={query}
            onValueChange={setQuery}
            onKeyDown={handleKeyDown}
            autoFocus
            className="w-full bg-transparent text-[15px] font-medium text-foreground placeholder:text-muted-foreground outline-none border-none focus:outline-none focus:ring-0 selection:bg-primary/30"
          />
        </div>

        {/* Active !bang indicator pill */}
        {parsedBang && (
          <span
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border border-primary/30 bg-primary/10 text-foreground shrink-0"
            title={`Bang shortcut active: ${SEARCH_ENGINES[parsedBang.engineId].name}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${SEARCH_ENGINES[parsedBang.engineId].dotClass}`} />
            <span>{SEARCH_ENGINES[parsedBang.engineId].shortName}</span>
            <code className="text-[10px] font-mono text-muted-foreground">{parsedBang.bang}</code>
          </span>
        )}

        {/* Clear query button */}
        {query.length > 0 && (
          <button
            onClick={() => setQuery('')}
            className="p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0 outline-none focus:outline-none"
            title="Clear input"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Search Engine Switcher Pill Button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-foreground transition-colors text-xs font-medium border border-border shadow-xs shrink-0 outline-none focus:outline-none select-none cursor-pointer"
              title="Click or press Tab to change search engine"
            >
              <span className={`w-2 h-2 rounded-full ${SEARCH_ENGINES[currentEngine]?.dotClass || 'bg-primary'}`} />
              <span className="tracking-tight">{SEARCH_ENGINES[currentEngine]?.name || 'DuckDuckGo'}</span>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-56 max-h-80 overflow-y-auto bg-popover text-popover-foreground border border-border backdrop-blur-xl shadow-2xl rounded-xl p-1 z-50"
          >
            {Object.values(SEARCH_ENGINES).map((eng) => {
              const isSelected = currentEngine === eng.id
              return (
                <DropdownMenuItem
                  key={eng.id}
                  onClick={() => handleSelectEngine(eng.id)}
                  className="flex items-center justify-between px-2.5 py-2 text-xs rounded-lg cursor-pointer hover:bg-accent focus:bg-accent text-foreground transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${eng.dotClass}`} />
                    <span className="font-medium truncate">{eng.name}</span>
                    {eng.bangs[0] && (
                      <code className="text-[10px] font-mono text-muted-foreground px-1 py-0.2 rounded bg-muted/70 border border-border/60">
                        {eng.bangs[0]}
                      </code>
                    )}
                  </div>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                  )}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Results and suggestions */}
      <CommandList className="bg-popover text-popover-foreground max-h-[380px] p-2">
        {isActionMode ? (
          matchedActions.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">No matching browser actions.</div>
          ) : (
            <div className="space-y-0.5">
              <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Browser Actions
              </div>
              {matchedActions.map((action, idx) => (
                <button
                  key={action.id}
                  type="button"
                  onMouseEnter={() => setActiveActionIndex(idx)}
                  onClick={() => runCommandAction(action)}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left transition-colors ${idx === activeActionIndex ? 'bg-accent text-foreground' : 'hover:bg-accent'}`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-foreground truncate">{action.label}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{action.description}</div>
                  </div>
                </button>
              ))}
            </div>
          )
        ) : (
          <>
            <CommandEmpty className="py-8 text-center text-xs text-muted-foreground">
              Press <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-foreground font-mono">↵ Enter</kbd> to search with {effectiveEngineMeta.name}
            </CommandEmpty>

            <SearchResults
              query={query}
              currentEngine={effectiveEngine}
              tabs={tabs}
              spaces={spaces}
              activeSpaceId={activeSpaceId}
              mode={mode}
              onNavigate={handleNavigate}
              onSelectTab={handleSwitchTab}
              onSelectSpace={handleSwitchSpace}
            />
          </>
        )}
      </CommandList>

      {/* Bottom Keyboard Hints & Space Indicator */}
      <div className="h-9 px-4 flex items-center justify-between border-t border-border bg-muted/40 text-xs text-muted-foreground font-medium select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-background border border-border font-mono text-[11px] text-foreground shadow-xs">↵</kbd>
            <span>Open</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-background border border-border font-mono text-[11px] text-foreground shadow-xs">↑↓</kbd>
            <span>Navigate</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-background border border-border font-mono text-[11px] text-foreground shadow-xs">&gt;</kbd>
            <span>Actions</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-background border border-border font-mono text-[11px] text-foreground shadow-xs">Tab</kbd>
            <span>Engine</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-background border border-border font-mono text-[11px] text-foreground shadow-xs">Esc</kbd>
            <span>Close</span>
          </span>
        </div>

        {activeSpace && (
          <div className="flex items-center gap-1.5 text-foreground text-xs">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: activeSpace.color }}
            />
            <span className="truncate max-w-[120px]">{activeSpace.name}</span>
          </div>
        )}
      </div>

    </CommandDialog>
  )
}
