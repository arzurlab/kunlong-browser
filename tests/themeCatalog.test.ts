import { afterEach, describe, expect, it, vi } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import bundled from '../shared/themes.json'
import { BROWSER_THEMES } from '@shared/browserThemes'
import { buildQuickFindThemeItems } from '@/lib/quickFind'
import { installThemeCatalog, ACCENT_PRESETS } from '@/lib/theme'
import { availableAccent, parseCatalog, startThemeCatalog } from '../electron/theme/catalog'

const client = vi.hoisted(() => ({ fetch: vi.fn(), setProxy: vi.fn(), getPath: vi.fn() }))
vi.mock('electron', () => ({
  app: { isPackaged: true, getPath: client.getPath },
  session: { fromPartition: () => client }
}))

const newTheme = { ...bundled[0], id: 'ide-test', name: 'Test' }
const raw = JSON.stringify([newTheme])

describe('theme catalog', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('accepts the bundled list and rejects duplicate IDs, unsafe selectors, bad colors and scripts', () => {
    expect(parseCatalog(JSON.stringify(bundled))).toEqual(BROWSER_THEMES)
    expect(() => parseCatalog(JSON.stringify([newTheme, newTheme]))).toThrow()
    for (const change of [{ id: 'ide-"]{}' }, { lightPrimary: 'url(bad)' }, { script: 'alert()' }]) {
      expect(() => parseCatalog(JSON.stringify([{ ...newTheme, ...change }]))).toThrow()
    }
  })

  it('updates search and both palette modes, preserving unrelated accents', () => {
    const themes = parseCatalog(raw)
    expect(availableAccent('ide-christmas', themes)).toBe('kunlong-blue')
    expect(availableAccent('ide-test', themes)).toBe('ide-test')
    expect(availableAccent('#abcd12', themes)).toBe('#abcd12')
    expect(buildQuickFindThemeItems('Christmas', '', themes)).toHaveLength(0)
    expect(buildQuickFindThemeItems('Test', '', themes)[0].themeId).toBe('ide-test')
    const style = { textContent: '' }
    vi.stubGlobal('document', { getElementById: () => style, head: { appendChild: vi.fn() } })
    try {
      installThemeCatalog(themes)
      expect(ACCENT_PRESETS.some(t => t.id === 'ide-test')).toBe(true)
      expect(style.textContent).toContain(':root[data-accent="ide-test"]')
      expect(style.textContent).toContain(':root.dark[data-accent="ide-test"]')
    } finally {
      installThemeCatalog(BROWSER_THEMES)
    }
  })

  it('applies changes live and keeps the cached catalog after invalid or offline refreshes', async () => {
    vi.useFakeTimers()
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kunlong-themes-'))
    try {
      client.getPath.mockReturnValue(dir)
      client.fetch.mockResolvedValueOnce(new Response(raw))
        .mockResolvedValueOnce(new Response('invalid')).mockRejectedValue(new Error('offline'))
      const apply = vi.fn()
      startThemeCatalog(() => ({}), apply)
      await vi.advanceTimersByTimeAsync(1)
      expect(apply).toHaveBeenLastCalledWith(parseCatalog(raw))
      await vi.advanceTimersByTimeAsync(3600000)
      expect(client.fetch).toHaveBeenCalledTimes(2)
      expect(apply).toHaveBeenCalledTimes(2)
      const restart = vi.fn()
      startThemeCatalog(() => ({}), restart)
      await vi.advanceTimersByTimeAsync(1)
      expect(restart).toHaveBeenCalledExactlyOnceWith(parseCatalog(raw))
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })
})
