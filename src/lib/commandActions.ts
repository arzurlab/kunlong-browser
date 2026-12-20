/**
 * Smart Command Bar actions triggered with a leading `>` in Ctrl+K.
 */

export interface CommandAction {
  id: string
  label: string
  description: string
  keywords: string[]
  shortcut?: string
}

export const COMMAND_ACTIONS: CommandAction[] = [
  { id: 'ask-page', label: 'Ask this page (AI)', description: 'Open local AI panel with @tab context', keywords: ['ai', 'ollama', 'summarize', 'chat', 'ask', 'skill'] },
  { id: 'read-aloud', label: 'Read aloud', description: 'Listen to the current page with TTS', keywords: ['tts', 'speak', 'voice', 'audio', 'listen', 'read'] },
  { id: 'reader-mode', label: 'Toggle Reader Mode', description: 'Clean distraction-free article view', keywords: ['read', 'article', 'reader'] },
  { id: 'toggle-theme', label: 'Toggle Dark / Light theme', description: 'Switch browser appearance', keywords: ['dark', 'light', 'theme', 'mode'] },
  { id: 'split-view', label: 'Toggle Split View', description: 'View tabs side by side', keywords: ['split', 'pane', 'side', 'columns'] },
  { id: 'notes', label: 'Open Space Notes', description: 'Toggle notes drawer for this space', keywords: ['notes', 'note', 'memo'] },
  { id: 'passwords', label: 'Open Passwords & Generator', description: 'Manage saved logins or generate a password', keywords: ['password', 'login', 'generate', 'vault'] },
  { id: 'bookmarks', label: 'Open Bookmarks', description: 'Browse saved bookmarks and reading list', keywords: ['bookmark', 'favorite', 'star'] },
  { id: 'history', label: 'Open History', description: 'View browsing history', keywords: ['history', 'recent'] },
  { id: 'downloads', label: 'Open Downloads', description: 'Manage downloaded files', keywords: ['download', 'file'] },
  { id: 'capture', label: 'Web capture', description: 'Screenshot and annotate the active page', keywords: ['screenshot', 'capture', 'snip'] },
  { id: 'devtools', label: 'Toggle Developer Tools', description: 'Open docked inspector pane', keywords: ['devtools', 'inspect', 'console', 'debug'] },
  { id: 'new-private', label: 'New private window', description: 'Open an isolated private window', keywords: ['private', 'incognito', 'inprivate'] },
  { id: 'settings', label: 'Open Settings', description: 'Configure Kunlong preferences', keywords: ['settings', 'preferences', 'config'] },
  { id: 'task-manager', label: 'Open Task Manager', description: 'Monitor RAM and tab processes', keywords: ['task', 'memory', 'ram', 'cpu'] }
]

export function isActionQuery(raw: string): boolean {
  return raw.trimStart().startsWith('>')
}

export function filterCommandActions(raw: string): CommandAction[] {
  const q = raw.trimStart().replace(/^>\s*/, '').trim().toLowerCase()
  if (!q) return COMMAND_ACTIONS
  return COMMAND_ACTIONS.filter(
    (a) =>
      a.label.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.keywords.some((k) => k.includes(q))
  )
}
