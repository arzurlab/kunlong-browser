import { useBrowserStore } from '@/store/useBrowserStore'
import { api } from '@/lib/ipc'
import {
  isUrl,
  normalizeUrl,
  buildSearchUrl,
  parseSearchBang,
  isSearchEngineId,
  DEFAULT_ENGINE,
  SEARCH_ENGINES,
  type SearchEngineId
} from '@/lib/searchEngines'
import { resolveIsDark } from '@/lib/theme'
import { placeNewTab } from '@/lib/tabPlacement'
import { isPrivateWindow } from '@/lib/privateWindow'

/**
 * Kunlong start page: an internal page rendered by the browser UI itself (never loaded in a
 * webview, so no web content can reach it). Tabs on this URL show <StartPage /> instead.
 */
export const START_PAGE_URL = 'kunlong://start'
export const START_PAGE_TITLE = 'Start'

/** Start page of private tabs (no history, no shortcuts: nothing from your normal browsing) */
export const PRIVATE_START_URL = 'kunlong://private'
export const PRIVATE_START_TITLE = 'Private Tab'

/** Any internal Kunlong page (normal or private start page, including legacy orbit:// URLs) */
export function isStartPageUrl(url: string | null | undefined): boolean {
  return (
    url === START_PAGE_URL ||
    url === PRIVATE_START_URL ||
    url === 'orbit://start' ||
    url === 'orbit://private'
  )
}

export function isPrivateStartUrl(url: string | null | undefined): boolean {
  return url === PRIVATE_START_URL || url === 'orbit://private'
}

function resolveStartSearchTarget(
  raw: string,
  engineOverride?: SearchEngineId
): { url: string; title: string } | null {
  const settings = useBrowserStore.getState().settings
  const isDark = resolveIsDark(settings?.theme)

  const bang = parseSearchBang(raw)
  if (bang) {
    const bangEngine = SEARCH_ENGINES[bang.engineId]
    if (!bang.cleanQuery) {
      return {
        url: bangEngine.homeUrl,
        title: bangEngine.name
      }
    }
    return {
      url: buildSearchUrl(bang.cleanQuery, bang.engineId, isDark),
      title: `${bang.cleanQuery} - ${bangEngine.name}`
    }
  }

  const input = raw.trim()
  if (!input) return null

  if (isUrl(input)) {
    return {
      url: normalizeUrl(input),
      title: input
    }
  }

  const engine: SearchEngineId = isSearchEngineId(engineOverride)
    ? engineOverride
    : isSearchEngineId(settings?.defaultSearchEngine)
      ? (settings?.defaultSearchEngine as SearchEngineId)
      : DEFAULT_ENGINE

  return {
    url: buildSearchUrl(input, engine, isDark),
    title: `${input} - ${SEARCH_ENGINES[engine]?.name || 'Search'}`
  }
}

/**
 * Navigate a start-page tab: supports `!bang` shortcuts, direct URLs, and optional engine override.
 * Changing the tab URL swaps the internal page for a real webview.
 */
export async function navigateFromStartPage(
  tabId: string | undefined,
  raw: string,
  engineOverride?: SearchEngineId
): Promise<void> {
  if (!tabId) return openStartSearchInNewTab(raw, engineOverride)
  const target = resolveStartSearchTarget(raw, engineOverride)
  if (!target) return
  useBrowserStore.getState().updateTabInStore(tabId, target)
  try {
    await api.tabs.update(tabId, target)
  } catch (err) {
    console.error('[StartPage] Navigation failed:', err)
  }
}

/**
 * Open a Start Page search or URL in a brand-new tab in the active space, placed via placeNewTab.
 */
export async function openStartSearchInNewTab(
  raw: string,
  engineOverride?: SearchEngineId,
  isPrivate?: boolean
): Promise<void> {
  const target = resolveStartSearchTarget(raw, engineOverride)
  if (!target) return
  const store = useBrowserStore.getState()
  const spaceId = store.activeSpaceId || store.spaces[0]?.id
  if (!spaceId) return
  try {
    const tab = await api.tabs.create({
      spaceId,
      url: target.url,
      title: target.title,
      groupId: null,
      isPrivate: !!isPrivate
    })
    placeNewTab(spaceId, tab, true)
  } catch (err) {
    console.error('[StartPage] Open search in new tab failed:', err)
  }
}

/** The start page is the default; users can switch New Tab to the command bar in Settings */
export function startPageEnabled(): boolean {
  return useBrowserStore.getState().settings?.newTabPage !== 'command-bar'
}

/** Always open a new tab on the default Kunlong start page (normal or private) */
export async function openStartPageTab(): Promise<void> {
  const store = useBrowserStore.getState()
  const spaceId = store.activeSpaceId || store.spaces[0]?.id
  if (!spaceId) return
  try {
    const tab = isPrivateWindow
      ? await api.tabs.create({ spaceId, url: PRIVATE_START_URL, title: PRIVATE_START_TITLE, isPrivate: true, groupId: null })
      : await api.tabs.create({ spaceId, url: START_PAGE_URL, title: START_PAGE_TITLE, groupId: null })
    placeNewTab(spaceId, tab)
  } catch (err) {
    console.error('[StartPage] Could not open start page:', err)
    store.setCommandBarOpen(true, '', 'new-tab')
  }
}

/** New Tab (Ctrl+T, + buttons): the start page, or the command bar if the user chose it */
export async function openNewTab(): Promise<void> {
  if (!startPageEnabled()) {
    useBrowserStore.getState().setCommandBarOpen(true, '', 'new-tab')
    return
  }
  await openStartPageTab()
}
