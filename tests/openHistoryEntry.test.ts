import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { api } from '@/lib/ipc'
import { openHistoryEntry } from '@/lib/openHistoryEntry'
import { useBrowserStore } from '@/store/useBrowserStore'
import type { Tab } from '@/types/api'

vi.mock('@/lib/ipc', () => ({ api: { tabs: { create: vi.fn(), update: vi.fn() } } }))

const entry = { url: 'https://example.com/search?q=new', title: 'New search' }
const start = { id: 'a', spaceId: 's', url: 'kunlong://start' } as Tab
const dispatchEvent = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal('window', { dispatchEvent })
  useBrowserStore.setState({ activeSpaceId: 's', activeTabId: 'a', tabsBySpace: { s: [start] } })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

it('replaces Start even when no webview receives the event', async () => {
  await openHistoryEntry(entry)
  expect(useBrowserStore.getState().tabsBySpace.s[0]).toMatchObject({ id: 'a', ...entry })
  expect(api.tabs.update).toHaveBeenCalledWith('a', entry)
  expect(api.tabs.create).not.toHaveBeenCalled()
})

it('targets the active webview for a query change and reloads an identical URL', async () => {
  useBrowserStore.getState().updateTabInStore('a', { url: 'https://example.com/search?q=old' })
  await openHistoryEntry(entry)
  expect(dispatchEvent.mock.calls[0][0]).toMatchObject({
    type: 'tct:webview-navigate', detail: { tabId: 'a', url: entry.url }
  })
  await openHistoryEntry(entry)
  expect(dispatchEvent.mock.calls[1][0]).toMatchObject({
    type: 'tct:webview-reload', detail: { tabId: 'a' }
  })
})

it.each([true, false])('creates and activates a tab for explicit new tab or empty space (newTab=%s)', async (newTab) => {
  if (!newTab) useBrowserStore.setState({ activeTabId: null, tabsBySpace: { s: [] } })
  const created = { ...start, ...entry, id: 'b' }
  vi.mocked(api.tabs.create).mockResolvedValueOnce(created)
  await openHistoryEntry(entry, newTab)
  expect(api.tabs.create).toHaveBeenCalledWith({ spaceId: 's', ...entry })
  expect(useBrowserStore.getState().activeTabId).toBe('b')
  expect(useBrowserStore.getState().tabsBySpace.s).toHaveLength(newTab ? 2 : 1)
})
