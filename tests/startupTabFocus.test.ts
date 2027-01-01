import { beforeEach, describe, expect, it } from 'vitest'
import { useBrowserStore } from '@/store/useBrowserStore'
import type { Space, Tab } from '@/types/api'

const tabs = [{ id: 'youtube', spaceId: 'personal', isPinned: true }, { id: 'other', spaceId: 'personal' }] as Tab[]
const personal = { id: 'personal', isActive: true, tabs } as Space

describe('startup tab selection', () => {
  beforeEach(() => {
    useBrowserStore.setState(useBrowserStore.getInitialState())
  })

  it('selects the visible tab as soon as spaces arrive with restored tabs', () => {
    const work = { id: 'work', tabs: [{ id: 'work-tab', spaceId: 'work' }] } as Space
    useBrowserStore.getState().setSpaces([work, personal])
    expect(useBrowserStore.getState().activeTabId).toBe('youtube')
  })

  it('preserves a valid selection across refreshes and replaces a missing one', () => {
    const store = useBrowserStore.getState()
    store.setSpaces([personal])
    store.setActiveTabId('other')
    store.setSpaces([personal])
    expect(useBrowserStore.getState().activeTabId).toBe('other')
    store.setSpaces([{ ...personal, tabs: tabs.slice(0, 1) }])
    expect(useBrowserStore.getState().activeTabId).toBe('youtube')
    store.setSpaces([{ ...personal, tabs: [] }])
    expect(useBrowserStore.getState().activeTabId).toBeNull()
  })
})
