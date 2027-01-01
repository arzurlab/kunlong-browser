import type { Space, Tab } from '@/types/api'
import { ACCENT_OPTIONS } from '@/lib/theme'
import { BROWSER_THEMES } from '@shared/browserThemes'

export interface QuickFindCommand {
  kind: 'command'
  id: string
  label: string
  keywords: string[]
  shortcutActionId?: string
  hasArrow?: boolean
  hideInPrivate?: boolean
}

export interface QuickFindThemeItem {
  kind: 'theme'
  id: string
  themeId: string
  label: string
  subtitle: 'Theme' | 'Accent'
  hex: string
  lightPrimary: string
  isActive: boolean
}

export interface QuickFindSpaceItem {
  kind: 'space'
  id: string
  space: Space
  label: string
  isActive: boolean
}

export interface QuickFindTabItem {
  kind: 'tab'
  id: string
  spaceId: string
  spaceName: string
  tab: Tab
  label: string
  subtitle: string
  isActive: boolean
}

export type QuickFindItem = QuickFindCommand | QuickFindThemeItem | QuickFindSpaceItem | QuickFindTabItem

export const QUICK_FIND_COMMANDS: QuickFindCommand[] = [
  { kind: 'command', id: 'switch-space', label: 'Switch Space...', keywords: ['space', 'workspace', 'session'], hasArrow: true },
  { kind: 'command', id: 'choose-theme', label: 'Choose Theme...', keywords: ['theme', 'color', 'palette', 'accent', 'skin', 'appearance', 'style'], hasArrow: true },
  { kind: 'command', id: 'toggle-theme', label: 'Toggle Dark / Light Mode', keywords: ['dark', 'light', 'theme', 'appearance'] },
  { kind: 'command', id: 'theme-mode-dark', label: 'Theme: Dark Mode', keywords: ['theme', 'dark', 'mode', 'night', 'appearance'] },
  { kind: 'command', id: 'theme-mode-light', label: 'Theme: Light Mode', keywords: ['theme', 'light', 'mode', 'day', 'appearance'] },
  { kind: 'command', id: 'theme-mode-system', label: 'Theme: Use System Mode', keywords: ['theme', 'system', 'auto', 'os', 'mode', 'appearance'] },

  { kind: 'command', id: 'new-tab', label: 'New Tab', keywords: ['open', 'create', 'tab'], shortcutActionId: 'new-tab' },
  { kind: 'command', id: 'new-window', label: 'New Window', keywords: ['open', 'window'], shortcutActionId: 'new-window', hideInPrivate: true },
  { kind: 'command', id: 'new-private-tab', label: 'New Private Window', keywords: ['incognito', 'inprivate', 'private'], shortcutActionId: 'new-private-tab', hideInPrivate: true },
  { kind: 'command', id: 'reopen-tab', label: 'Reopen Closed Tab', keywords: ['restore', 'undo', 'closed'], shortcutActionId: 'reopen-tab' },
  { kind: 'command', id: 'prev-tab', label: 'Show Previous Tab', keywords: ['previous', 'left', 'tab'], shortcutActionId: 'prev-tab' },
  { kind: 'command', id: 'next-tab', label: 'Show Next Tab', keywords: ['next', 'right', 'tab'], shortcutActionId: 'next-tab' },
  { kind: 'command', id: 'switch-tab-last', label: 'Go to Last Tab', keywords: ['last', 'end', 'tab'], shortcutActionId: 'switch-tab-last' },
  { kind: 'command', id: 'tab-search', label: 'Search All Open Tabs...', keywords: ['find', 'tabs', 'jump'], shortcutActionId: 'tab-search', hasArrow: true },
  { kind: 'command', id: 'close-tab', label: 'Close Tab', keywords: ['remove', 'exit', 'tab'], shortcutActionId: 'close-tab' },
  { kind: 'command', id: 'toggle-pin-tab', label: 'Pin / Unpin Current Tab', keywords: ['pin', 'unpin', 'tab'] },
  { kind: 'command', id: 'toggle-mute-tab', label: 'Mute / Unmute Current Tab', keywords: ['mute', 'unmute', 'audio', 'sound'] },
  { kind: 'command', id: 'open-snoozed-tabs', label: 'Snoozed Tabs', keywords: ['snooze', 'remind', 'later', 'tabs'], hideInPrivate: true },

  { kind: 'command', id: 'back', label: 'Go Back', keywords: ['back', 'previous', 'navigate'], shortcutActionId: 'back' },
  { kind: 'command', id: 'forward', label: 'Go Forward', keywords: ['forward', 'next', 'navigate'], shortcutActionId: 'forward' },
  { kind: 'command', id: 'reload', label: 'Reload Page', keywords: ['refresh', 'reload'], shortcutActionId: 'reload' },
  { kind: 'command', id: 'hard-reload', label: 'Hard Reload (Bypass Cache)', keywords: ['refresh', 'hard', 'reload', 'cache'], shortcutActionId: 'hard-reload' },
  { kind: 'command', id: 'focus-address-bar', label: 'Focus Address Bar', keywords: ['address', 'url', 'location', 'bar'], shortcutActionId: 'focus-address-bar' },
  { kind: 'command', id: 'open-command-bar', label: 'Open Command Bar', keywords: ['command', 'search', 'url', 'bang'], shortcutActionId: 'open-command-bar' },

  { kind: 'command', id: 'toggle-split-view', label: 'Toggle Split View', keywords: ['split', 'side', 'pane'], shortcutActionId: 'toggle-split-view' },
  { kind: 'command', id: 'toggle-sidebar', label: 'Toggle Sidebar', keywords: ['sidebar', 'collapse', 'expand'], shortcutActionId: 'toggle-sidebar' },
  { kind: 'command', id: 'toggle-favorites-bar', label: 'Show / Hide Favorites Bar', keywords: ['favorites', 'bookmarks', 'bar'], shortcutActionId: 'toggle-favorites-bar' },
  { kind: 'command', id: 'toggle-reader-mode', label: 'Toggle Reader Mode', keywords: ['reader', 'article', 'clean'], shortcutActionId: 'toggle-reader-mode' },
  { kind: 'command', id: 'toggle-zen-mode', label: 'Toggle Zen Mode', keywords: ['zen', 'fullscreen', 'focus'], shortcutActionId: 'toggle-zen-mode' },
  { kind: 'command', id: 'toggle-fullscreen', label: 'Toggle Full Screen', keywords: ['fullscreen', 'maximize', 'screen'] },
  { kind: 'command', id: 'toggle-pip', label: 'Picture-in-Picture', keywords: ['pip', 'video', 'mini'], shortcutActionId: 'toggle-pip' },
  { kind: 'command', id: 'zoom-in', label: 'Zoom In', keywords: ['zoom', 'in', 'bigger', 'scale'], shortcutActionId: 'zoom-in' },
  { kind: 'command', id: 'zoom-out', label: 'Zoom Out', keywords: ['zoom', 'out', 'smaller', 'scale'], shortcutActionId: 'zoom-out' },
  { kind: 'command', id: 'zoom-reset', label: 'Reset Zoom', keywords: ['zoom', 'reset', 'actual', '100'], shortcutActionId: 'zoom-reset' },
  { kind: 'command', id: 'toggle-blur-links', label: 'Blur Links', keywords: ['privacy', 'blur', 'links'], shortcutActionId: 'toggle-blur-links' },
  { kind: 'command', id: 'toggle-blur-browser', label: 'Blur Browser', keywords: ['privacy', 'blur', 'screen', 'hide'], shortcutActionId: 'toggle-blur-browser' },

  { kind: 'command', id: 'toggle-find', label: 'Find in Page', keywords: ['search', 'text', 'find'], shortcutActionId: 'toggle-find' },
  { kind: 'command', id: 'read-aloud', label: 'Read Aloud', keywords: ['tts', 'speak', 'voice', 'audio', 'listen', 'read'] },
  { kind: 'command', id: 'translate-page', label: 'Translate Page', keywords: ['translate', 'language', 'google'] },
  { kind: 'command', id: 'ask-page', label: 'Ask this Page', keywords: ['ai', 'summarize', 'chat'], shortcutActionId: 'ask-page', hasArrow: true },
  { kind: 'command', id: 'take-screenshot', label: 'Web Capture', keywords: ['screenshot', 'capture', 'snip'], shortcutActionId: 'take-screenshot' },
  { kind: 'command', id: 'print-page', label: 'Print Page', keywords: ['print', 'pdf'], shortcutActionId: 'print-page' },
  { kind: 'command', id: 'save-page', label: 'Save Page As...', keywords: ['save', 'download', 'html', 'page'], shortcutActionId: 'save-page' },
  { kind: 'command', id: 'view-source', label: 'View Page Source', keywords: ['source', 'html', 'code'], shortcutActionId: 'view-source' },
  { kind: 'command', id: 'open-boosts', label: 'Boost This Site', keywords: ['boost', 'css', 'style', 'customize'] },
  { kind: 'command', id: 'hide-element', label: 'Hide an Element', keywords: ['hide', 'block', 'element', 'picker'] },
  { kind: 'command', id: 'open-highlights', label: 'Highlights', keywords: ['highlight', 'notes', 'marker'], hideInPrivate: true },

  { kind: 'command', id: 'toggle-notes', label: 'Space Notes', keywords: ['notes', 'memo'], shortcutActionId: 'toggle-notes' },
  { kind: 'command', id: 'open-focus-timer', label: 'Focus Timer (Pomodoro)', keywords: ['pomodoro', 'timer', 'focus', 'break'] },
  { kind: 'command', id: 'open-meeting-mode', label: 'Meeting Mode', keywords: ['meeting', 'video', 'call'] },
  { kind: 'command', id: 'open-smart-tools', label: 'Smart Tools', keywords: ['smart', 'tools', 'tidy', 'compare'], hideInPrivate: true },
  { kind: 'command', id: 'open-space-templates', label: 'Space Templates', keywords: ['template', 'space', 'preset'] },
  { kind: 'command', id: 'toggle-devtools', label: 'Developer Tools', keywords: ['devtools', 'inspect', 'console'], shortcutActionId: 'toggle-devtools' },

  { kind: 'command', id: 'open-favorites', label: 'Favorites', keywords: ['favorites', 'bookmarks', 'star'], shortcutActionId: 'open-favorites' },
  { kind: 'command', id: 'open-bookmarks', label: 'Bookmarks', keywords: ['bookmark', 'favorites', 'star'], shortcutActionId: 'toggle-bookmark' },
  { kind: 'command', id: 'open-history', label: 'History', keywords: ['history', 'recent'], shortcutActionId: 'open-history', hideInPrivate: true },
  { kind: 'command', id: 'open-downloads', label: 'Downloads', keywords: ['downloads', 'files'], shortcutActionId: 'open-downloads' },
  { kind: 'command', id: 'open-passwords', label: 'Passwords', keywords: ['passwords', 'login', 'vault'], hasArrow: true },
  { kind: 'command', id: 'open-addresses', label: 'Addresses & Autofill', keywords: ['address', 'autofill', 'form'] },
  { kind: 'command', id: 'open-task-manager', label: 'Task Manager', keywords: ['memory', 'ram', 'cpu', 'tasks'], shortcutActionId: 'open-task-manager' },
  { kind: 'command', id: 'open-extensions', label: 'Extensions', keywords: ['addons', 'plugins', 'extensions'], hasArrow: true },
  { kind: 'command', id: 'open-extensions-folder', label: 'Open Extensions Folder', keywords: ['extensions', 'folder', 'files'] },
  { kind: 'command', id: 'open-privacy-report', label: 'Privacy Report', keywords: ['trackers', 'ads', 'privacy'], hasArrow: true },
  { kind: 'command', id: 'clear-data', label: 'Clear Browsing Data', keywords: ['clear', 'cache', 'cookies', 'history', 'delete'], shortcutActionId: 'clear-data' },

  { kind: 'command', id: 'shortcut-help', label: 'Keyboard Shortcuts', keywords: ['keys', 'hotkeys', 'help'], shortcutActionId: 'shortcut-help', hasArrow: true },
  { kind: 'command', id: 'open-onboarding', label: 'Welcome Tour', keywords: ['tour', 'welcome', 'onboarding', 'guide'] },
  { kind: 'command', id: 'open-about', label: 'About Kunlong', keywords: ['about', 'version', 'update', 'info'] },
  { kind: 'command', id: 'open-settings', label: 'Settings', keywords: ['preferences', 'config', 'settings'], shortcutActionId: 'open-settings', hasArrow: true }
]

/** Builds selectable theme and accent items matching the Settings > Appearance theme picker. */
export function buildQuickFindThemeItems(query: string, currentAccent?: string, themes = BROWSER_THEMES): QuickFindThemeItem[] {
  const q = query.trim().toLowerCase()
  const all: QuickFindThemeItem[] = [
    ...themes.map((t) => ({
      kind: 'theme' as const,
      id: `theme:${t.id}`,
      themeId: t.id,
      label: t.name,
      subtitle: 'Theme' as const,
      hex: t.darkPrimary,
      lightPrimary: t.lightPrimary,
      isActive: currentAccent === t.id
    })),
    ...ACCENT_OPTIONS.map((a) => ({
      kind: 'theme' as const,
      id: `theme:${a.id}`,
      themeId: a.id,
      label: a.id === 'kunlong-blue' ? 'Original (Kunlong Blue)' : a.name,
      subtitle: 'Accent' as const,
      hex: a.hex,
      lightPrimary: a.lightPrimary,
      isActive: currentAccent === a.id
    }))
  ]

  if (!q) return all
  return all.filter(
    (item) =>
      item.label.toLowerCase().includes(q) ||
      item.themeId.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q)
  )
}

export interface BuildQuickFindParams {
  query: string
  spaces: Space[]
  tabsBySpace: Record<string, Tab[]>
  activeSpaceId: string | null
  activeTabId: string | null
  currentAccent?: string
  themes?: typeof BROWSER_THEMES
  isPrivateWindow?: boolean
}

export function filterQuickFindItems({
  query,
  spaces,
  tabsBySpace,
  activeSpaceId,
  activeTabId,
  currentAccent,
  themes,
  isPrivateWindow = false
}: BuildQuickFindParams): QuickFindItem[] {
  const q = query.trim().toLowerCase()

  const commands = QUICK_FIND_COMMANDS.filter((c) => {
    if (isPrivateWindow && c.hideInPrivate) return false
    if (!q) return true
    return c.label.toLowerCase().includes(q) || c.keywords.some((k) => k.includes(q))
  })

  // Surface matching themes directly when searching (e.g. "dracula", "tokyo", "theme")
  const themeItems = q ? buildQuickFindThemeItems(q, currentAccent, themes) : []

  const spaceItems: QuickFindSpaceItem[] = spaces
    .filter((s) => !q || s.name.toLowerCase().includes(q) || 'space'.includes(q) || 'session'.includes(q))
    .map((space) => ({
      kind: 'space',
      id: `space:${space.id}`,
      space,
      label: `Switch to ${space.name}`,
      isActive: space.id === activeSpaceId
    }))

  const spaceNames = new Map(spaces.map((s) => [s.id, s.name]))
  const tabItems: QuickFindTabItem[] = []
  for (const [spaceId, tabs] of Object.entries(tabsBySpace)) {
    const spaceName = spaceNames.get(spaceId) || 'Space'
    for (const tab of tabs) {
      const title = tab.title || 'New Tab'
      const url = tab.url || ''
      if (!q || title.toLowerCase().includes(q) || url.toLowerCase().includes(q) || spaceName.toLowerCase().includes(q)) {
        tabItems.push({
          kind: 'tab',
          id: `tab:${tab.id}`,
          spaceId,
          spaceName,
          tab,
          label: title,
          subtitle: url,
          isActive: tab.id === activeTabId
        })
      }
    }
  }

  // When empty, keep commands at the top matching the quick-find palette layout; when searching, show commands then themes then spaces then tabs
  return [...commands, ...themeItems, ...spaceItems, ...tabItems]
}
