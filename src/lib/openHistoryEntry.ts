import { api } from '@/lib/ipc'
import { placeNewTab } from '@/lib/tabPlacement'
import { useBrowserStore } from '@/store/useBrowserStore'
import type { HistoryEntry } from '@/types/api'

export async function openHistoryEntry(entry: Pick<HistoryEntry, 'url' | 'title'>, newTab = false) {
  const store = useBrowserStore.getState()
  const spaceId = store.activeSpaceId
  if (!spaceId) throw new Error('No active space')

  const active = store.tabsBySpace[spaceId]?.find((tab) => tab.id === store.activeTabId)
  const { url } = entry
  const title = entry.title || url
  if (newTab || !active) {
    const tab = await api.tabs.create({ spaceId, url, title })
    placeNewTab(spaceId, tab)
    return
  }

  if (active.url === url) {
    window.dispatchEvent(new CustomEvent('tct:webview-reload', { detail: { tabId: active.id } }))
    return
  }

  // Live pages need explicit navigation for query-only changes. The Start page
  // has no webview, so the tab URL must also change to mount one.
  window.dispatchEvent(new CustomEvent('tct:webview-navigate', { detail: { tabId: active.id, url } }))
  store.updateTabInStore(active.id, { url, title })
  await api.tabs.update(active.id, { url, title })
}
