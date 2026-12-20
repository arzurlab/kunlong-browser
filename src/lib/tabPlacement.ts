import { useBrowserStore } from '@/store/useBrowserStore'
import { api } from '@/lib/ipc'
import type { Tab } from '@/types/api'

/** Settings → Tabs → "Add new tabs to the top" */
export function newTabsOnTop(): boolean {
  return !!useBrowserStore.getState().settings?.newTabsOnTop
}

/**
 * Put a freshly created tab (New Tab, Ctrl+T, clicked links, dropped links…) where the user wants it:
 * first after the pinned tabs when "Add new tabs to the top" is on, otherwise at the bottom (end)
 * of the tab list.
 */
export function placeNewTab(spaceId: string, tab: Tab, makeActive = true): void {
  const store = useBrowserStore.getState()
  const others = (store.tabsBySpace[spaceId] || []).filter((t) => t.id !== tab.id)

  let next: Tab[]
  if (newTabsOnTop()) {
    const firstUnpinned = others.findIndex((t) => !t.isPinned)
    const at = firstUnpinned === -1 ? others.length : firstUnpinned
    next = [...others.slice(0, at), tab, ...others.slice(at)].map((t, order) => ({ ...t, order }))
  } else {
    next = [...others, tab].map((t, order) => ({ ...t, order }))
  }

  useBrowserStore.setState((s) => ({
    tabsBySpace: { ...s.tabsBySpace, [spaceId]: next },
    activeTabId: makeActive ? tab.id : s.activeTabId
  }))
  // Keep the order after a restart
  try {
    void api.tabs?.reorder?.(spaceId, next.map((t) => t.id))?.catch?.(() => {})
  } catch {}
}
