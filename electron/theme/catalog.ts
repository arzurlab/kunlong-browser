import { app, session, type ProxyConfig } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'
import { BROWSER_THEMES, SEASONAL_THEMES, type BrowserTheme } from '../../shared/browserThemes'

const URL = 'https://raw.githubusercontent.com/arzurlab/kunlong-browser/main/shared/themes.json'
const MAX_BYTES = 128 * 1024
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/)
const surface = z.strictObject({ background: color, chrome: color, foreground: color })
const catalog = z.array(z.strictObject({
  id: z.string().regex(/^ide-[a-z0-9-]{1,48}$/),
  name: z.string().trim().min(1).max(64),
  lightPrimary: color,
  darkPrimary: color,
  light: surface,
  dark: surface
})).max(128)

export function parseCatalog(raw: string): BrowserTheme[] {
  if (Buffer.byteLength(raw) > MAX_BYTES) throw new Error('Theme catalog too large')
  const themes = catalog.parse(JSON.parse(raw))
  if (new Set(themes.map(t => t.id)).size !== themes.length) throw new Error('Duplicate theme ID')
  return themes.map(theme => ({ ...theme, hex: theme.darkPrimary }))
}

export function availableAccent(accent: string, themes: BrowserTheme[]): string {
  return accent.startsWith('ide-') && !themes.some(t => t.id === accent) ? 'kunlong-blue' : accent
}

// Annual local dates in MMDD order. The end is the first hidden day.
const seasons = new Map<string, [number, number]>([
  ['ide-chinese-new-year', [115, 210]],
  ['ide-khmer-new-year', [401, 419]]
])

export function scheduledThemes(themes: BrowserTheme[], now = new Date()): BrowserTheme[] {
  const day = (now.getMonth() + 1) * 100 + now.getDate()
  return themes.filter(({ id }) => {
    const range = seasons.get(id)
    return !range || (day >= range[0] && day < range[1])
  })
}

function mergeSeasonalThemes(themes: BrowserTheme[]): BrowserTheme[] {
  const ids = new Set(themes.map((t) => t.id))
  return [...SEASONAL_THEMES.filter((t) => !ids.has(t.id)), ...themes]
}

export function startThemeCatalog(getProxy: () => ProxyConfig, apply: (themes: BrowserTheme[]) => void): void {
  let catalog = BROWSER_THEMES
  let visible: BrowserTheme[] | undefined
  function publish(themes: BrowserTheme[]) {
    catalog = mergeSeasonalThemes(themes)
    const next = scheduledThemes(catalog)
    if (visible?.length === next.length && visible.every((theme, i) => theme === next[i])) return
    visible = next
    apply(next)
  }

  // Recheck even when offline or the downloaded catalog hasn't changed.
  function scheduleMidnight() {
    const now = new Date()
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    setTimeout(() => {
      publish(catalog)
      scheduleMidnight()
    }, midnight.getTime() - now.getTime()).unref()
  }
  scheduleMidnight()
  if (!app.isPackaged) return publish(BROWSER_THEMES)
  const refresh = createCatalogRefresh(URL, getProxy, publish)
  void refresh()
  setInterval(refresh, 60 * 60_000).unref()
}

export function createCatalogRefresh(
  url: string,
  getProxy: () => ProxyConfig,
  apply: (themes: BrowserTheme[]) => void
): () => Promise<void> {
  const file = path.join(app.getPath('userData'), 'themes-v1.json')
  let current = BROWSER_THEMES
  try {
    if (fs.existsSync(file)) current = parseCatalog(fs.readFileSync(file, 'utf8'))
  } catch {
    // A damaged cache should never block startup.
  }
  apply(current)

  return async function refresh(): Promise<void> {
    try {
      const client = session.fromPartition('kunlong-theme-catalog')
      await client.setProxy(getProxy())
      const response = await client.fetch(url, {
        cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(15000)
      })
      if (!response.ok || !response.body) return
      const reader = response.body.getReader()
      const chunks: Uint8Array[] = []
      let size = 0
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        size += value.length
        if (size > MAX_BYTES) return await reader.cancel()
        chunks.push(value)
      }
      const raw = Buffer.concat(chunks).toString('utf8')
      const next = parseCatalog(raw)
      if (JSON.stringify(next) === JSON.stringify(current)) return
      fs.writeFileSync(file + '.tmp', raw)
      fs.renameSync(file + '.tmp', file)
      current = next
      apply(next)
    } catch {
      // Keep the last valid catalog offline or if publication is incomplete.
    }
  }
}
