import { describe, expect, it, vi } from 'vitest'
import { buildGroupBackup, restoreGroups, sanitizeBookmarks, sanitizeGroups, sanitizeNotes } from '../electron/storage/backupContent'
import { SHORTCUT_ACTIONS } from '../shared/shortcuts'
import type { Tab, TabGroup } from '../src/types/api'

vi.mock('electron', () => ({ app: { getPreferredSystemLanguages: () => [] } }))
vi.mock('@/store/useBrowserStore', () => ({ useBrowserStore: Object.assign(() => null, { getState: () => ({ settings: {} }) }) }))

const group = (id: string, spaceId: string, parentId: string | null = null): TabGroup => ({
  id,
  spaceId,
  parentId,
  name: id.toUpperCase(),
  color: null,
  collapsed: false,
  order: 0,
  openLinksInGroup: false,
  createdAt: ''
})

describe('backup: tab groups', () => {
  const spaces = new Map([['s1', 'Personal']])

  it('round-trips nested groups into a space with another id', () => {
    const { groups, keyById } = buildGroupBackup([group('child', 's1', 'top'), group('top', 's1'), group('other', 'gone')], spaces)
    expect(groups).toHaveLength(2)
    const r = restoreGroups(sanitizeGroups(JSON.parse(JSON.stringify(groups))), new Map([['personal', 'new-space']]), [])
    const child = r.groups.find((g) => g.name === 'CHILD')!
    const top = r.groups.find((g) => g.name === 'TOP')!
    expect(child.parentId).toBe(top.id)
    expect(top.spaceId).toBe('new-space')
    expect(r.idFor(keyById.get('child'), 'new-space')).toBe(child.id)
    expect(r.idFor(keyById.get('child'), 'elsewhere')).toBeNull()
    expect(r.idFor(undefined, 'new-space')).toBeNull()
  })

  it('survives hostile files: loops, endless nesting, unknown spaces, wrong types', () => {
    const loop = [
      { key: 'a', parentKey: 'b', spaceName: 'Personal', name: 'A' },
      { key: 'b', parentKey: 'a', spaceName: 'Personal', name: 'B' }
    ]
    expect(restoreGroups(sanitizeGroups(loop), new Map([['personal', 'x']]), []).groups).toEqual([])
    const deep = Array.from({ length: 30 }, (_, i) => ({ key: `k${i}`, parentKey: i ? `k${i - 1}` : undefined, spaceName: 'Personal', name: 'n' }))
    const r = restoreGroups(sanitizeGroups(deep), new Map([['personal', 'x']]), [])
    const depth = (g: TabGroup): number => (g.parentId ? 1 + depth(r.groups.find((p) => p.id === g.parentId)!) : 1)
    expect(Math.max(...r.groups.map(depth))).toBeLessThanOrEqual(8)
    expect(sanitizeGroups('x')).toEqual([])
    expect(sanitizeGroups([null, 3, {}, { key: 'a' }])).toEqual([])
  })

  it('keeps existing groups and drops imported ones without tabs', () => {
    const { groups } = buildGroupBackup([group('top', 's1'), group('child', 's1', 'top'), group('empty', 's1')], spaces)
    const r = restoreGroups(groups, new Map([['personal', 's1']]), [group('mine', 's1')])
    const child = r.groups.find((g) => g.name === 'CHILD')!
    const kept = r.withTabs([{ groupId: child.id } as Tab]).map((g) => g.name)
    expect(kept.sort()).toEqual(['CHILD', 'MINE', 'TOP'])
  })
})

describe('backup: bookmarks and notes', () => {
  it('accepts web addresses only', () => {
    const list = sanitizeBookmarks([
      { id: '1', url: 'https://a.com', title: 'A', folder: 'F', order: 2, favicon: 'file:///x' },
      { url: 'javascript:alert(1)' },
      { url: 'file:///etc/passwd' },
      null
    ])
    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({ url: 'https://a.com', folder: 'F', order: 2, favicon: null })
  })

  it('needs a space and text for notes', () => {
    expect(sanitizeNotes([{ spaceName: 'A', content: 'x' }, { spaceName: 'A' }, { content: 'x' }, 5])).toHaveLength(1)
    expect(sanitizeNotes(undefined)).toEqual([])
  })
})

describe('spellcheck languages', async () => {
  const { pickLanguages } = await import('../electron/essentials/spellcheck')
  const available = ['en-US', 'en-GB', 'fr', 'de', 'pt-BR']
  it.each([
    [[], ['fr-FR'], ['fr']],
    [[], ['km-KH'], ['en-US']],
    [['de'], ['fr-FR'], ['de']],
    [['xx'], ['en-GB'], ['en-GB']],
    [[], ['pt-PT'], ['pt-BR']]
  ])('chosen %j, system %j -> %j', (chosen, system, out) => expect(pickLanguages(chosen, system, available)).toEqual(out))
})

describe('interface language', async () => {
  const { resolveLanguage, translate } = await import('../src/lib/i18n')
  const { LANGUAGES, TRANSLATIONS } = await import('../src/lib/locales')
  const { TRANSLATE_LANGUAGES } = await import('../src/lib/translatePage')

  it('is English unless chosen', () => {
    expect(resolveLanguage(undefined, 'de-DE')).toBe('en')
    expect(resolveLanguage('system', 'de-AT')).toBe('de')
    expect(resolveLanguage('system', 'km-KH')).toBe('km')
    expect(resolveLanguage('system', 'ja')).toBe('ja')
    expect(resolveLanguage('system', 'th-TH')).toBe('en')
  })

  it('includes Khmer and excludes Thai', () => {
    expect(LANGUAGES.some((l) => l.id === 'km')).toBe(true)
    expect(LANGUAGES.some((l) => (l.id as string) === 'th')).toBe(false)
    expect(TRANSLATE_LANGUAGES.some((l) => l.id === 'km')).toBe(true)
    expect(TRANSLATE_LANGUAGES.some((l) => l.id === 'th')).toBe(false)
  })

  it('falls back to English and has no empty texts', () => {
    expect(translate('Settings', 'fr')).toBe('Paramètres')
    expect(translate('Settings', 'km')).toBe('ការកំណត់')
    expect(translate('Not translated', 'fr')).toBe('Not translated')
    expect(translate('Not translated', 'km')).toBe('Not translated')
    for (const [key, row] of Object.entries(TRANSLATIONS)) {
      expect(row.length, key).toBe(LANGUAGES.length - 1)
      for (const text of row) expect(text.trim(), key).not.toBe('')
    }
  })

  it('translates every shortcut label', () => {
    for (const a of SHORTCUT_ACTIONS) expect(TRANSLATIONS[a.label], a.label).toBeDefined()
  })
})

describe('dropped links', async () => {
  vi.doMock('@/lib/ipc', () => ({ api: {} }))
  vi.doMock('@/lib/tabPlacement', () => ({ placeNewTab: () => {} }))
  vi.doMock('sonner', () => ({ toast: {} }))
  const { linkFromData } = await import('../src/lib/linkDrop')

  it('takes the first web address', () => {
    expect(linkFromData('# comment\r\nhttps://youtube.com/watch?v=1\r\nhttps://b.com', 'x')).toBe('https://youtube.com/watch?v=1')
    expect(linkFromData('', ' https://a.com/ ')).toBe('https://a.com/')
  })

  it('refuses everything else', () => {
    for (const bad of ['file:///C:/x', 'javascript:alert(1)', 'data:text/html,x', 'some words', 'https://a b', '']) expect(linkFromData(bad, '')).toBeNull()
  })
})

describe('load errors', async () => {
  const { describeLoadError } = await import('../src/lib/netErrors')

  it.each([
    [-105, 'This site can’t be found'],
    [-106, 'You are offline'],
    [-102, 'The site refused to connect'],
    [-118, 'The site took too long'],
    [-201, 'Your connection is not private'],
    [-999, 'Unable to reach webpage']
  ])('%i -> %s', (code, title) => expect(describeLoadError(code, 'ERR_X', 'https://a.com/x').title).toBe(title))

  it('survives odd addresses', () => expect(describeLoadError(-105, '', 'not a url').text).toContain('The site'))
})

describe('chrome user-agent and client hints', async () => {
  const {
    DEFAULT_WEB_PARTITION,
    buildChromeIdentity,
    computeChromiumBrands,
    recordAcceptChResponse,
    clearAcceptChCache,
    applyClientHintHeaders
  } = await import('../src/chrome-identity')

  it('uses persist:main as the shared web session partition', () => {
    expect(DEFAULT_WEB_PARTITION).toBe('persist:main')
  })

  it('builds reduced Chrome UA and matching Chromium GREASE Sec-CH-UA brands per platform without Electron tokens', () => {
    const win = buildChromeIdentity('win32', '156.0.8078.100')
    expect(win.userAgent).toBe('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36')
    expect(win.userAgent).not.toMatch(/Electron|Kunlong/i)
    expect(win.secChUa).toBe('"Not:A-Brand";v="8", "Chromium";v="156", "Google Chrome";v="156"')
    expect(win.secChUaFullVersionList).toBe(
      '"Not:A-Brand";v="8.0.0.0", "Chromium";v="156.0.8078.100", "Google Chrome";v="156.0.8078.100"'
    )
    expect(win.brands.some((b) => /Electron|Kunlong/i.test(b.brand))).toBe(false)
    expect(win.secChUaPlatform).toBe('"Windows"')
    expect(win.secChUaMobile).toBe('?0')

    const expectedBrands = computeChromiumBrands('156', '156.0.8078.100')
    expect(win.brands).toEqual(expectedBrands.brands)
    expect(win.fullVersionList).toEqual(expectedBrands.fullVersionList)

    const mac = buildChromeIdentity('darwin', '156.0.8078.100')
    expect(mac.userAgent).toContain('Macintosh; Intel Mac OS X 10_15_7')
    expect(mac.secChUaPlatform).toBe('"macOS"')

    const linux = buildChromeIdentity('linux', undefined, 'Mozilla/5.0 Chrome/142.0.1.2 Electron/40.0.0 Safari/537.36')
    expect(linux.chromeMajor).toBe('142')
    expect(linux.secChUaPlatform).toBe('"Linux"')
  })

  it('injects Sec-CH-UA headers on HTTPS and localhost, honors Accept-CH high-entropy hints, and skips plain HTTP', () => {
    clearAcceptChCache()
    const id = buildChromeIdentity('win32', '156.0.8078.100', '', { arch: 'x64', systemVersion: '10.0.26100' })

    const httpsHeaders: Record<string, string> = { 'Sec-CH-UA': '"Chromium";v="156"' }
    applyClientHintHeaders(httpsHeaders, new URL('https://accounts.google.com/v3/signin'), id)
    expect(httpsHeaders['Sec-CH-UA']).toBeUndefined()
    expect(httpsHeaders['sec-ch-ua']).toBe(id.secChUa)
    expect(httpsHeaders['sec-ch-ua-mobile']).toBe('?0')
    expect(httpsHeaders['sec-ch-ua-platform']).toBe('"Windows"')
    expect(httpsHeaders['sec-ch-ua-full-version-list']).toBeUndefined()

    // Simulate Google's Accept-CH response header on /v3/signin/identifier
    recordAcceptChResponse('https://accounts.google.com/v3/signin/identifier', {
      'accept-ch': [
        'Sec-CH-UA-Arch, Sec-CH-UA-Bitness, Sec-CH-UA-Full-Version, Sec-CH-UA-Full-Version-List, Sec-CH-UA-Model, Sec-CH-UA-WoW64, Sec-CH-UA-Form-Factors, Sec-CH-UA-Platform, Sec-CH-UA-Platform-Version'
      ]
    })

    const browserInfoHeaders: Record<string, string> = {}
    applyClientHintHeaders(
      browserInfoHeaders,
      new URL('https://accounts.google.com/v3/signin/_/AccountsSignInUi/browserinfo'),
      id
    )
    expect(browserInfoHeaders['sec-ch-ua']).toBe(id.secChUa)
    expect(browserInfoHeaders['sec-ch-ua-full-version-list']).toBe(id.secChUaFullVersionList)
    expect(browserInfoHeaders['sec-ch-ua-full-version']).toBe('"156.0.8078.100"')
    expect(browserInfoHeaders['sec-ch-ua-arch']).toBe('"x86"')
    expect(browserInfoHeaders['sec-ch-ua-bitness']).toBe('"64"')
    expect(browserInfoHeaders['sec-ch-ua-platform-version']).toBe('"19.0.0"')
    expect(browserInfoHeaders['sec-ch-ua-wow64']).toBe('?0')
    expect(browserInfoHeaders['sec-ch-ua-model']).toBe('""')
    expect(browserInfoHeaders['sec-ch-ua-form-factors']).toBe('"Desktop"')

    clearAcceptChCache()

    const withFull: Record<string, string> = { 'sec-ch-ua-full-version-list': '"Chromium";v="156.0.8078.100"' }
    applyClientHintHeaders(withFull, new URL('https://accounts.google.com/'), id)
    expect(withFull['sec-ch-ua-full-version-list']).toBe(id.secChUaFullVersionList)

    const httpHeaders: Record<string, string> = {}
    applyClientHintHeaders(httpHeaders, new URL('http://example.com/'), id)
    expect(httpHeaders['sec-ch-ua']).toBeUndefined()
  })
})

describe('privacy shield injection', async () => {
  const { getShieldInjectionScript } = await import('../electron/privacy/preloadShield')

  it('uses prototype getters, Proxy wrappers, OS-matched WebGL, and respects GPC toggle', () => {
    const macScript = getShieldInjectionScript(false, true, false, false, false, 'darwin')
    expect(macScript).toContain('Apple M1')
    expect(macScript).not.toContain('Direct3D11')
    expect(macScript).not.toContain('globalPrivacyControl')
    expect(macScript).not.toContain('__tct_shield_hardened')
    expect(macScript).toContain('new Proxy(')

    const winScript = getShieldInjectionScript(false, true, false, false, true, 'win32')
    expect(winScript).toContain('Direct3D11')
    expect(winScript).toContain('globalPrivacyControl')
    expect(winScript).not.toContain('Object.defineProperty(navigator,')

    expect(getShieldInjectionScript(false, false, false, false, false, 'win32')).toContain('Inactive')
  })
})
