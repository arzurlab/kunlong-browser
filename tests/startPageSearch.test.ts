import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Settings, Space, Tab } from '../src/types/api'

const createTabMock = vi.fn()
const updateTabMock = vi.fn()
const reorderTabsMock = vi.fn()

vi.mock('electron', () => ({
  app: { getPreferredSystemLanguages: () => [] }
}))

vi.mock('@/lib/ipc', () => ({
  api: {
    tabs: {
      create: (...args: unknown[]) => createTabMock(...args),
      update: (...args: unknown[]) => updateTabMock(...args),
      reorder: (...args: unknown[]) => reorderTabsMock(...args)
    }
  }
}))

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

describe('SEARCH_ENGINES & parseSearchBang', async () => {
  const { SEARCH_ENGINES, DEFAULT_ENGINE, isSearchEngineId, parseSearchBang, getDisplayUrlInfo } =
    await import('../src/lib/searchEngines')

  it('exposes all 6 expected web search engines with valid metadata', () => {
    const expectedIds = [
      'duckduckgo',
      'google',
      'bing',
      'brave',
      'ecosia',
      'startpage'
    ]
    expect(Object.keys(SEARCH_ENGINES)).toEqual(expectedIds)
    expect(DEFAULT_ENGINE).toBe('duckduckgo')
    expect(isSearchEngineId('brave')).toBe(true)
    expect(isSearchEngineId('startpage')).toBe(true)
    for (const removed of ['perplexity', 'youtube', 'github', 'wikipedia', 'reddit', 'unknown-engine', null]) {
      expect(isSearchEngineId(removed)).toBe(false)
    }

    for (const id of expectedIds) {
      const eng = SEARCH_ENGINES[id as keyof typeof SEARCH_ENGINES]
      expect(eng.searchUrl).toContain('%s')
      expect(eng.homeUrl).toMatch(/^https:\/\//)
      expect(eng.bangs.length).toBeGreaterThan(0)
    }
  })

  it('parses leading, trailing, bare, and case-insensitive web engine bangs', () => {
    expect(parseSearchBang('!ddg privacy tools')).toEqual({
      engineId: 'duckduckgo',
      cleanQuery: 'privacy tools',
      bang: '!ddg'
    })
    expect(parseSearchBang('@Brave independent search')).toEqual({
      engineId: 'brave',
      cleanQuery: 'independent search',
      bang: '@brave'
    })
    expect(parseSearchBang('react hooks !G')).toEqual({
      engineId: 'google',
      cleanQuery: 'react hooks',
      bang: '!g'
    })
    expect(parseSearchBang('!SP')).toEqual({
      engineId: 'startpage',
      cleanQuery: '',
      bang: '!sp'
    })
    expect(parseSearchBang('plain search query')).toBeNull()
    expect(parseSearchBang('!unknown query')).toBeNull()
  })

  it('extracts search query display info for web search engines', () => {
    expect(getDisplayUrlInfo('https://search.brave.com/search?q=kunlong+browser')).toMatchObject({
      isSearch: true,
      searchQuery: 'kunlong browser',
      searchEngineName: 'Brave'
    })
    expect(getDisplayUrlInfo('https://www.startpage.com/sp/search?query=private+search')).toMatchObject({
      isSearch: true,
      searchQuery: 'private search',
      searchEngineName: 'Startpage'
    })
    expect(getDisplayUrlInfo('https://www.ecosia.org/search?q=trees')).toMatchObject({
      isSearch: true,
      searchQuery: 'trees',
      searchEngineName: 'Ecosia'
    })
  })
})

describe('evaluateQuickAnswer', async () => {
  const { evaluateQuickAnswer } = await import('../src/lib/searchEngines')

  it('evaluates safe math expressions, percentages, sqrt, and strips float noise', () => {
    expect(evaluateQuickAnswer('2 + 3 * 4')).toMatchObject({
      type: 'math',
      value: '14'
    })
    expect(evaluateQuickAnswer('(2 + 3) * 4')).toMatchObject({
      type: 'math',
      value: '20'
    })
    expect(evaluateQuickAnswer('0.1 + 0.2')).toMatchObject({
      type: 'math',
      value: '0.3'
    })
    expect(evaluateQuickAnswer('2^10')).toMatchObject({
      type: 'math',
      value: '1024'
    })
    expect(evaluateQuickAnswer('sqrt(144)')).toMatchObject({
      type: 'math',
      value: '12'
    })
    expect(evaluateQuickAnswer('15% of 240')).toMatchObject({
      type: 'math',
      value: '36'
    })
    expect(evaluateQuickAnswer('42')).toBeNull()
    expect(evaluateQuickAnswer('process.exit(1)')).toBeNull()
  })

  it('converts common units', () => {
    const km = evaluateQuickAnswer('100 km to mi')
    expect(km?.type).toBe('unit')
    expect(km?.value).toContain('62.14')

    const temp = evaluateQuickAnswer('72f in c')
    expect(temp?.type).toBe('unit')
    expect(temp?.value).toContain('22.22')

    const len = evaluateQuickAnswer('180 cm to ft')
    expect(len?.type).toBe('unit')
    expect(len?.value).toContain('5.91')

    const data = evaluateQuickAnswer('2 gb to mb')
    expect(data?.type).toBe('unit')
    expect(data?.value).toContain('2048')
  })

  it('parses hex and rgb colors into HEX, RGB, and HSL', () => {
    const hex3 = evaluateQuickAnswer('#f00')
    expect(hex3).toMatchObject({
      type: 'color',
      value: '#FF0000',
      colorHex: '#FF0000'
    })
    expect(hex3?.subtitle).toContain('rgb(255, 0, 0)')
    expect(hex3?.subtitle).toContain('hsl(0, 100%, 50%)')

    const rgb = evaluateQuickAnswer('rgb(99, 102, 241)')
    expect(rgb).toMatchObject({
      type: 'color',
      value: '#6366F1',
      colorHex: '#6366F1'
    })
  })
})

describe('navigateFromStartPage & openStartSearchInNewTab', async () => {
  const { useBrowserStore } = await import('../src/store/useBrowserStore')
  const { navigateFromStartPage, openStartSearchInNewTab } = await import('../src/lib/startPage')

  beforeEach(() => {
    createTabMock.mockReset()
    updateTabMock.mockReset()
    reorderTabsMock.mockReset()
    updateTabMock.mockResolvedValue({})
    reorderTabsMock.mockResolvedValue([])

    useBrowserStore.setState({
      spaces: [defaultSpace],
      activeSpaceId: 's1',
      tabsBySpace: {
        s1: [
          makeTab('t1', { url: 'kunlong://start', order: 0 }),
          makeTab('t2', { url: 'https://example.com', order: 1 })
        ]
      },
      activeTabId: 't1',
      settings: makeSettings({ defaultSearchEngine: 'duckduckgo', newTabsOnTop: false })
    })
  })

  it('opens the first tab from the Start page after the last tab closes', async () => {
    useBrowserStore.setState({ tabsBySpace: { s1: [] }, activeTabId: null })
    createTabMock.mockImplementation(async data => makeTab('first', data))

    await navigateFromStartPage(undefined, '   ')
    expect(createTabMock).not.toHaveBeenCalled()
    await navigateFromStartPage(undefined, 'fresh search', 'brave')

    expect(updateTabMock).not.toHaveBeenCalled()
    expect(createTabMock).toHaveBeenCalledTimes(1)
    expect(createTabMock).toHaveBeenCalledWith(expect.objectContaining({
      spaceId: 's1', url: 'https://search.brave.com/search?q=fresh%20search'
    }))
    expect(useBrowserStore.getState().activeTabId).toBe('first')
  })

  it('navigates using bang, bare bang, or engineOverride', async () => {
    await navigateFromStartPage('t1', '!g lofi hip hop')
    expect(updateTabMock).toHaveBeenLastCalledWith('t1', {
      url: 'https://www.google.com/search?q=lofi%20hip%20hop',
      title: 'lofi hip hop - Google'
    })

    await navigateFromStartPage('t1', '!br')
    expect(updateTabMock).toHaveBeenLastCalledWith('t1', {
      url: 'https://search.brave.com',
      title: 'Brave'
    })

    await navigateFromStartPage('t1', 'react compiler', 'startpage')
    expect(updateTabMock).toHaveBeenLastCalledWith('t1', {
      url: 'https://www.startpage.com/sp/search?query=react%20compiler',
      title: 'react compiler - Startpage'
    })
  })

  it('openStartSearchInNewTab creates an ungrouped tab at the bottom via placeNewTab', async () => {
    createTabMock.mockImplementation(async (data) => makeTab('new-search-tab', data))

    await openStartSearchInNewTab('electron security', 'brave', true)

    expect(createTabMock).toHaveBeenCalledWith({
      spaceId: 's1',
      url: 'https://search.brave.com/search?q=electron%20security',
      title: 'electron security - Brave',
      groupId: null,
      isPrivate: true
    })

    const tabs = useBrowserStore.getState().tabsBySpace.s1
    expect(tabs.map((t) => t.id)).toEqual(['t1', 't2', 'new-search-tab'])
    expect(useBrowserStore.getState().activeTabId).toBe('new-search-tab')
  })

  it('navigateFromStartPage opens localhost ports over http:// instead of https://', async () => {
    await navigateFromStartPage('t1', 'localhost:3000')
    expect(updateTabMock).toHaveBeenLastCalledWith('t1', {
      url: 'http://localhost:3000',
      title: 'localhost:3000'
    })
  })
})

describe('isUrl & normalizeUrl localhost / private address handling', async () => {
  const { isUrl, normalizeUrl } = await import('../src/lib/searchEngines')

  it.each([
    ['localhost', 'http://localhost'],
    ['localhost:3000', 'http://localhost:3000'],
    ['localhost:5173/app', 'http://localhost:5173/app'],
    ['localhost:3000?tab=home', 'http://localhost:3000?tab=home'],
    ['localhost:3000#section', 'http://localhost:3000#section'],
    ['LOCALHOST:8080', 'http://LOCALHOST:8080'],
    ['app.localhost:3000', 'http://app.localhost:3000'],
    ['127.0.0.1', 'http://127.0.0.1'],
    ['127.0.0.1:3000/api', 'http://127.0.0.1:3000/api'],
    ['0.0.0.0:8000', 'http://0.0.0.0:8000'],
    ['[::1]:3000', 'http://[::1]:3000'],
    ['[::1]:3000/health', 'http://[::1]:3000/health'],
    ['192.168.1.1:8080', 'http://192.168.1.1:8080'],
    ['10.0.0.5:3000', 'http://10.0.0.5:3000'],
    ['172.16.0.1:3000', 'http://172.16.0.1:3000'],
    ['169.254.1.2:9000', 'http://169.254.1.2:9000'],
    ['printer.local', 'http://printer.local'],
    ['dev.local:4000/docs', 'http://dev.local:4000/docs'],
    ['server.lan:8080', 'http://server.lan:8080'],
    ['https://localhost:3000', 'https://localhost:3000'],
    ['http://localhost:3000', 'http://localhost:3000'],
    ['http://example.com', 'http://example.com'],
    ['example.com', 'https://example.com'],
    ['example.com:8443/path', 'https://example.com:8443/path'],
    ['github.com/org/repo', 'https://github.com/org/repo']
  ])('treats %s as a URL and normalizes to %s', (input, expected) => {
    expect(isUrl(input)).toBe(true)
    expect(normalizeUrl(input)).toBe(expected)
  })

  it.each([
    '',
    '   ',
    'localhost 3000 error',
    'how to run localhost:3000',
    'react hooks',
    '172.32.0.1'
  ])('handles %j edge case properly', (input) => {
    if (input === '172.32.0.1') {
      // Public IP outside RFC1918 172.16.0.0/12 stays https://
      expect(isUrl(input)).toBe(true)
      expect(normalizeUrl(input)).toBe('https://172.32.0.1')
    } else {
      expect(isUrl(input)).toBe(false)
    }
  })
})
