import type { Space, Tab } from '@/types/api'

export interface QuickFindCommand {
  kind: 'command'
  id: string
  label: string
  keywords: string[]
  shortcutActionId?: string
  hasArrow?: boolean
  hideInPrivate?: boolean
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

export type QuickFindItem = QuickFindCommand | QuickFindSpaceItem | QuickFindTabItem

export const QUICK_FIND_COMMANDS: QuickFindCommand[] = [
  { kind: 'command', id: 'switch-space', label: 'Switch Space...', keywords: ['space', 'workspace', 'session'], hasArrow: true },
  { kind: 'command', id: 'new-tab', label: 'New Tab', keywords: ['open', 'create', 'tab'], shortcutActionId: 'new-tab' },
  { kind: 'command', id: 'new-window', label: 'New Window', keywords: ['open', 'window'], shortcutActionId: 'new-window', hideInPrivate: true },
  { kind: 'command', id: 'new-private-tab', label: 'New Private Window', keywords: ['incognito', 'inprivate', 'private'], shortcutActionId: 'new-private-tab', hideInPrivate: true },
  { kind: 'command', id: 'reopen-tab', label: 'Reopen Closed Tab', keywords: ['restore', 'undo', 'closed'], shortcutActionId: 'reopen-tab' },
  { kind: 'command', id: 'prev-tab', label: 'Show Previous Tab', keywords: ['previous', 'left', 'tab'], shortcutActionId: 'prev-tab' },
  { kind: 'command', id: 'next-tab', label: 'Show Next Tab', keywords: ['next', 'right', 'tab'], shortcutActionId: 'next-tab' },
  { kind: 'command', id: 'tab-search', label: 'Search All Open Tabs...', keywords: ['find', 'tabs', 'jump'], shortcutActionId: 'tab-search', hasArrow: true },
  { kind: 'command', id: 'close-tab', label: 'Close Tab', keywords: ['remove', 'exit', 'tab'], shortcutActionId: 'close-tab' },
  { kind: 'command', id: 'reload', label: 'Reload Page', keywords: ['refresh', 'reload'], shortcutActionId: 'reload' },
  { kind: 'command', id: 'toggle-pin-tab', label: 'Pin / Unpin Current Tab', keywords: ['pin', 'unpin', 'tab'] },
  { kind: 'command', id: 'toggle-mute-tab', label: 'Mute / Unmute Current Tab', keywords: ['mute', 'unmute', 'audio', 'sound'] },
  { kind: 'command', id: 'toggle-split-view', label: 'Toggle Split View', keywords: ['split', 'side', 'pane'], shortcutActionId: 'toggle-split-view' },
  { kind: 'command', id: 'toggle-theme', label: 'Toggle Dark / Light Mode', keywords: ['dark', 'light', 'theme', 'appearance'] },
  { kind: 'command', id: 'toggle-sidebar', label: 'Toggle Sidebar', keywords: ['sidebar', 'collapse', 'expand'], shortcutActionId: 'toggle-sidebar' },
  { kind: 'command', id: 'toggle-reader-mode', label: 'Toggle Reader Mode', keywords: ['reader', 'article', 'clean'], shortcutActionId: 'toggle-reader-mode' },
  { kind: 'command', id: 'toggle-zen-mode', label: 'Toggle Zen Mode', keywords: ['zen', 'fullscreen', 'focus'], shortcutActionId: 'toggle-zen-mode' },
  { kind: 'command', id: 'toggle-pip', label: 'Picture-in-Picture', keywords: ['pip', 'video', 'mini'], shortcutActionId: 'toggle-pip' },
  { kind: 'command', id: 'toggle-blur-links', label: 'Blur Links', keywords: ['privacy', 'blur', 'links'], shortcutActionId: 'toggle-blur-links' },
  { kind: 'command', id: 'toggle-blur-browser', label: 'Blur Browser', keywords: ['privacy', 'blur', 'screen', 'hide'], shortcutActionId: 'toggle-blur-browser' },
  { kind: 'command', id: 'toggle-find', label: 'Find in Page', keywords: ['search', 'text', 'find'], shortcutActionId: 'toggle-find' },
  { kind: 'command', id: 'toggle-notes', label: 'Space Notes', keywords: ['notes', 'memo'], shortcutActionId: 'toggle-notes' },
  { kind: 'command', id: 'ask-page', label: 'Ask this Page', keywords: ['ai', 'summarize', 'chat'], shortcutActionId: 'ask-page', hasArrow: true },
  { kind: 'command', id: 'take-screenshot', label: 'Web Capture', keywords: ['screenshot', 'capture', 'snip'], shortcutActionId: 'take-screenshot' },
  { kind: 'command', id: 'toggle-devtools', label: 'Developer Tools', keywords: ['devtools', 'inspect', 'console'], shortcutActionId: 'toggle-devtools' },
  { kind: 'command', id: 'open-bookmarks', label: 'Bookmarks', keywords: ['bookmark', 'favorites', 'star'], shortcutActionId: 'toggle-bookmark' },
  { kind: 'command', id: 'open-history', label: 'History', keywords: ['history', 'recent'], shortcutActionId: 'open-history', hideInPrivate: true },
  { kind: 'command', id: 'open-downloads', label: 'Downloads', keywords: ['downloads', 'files'], shortcutActionId: 'open-downloads' },
  { kind: 'command', id: 'open-passwords', label: 'Passwords', keywords: ['passwords', 'login', 'vault'], hasArrow: true },
  { kind: 'command', id: 'open-task-manager', label: 'Task Manager', keywords: ['memory', 'ram', 'cpu', 'tasks'], shortcutActionId: 'open-task-manager' },
  { kind: 'command', id: 'open-extensions', label: 'Extensions', keywords: ['addons', 'plugins', 'extensions'], hasArrow: true },
  { kind: 'command', id: 'open-privacy-report', label: 'Privacy Report', keywords: ['trackers', 'ads', 'privacy'], hasArrow: true },
  { kind: 'command', id: 'shortcut-help', label: 'Keyboard Shortcuts', keywords: ['keys', 'hotkeys', 'help'], shortcutActionId: 'shortcut-help', hasArrow: true },
  { kind: 'command', id: 'open-settings', label: 'Settings', keywords: ['preferences', 'config', 'settings'], shortcutActionId: 'open-settings', hasArrow: true }
]

export interface BuildQuickFindParams {
  query: string
  spaces: Space[]
  tabsBySpace: Record<string, Tab[]>
  activeSpaceId: string | null
  activeTabId: string | null
  isPrivateWindow?: boolean
}

export function filterQuickFindItems({
  query,
  spaces,
  tabsBySpace,
  activeSpaceId,
  activeTabId,
  isPrivateWindow = false
}: BuildQuickFindParams): QuickFindItem[] {
  const q = query.trim().toLowerCase()

  const commands = QUICK_FIND_COMMANDS.filter((c) => {
    if (isPrivateWindow && c.hideInPrivate) return false
    if (!q) return true
    return c.label.toLowerCase().includes(q) || c.keywords.some((k) => k.includes(q))
  })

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

  // When empty, keep commands at the top matching the quick-find palette layout; when searching, show commands then spaces then tabs
  return [...commands, ...spaceItems, ...tabItems]
}
