import { afterEach, describe, expect, it, vi } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import bundled from '../shared/themes.json'
import { BROWSER_THEMES, SEASONAL_THEMES } from '@shared/browserThemes'
import { buildQuickFindThemeItems } from '@/lib/quickFind'
import { installThemeCatalog, ACCENT_PRESETS } from '@/lib/theme'
import { availableAccent, parseCatalog, scheduledThemes, startThemeCatalog } from '../electron/theme/catalog'

const client = vi.hoisted(() => ({ fetch: vi.fn(), setProxy: vi.fn(), getPath: vi.fn() }))
const app = vi.hoisted(() => ({ isPackaged: true, getPath: client.getPath }))
vi.mock('electron', () => ({
  app,
  session: { fromPartition: () => client }
}))

const newTheme = { ...bundled[0], id: 'ide-test', name: 'Test' }
const raw = JSON.stringify([newTheme])

describe('theme catalog', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it.each([
    ['ide-chinese-new-year', 1, 15, 2, 10],
    ['ide-khmer-new-year', 4, 1, 4, 19]
  ] as const)('shows %s only during its annual local date range', (id, month, day, endMonth, endDay) => {
    for (const year of [2027, 2028]) {
      const start = new Date(year, month - 1, day).getTime()
      const end = new Date(year, endMonth - 1, endDay).getTime()
      const available = (time: number) => availableAccent(id, scheduledThemes(BROWSER_THEMES, new Date(time)))
      expect(available(start - 1)).toBe('kunlong-blue')
      expect(available(start)).toBe(id)
      expect(available(end - 1)).toBe(id)
      expect(available(end)).toBe('kunlong-blue')
    }
  })

  it('updates the picker at midnight without a catalog download', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2027, 0, 14, 23, 59, 59))
    const apply = vi.fn()
    app.isPackaged = false
    try {
      startThemeCatalog(() => ({}), apply)
      const lion = expect.objectContaining({ id: 'ide-chinese-new-year' })
      expect(apply.mock.lastCall?.[0]).not.toContainEqual(lion)
      vi.advanceTimersByTime(1000)
      expect(apply.mock.lastCall?.[0]).toContainEqual(lion)
    } finally {
      app.isPackaged = true
    }
  })

  it('accepts the bundled list and rejects duplicate IDs, unsafe selectors, bad colors and scripts', () => {
    const seasonalIds = new Set(SEASONAL_THEMES.map((t) => t.id))
    expect(parseCatalog(JSON.stringify(bundled))).toEqual(BROWSER_THEMES.filter((t) => !seasonalIds.has(t.id)))
    expect(() => parseCatalog(JSON.stringify([newTheme, newTheme]))).toThrow()
    for (const change of [{ id: 'ide-"]{}' }, { lightPrimary: 'url(bad)' }, { script: 'alert()' }]) {
      expect(() => parseCatalog(JSON.stringify([{ ...newTheme, ...change }]))).toThrow()
    }
  })

  it('keeps seasonal themes out of shared/themes.json while still scheduling them', () => {
    for (const { id } of SEASONAL_THEMES) {
      expect(bundled.some((t) => t.id === id)).toBe(false)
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
    vi.setSystemTime(new Date(2027, 0, 1))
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
