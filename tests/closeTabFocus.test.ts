import { beforeEach, describe, expect, it } from 'vitest'
import { useBrowserStore } from '@/store/useBrowserStore'
import type { Tab } from '@/types/api'

const makeTab = (id: string, order: number): Tab => ({
  id,
  spaceId: 'sp-1',
  url: `https://example.com/${id}`,
  title: id,
  favicon: null,
  isPinned: false,
  groupId: null,
  order,
  lastVisited: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z'
})

describe('close tab focus behavior', () => {
  beforeEach(() => {
    useBrowserStore.setState({
      activeSpaceId: 'sp-1',
      activeTabId: 't-1',
      splitTabId: null,
      splitPair: null,
      focusedSplitTabId: null,
      extraSplitTabIds: [],
      recentlyClosedTabs: [],
      tabsBySpace: {
        'sp-1': [makeTab('t-1', 0), makeTab('t-2', 1), makeTab('t-3', 2), makeTab('t-4', 3)]
      }
    })
  })

  it('selects the tab directly above when closing a middle tab', () => {
    useBrowserStore.setState({ activeTabId: 't-3' })
    useBrowserStore.getState().removeTabFromStore('t-3')
    expect(useBrowserStore.getState().activeTabId).toBe('t-2')
  })

  it('selects the tab directly above when closing the last/bottom tab', () => {
    useBrowserStore.setState({ activeTabId: 't-4' })
    useBrowserStore.getState().removeTabFromStore('t-4')
    expect(useBrowserStore.getState().activeTabId).toBe('t-3')
  })

  it('selects the new first tab when closing the first/top tab', () => {
    useBrowserStore.setState({ activeTabId: 't-1' })
    useBrowserStore.getState().removeTabFromStore('t-1')
    expect(useBrowserStore.getState().activeTabId).toBe('t-2')
  })

  it('sets activeTabId to null when closing the only remaining tab', () => {
    useBrowserStore.setState({
      activeTabId: 't-1',
      tabsBySpace: { 'sp-1': [makeTab('t-1', 0)] }
    })
    useBrowserStore.getState().removeTabFromStore('t-1')
    expect(useBrowserStore.getState().activeTabId).toBeNull()
  })

  it('keeps the current active tab when closing an inactive tab', () => {
    useBrowserStore.setState({ activeTabId: 't-4' })
    useBrowserStore.getState().removeTabFromStore('t-2')
    expect(useBrowserStore.getState().activeTabId).toBe('t-4')
  })
})
