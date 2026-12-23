import fs from 'fs'
import os from 'os'
import path from 'path'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Settings, Space, Tab } from '../src/types/api'

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kunlong-tab-placement-'))
const tmpStateFile = path.join(tmpDir, 'browser-state.json')

const createTabMock = vi.fn()
const reorderTabsMock = vi.fn()

vi.mock('electron', () => ({
  app: {
    getPath: () => tmpDir,
    getPreferredSystemLanguages: () => []
  },
  safeStorage: {
    isEncryptionAvailable: () => false,
    encryptString: (v: string) => Buffer.from(v),
    decryptString: (b: Buffer) => b.toString('utf-8')
  }
}))

vi.mock('../electron/storage/paths', () => ({
  getAppPaths: () => ({
    userDataPath: tmpDir,
    stateFilePath: tmpStateFile
  })
}))

vi.mock('@/lib/ipc', () => ({
  api: {
    tabs: {
      create: (...args: unknown[]) => createTabMock(...args),
      reorder: (...args: unknown[]) => reorderTabsMock(...args)
    }
  }
}))

vi.mock('sonner', () => ({
  toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() }
}))

if (typeof globalThis.localStorage === 'undefined') {
  const mem = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, String(v))
      },
      removeItem: (k: string) => {
        mem.delete(k)
      },
      clear: () => mem.clear()
    },
    configurable: true
  })
}

const makeTab = (id: string, overrides: Partial<Tab> = {}): Tab => ({
  id,
  spaceId: 's1',
  url: `https://example.com/${id}`,
  title: id,
  favicon: null,
  isPinned: false,
  groupId: null,
  order: 0,
  lastVisited: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides
})

const makeSettings = (overrides: Partial<Settings> = {}): Settings => ({
  id: 'local-settings',
  userId: 'local-user',
  defaultSearchEngine: 'duckduckgo',
  theme: 'dark',
  sidebarCollapsed: false,
  accentColor: '#6366f1',
  newTabsOnTop: false,
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides
})

const defaultSpace: Space = {
  id: 's1',
  userId: 'local-user',
  name: 'Personal',
  color: '#6366f1',
  icon: 'Layers',
  order: 0,
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z'
}

afterAll(() => {
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  } catch {}
})

describe('tab placement, store, and link opening', async () => {
  const { useBrowserStore } = await import('../src/store/useBrowserStore')
  const { placeNewTab } = await import('../src/lib/tabPlacement')
  const { openNewTab } = await import('../src/lib/startPage')
  const { openDroppedLink } = await import('../src/lib/linkDrop')
  const { openFavorite } = await import('../src/lib/favorites')

  beforeEach(() => {
    createTabMock.mockReset()
    reorderTabsMock.mockReset()
    reorderTabsMock.mockResolvedValue([])

    useBrowserStore.setState({
      spaces: [defaultSpace],
      activeSpaceId: 's1',
      tabsBySpace: {
        s1: [
          makeTab('pin-1', { isPinned: true, order: 0 }),
          makeTab('grp-1', { groupId: 'g1', order: 1 }),
          makeTab('mid-2', { order: 2 }),
          makeTab('end-3', { order: 3 })
        ]
      },
      groupsBySpace: {
        s1: [
          {
            id: 'g1',
            spaceId: 's1',
            parentId: null,
            name: 'Work',
            color: null,
            collapsed: false,
            order: 0,
            openLinksInGroup: true,
            createdAt: ''
          }
        ]
      },
      activeTabId: 'grp-1',
      settings: makeSettings({ newTabsOnTop: false })
    })
  })

  it('placeNewTab places new tabs at the bottom even when activeTabId is in the middle or grouped', () => {
    const fresh = makeTab('new-bottom')
    placeNewTab('s1', fresh, true)

    const tabs = useBrowserStore.getState().tabsBySpace.s1
    expect(tabs.map((t) => t.id)).toEqual(['pin-1', 'grp-1', 'mid-2', 'end-3', 'new-bottom'])
    expect(tabs.map((t) => t.order)).toEqual([0, 1, 2, 3, 4])
    expect(useBrowserStore.getState().activeTabId).toBe('new-bottom')
    expect(reorderTabsMock).toHaveBeenCalledWith('s1', ['pin-1', 'grp-1', 'mid-2', 'end-3', 'new-bottom'])
  })

  it('placeNewTab preserves activeTabId when makeActive is false and respects newTabsOnTop when enabled', () => {
    placeNewTab('s1', makeTab('bg-bottom'), false)
    expect(useBrowserStore.getState().tabsBySpace.s1.map((t) => t.id)).toEqual([
      'pin-1',
      'grp-1',
      'mid-2',
      'end-3',
      'bg-bottom'
    ])
    expect(useBrowserStore.getState().activeTabId).toBe('grp-1')

    useBrowserStore.setState({ settings: makeSettings({ newTabsOnTop: true }) })
    placeNewTab('s1', makeTab('top-after-pin'), true)
    expect(useBrowserStore.getState().tabsBySpace.s1.map((t) => t.id)).toEqual([
      'pin-1',
      'top-after-pin',
      'grp-1',
      'mid-2',
      'end-3',
      'bg-bottom'
    ])
  })

  it('addTabToStore without referenceTabId appends at the bottom instead of next to activeTabId', () => {
    useBrowserStore.getState().addTabToStore('s1', makeTab('store-bottom'))
    expect(useBrowserStore.getState().tabsBySpace.s1.map((t) => t.id)).toEqual([
      'pin-1',
      'grp-1',
      'mid-2',
      'end-3',
      'store-bottom'
    ])
    expect(useBrowserStore.getState().activeTabId).toBe('store-bottom')
    expect(reorderTabsMock).toHaveBeenCalledWith('s1', ['pin-1', 'grp-1', 'mid-2', 'end-3', 'store-bottom'])

    // Explicit referenceTabId still inserts after that reference tab (e.g. "New tab in group")
    useBrowserStore.getState().addTabToStore('s1', makeTab('in-group', { groupId: 'g1' }), 'grp-1', false)
    expect(useBrowserStore.getState().tabsBySpace.s1.map((t) => t.id)).toEqual([
      'pin-1',
      'grp-1',
      'in-group',
      'mid-2',
      'end-3',
      'store-bottom'
    ])
  })

  it('insertTabNextTo keeps explicit per-tab "New Tab to Right/Below" placement intact', () => {
    useBrowserStore.getState().insertTabNextTo('s1', makeTab('next-to-mid'), 'mid-2', true)
    expect(useBrowserStore.getState().tabsBySpace.s1.map((t) => t.id)).toEqual([
      'pin-1',
      'grp-1',
      'mid-2',
      'next-to-mid',
      'end-3'
    ])
  })

  it('openNewTab creates an ungrouped start tab at the bottom of the tab list', async () => {
    createTabMock.mockImplementation(async (data) => makeTab('created-start', data))
    await openNewTab()

    expect(createTabMock).toHaveBeenCalledWith(
      expect.objectContaining({
        spaceId: 's1',
        groupId: null
      })
    )
    const tabs = useBrowserStore.getState().tabsBySpace.s1
    expect(tabs[tabs.length - 1].id).toBe('created-start')
    expect(tabs[tabs.length - 1].groupId).toBeNull()
    expect(useBrowserStore.getState().activeTabId).toBe('created-start')
  })

  it('openDroppedLink places dropped links ungrouped at the bottom of the tab list', async () => {
    createTabMock.mockImplementation(async (data) => makeTab('dropped-tab', data))
    await openDroppedLink('https://dropped.example.com/article')

    expect(createTabMock).toHaveBeenCalledWith({
      spaceId: 's1',
      url: 'https://dropped.example.com/article',
      title: 'Loading...',
      isPrivate: false,
      groupId: null
    })
    const tabs = useBrowserStore.getState().tabsBySpace.s1
    expect(tabs.map((t) => t.id)).toEqual(['pin-1', 'grp-1', 'mid-2', 'end-3', 'dropped-tab'])
    expect(tabs[tabs.length - 1].groupId).toBeNull()
    expect(useBrowserStore.getState().activeTabId).toBe('dropped-tab')
  })

  it('openFavorite in new-tab mode places the tab ungrouped at the bottom in the background', async () => {
    createTabMock.mockImplementation(async (data) => makeTab('fav-tab', data))
    await openFavorite('https://fav.example.com', 'Fav', 'new')

    const tabs = useBrowserStore.getState().tabsBySpace.s1
    expect(tabs.map((t) => t.id)).toEqual(['pin-1', 'grp-1', 'mid-2', 'end-3', 'fav-tab'])
    expect(tabs[tabs.length - 1].groupId).toBeNull()
    expect(useBrowserStore.getState().activeTabId).toBe('grp-1')
  })
})

describe('localStorageService tab order persistence', async () => {
  const { localStorageService } = await import('../electron/storage/localStorage')

  beforeEach(() => {
    localStorageService.setFullState({
      user: { id: 'local-user', createdAt: '2026-01-01T00:00:00.000Z' },
      settings: makeSettings({ newTabsOnTop: false }),
      spaces: [defaultSpace],
      // Sparse orders (0, 5, 9) simulating previously closed tabs in between
      tabs: [
        makeTab('t0', { isPinned: true, order: 0 }),
        makeTab('t5', { order: 5 }),
        makeTab('t9', { order: 9 })
      ],
      groups: []
    })
  })

  afterAll(() => {
    localStorageService.flushSave()
  })

  it('keeps a GitHub response live but never restores it after an update', () => {
    const callback = 'https://github.com/login/oauth/callback?code=once&state=nonce'
    const login = 'https://github.com/login'
    localStorageService.updateTab('t0', { url: callback })
    localStorageService.flushSave()
    expect(localStorageService.listTabs('s1').find(t => t.id === 't0')?.url).toBe(callback)
    const saved = JSON.parse(fs.readFileSync(tmpStateFile, 'utf8'))
    const pinned = saved.tabs.find((t: Tab) => t.id === 't0')
    expect(pinned.url).toBe(login)

    // Simulate an old version that stored the original callback.
    pinned.url = callback
    fs.writeFileSync(tmpStateFile, JSON.stringify(saved))
    localStorageService.init()
    expect(localStorageService.listTabs('s1').find(t => t.id === 't0')).toMatchObject({ url: login, isPinned: true })
  })

  it('appends new tabs strictly at the bottom even after closing tabs left sparse order numbers', () => {
    const created = localStorageService.createTab({
      spaceId: 's1',
      url: 'https://bottom.example.com',
      title: 'Bottom'
    })
    const listed = localStorageService.listTabs('s1')
    expect(listed.map((t) => t.id)).toEqual(['t0', 't5', 't9', created.id])
    expect(listed.map((t) => t.order)).toEqual([0, 1, 2, 3])
  })

  it('keeps unlisted concurrently created tabs at the bottom during reorderTabs', () => {
    const concurrent = localStorageService.createTab({
      spaceId: 's1',
      url: 'https://concurrent.example.com',
      title: 'Concurrent'
    })
    const reordered = localStorageService.reorderTabs('s1', ['t0', 't9', 't5'])
    expect(reordered.map((t) => t.id)).toEqual(['t0', 't9', 't5', concurrent.id])
    expect(reordered.map((t) => t.order)).toEqual([0, 1, 2, 3])
  })
})
