import { app, session, type ProxyConfig } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'
import { BROWSER_THEMES, type BrowserTheme } from '../../shared/browserThemes'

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

export function startThemeCatalog(getProxy: () => ProxyConfig, apply: (themes: BrowserTheme[]) => void): void {
  if (!app.isPackaged) return
  const refresh = createCatalogRefresh(URL, getProxy, apply)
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
