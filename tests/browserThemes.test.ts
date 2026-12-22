import { afterEach, describe, expect, it, vi } from 'vitest'
import { BROWSER_THEMES } from '@shared/browserThemes'
import { ACCENT_OPTIONS, applyThemeToDOM } from '@/lib/theme'

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

describe('browser themes', () => {
  afterEach(() => vi.unstubAllGlobals())

  it.each(BROWSER_THEMES)('$name replaces custom colors and can be cleared', (theme) => {
    const styles = new Map<string, string>()
    const classes = new Set<string>()
    const root = {
      classList: {
        add: classes.add.bind(classes),
        remove: classes.delete.bind(classes),
        contains: classes.has.bind(classes)
      },
      setAttribute: vi.fn(),
      style: { setProperty: styles.set.bind(styles), removeProperty: styles.delete.bind(styles) }
    }
    vi.stubGlobal('document', { documentElement: root })

    applyThemeToDOM('dark', '#123456')
    expect(styles.has('--primary')).toBe(true)
    applyThemeToDOM('dark', theme.id)
    expect(root.setAttribute).toHaveBeenLastCalledWith('data-accent', theme.id)
    expect(styles.has('--primary')).toBe(false)
    expect(styles.has('--sidebar-primary')).toBe(false)
    expect(styles.get('--accent-color')).toBe(theme.darkPrimary)
    applyThemeToDOM('light', theme.id)
    expect(styles.get('--accent-color')).toBe(theme.lightPrimary)
    applyThemeToDOM('dark', 'kunlong-blue')
    expect(root.setAttribute).toHaveBeenLastCalledWith('data-accent', 'kunlong-blue')
  })

  it.each(ACCENT_OPTIONS)('$name keeps light-mode buttons readable', (preset) => {
    expect(1.05 / (luminance(preset.lightPrimary) + 0.05)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(BROWSER_THEMES)('$name has readable primary text on both window surfaces', (theme) => {
    for (const mode of ['light', 'dark'] as const) {
      const text = luminance(mode === 'dark' ? theme.darkPrimary : theme.lightPrimary)
      const { background, chrome } = theme[mode]
      for (const color of [background, chrome]) {
        const surface = luminance(color)
        const ratio = (Math.max(text, surface) + 0.05) / (Math.min(text, surface) + 0.05)
        expect(ratio).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})
