import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/theme', () => ({
  applyThemeToDOM: vi.fn(),
  ACCENT_PRESETS: []
}))

const storage = new Map<string, string>()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
    removeItem: (key: string) => void storage.delete(key),
    clear: () => storage.clear()
  }
})

describe('pinnable dark/light mode header toggle', async () => {
  const { HEADER_FEATURES, useHeaderPins } = await import('@/lib/headerPins')
  const { useThemeStore } = await import('@/store/useThemeStore')

  beforeEach(() => {
    storage.clear()
    useHeaderPins.setState({ pinned: [] })
    useThemeStore.setState({ mode: 'dark', resolved: 'dark' })
  })

  it('registers the theme toggle in HEADER_FEATURES', () => {
    expect(HEADER_FEATURES.theme).toBeDefined()
    expect(HEADER_FEATURES.theme.label).toBe('Dark / Light mode')
    expect(typeof HEADER_FEATURES.theme.run).toBe('function')
  })

  it('pins and unpins the theme toggle in the header store', () => {
    expect(useHeaderPins.getState().pinned).not.toContain('theme')

    useHeaderPins.getState().toggle('theme')
    expect(useHeaderPins.getState().pinned).toContain('theme')

    useHeaderPins.getState().toggle('theme')
    expect(useHeaderPins.getState().pinned).not.toContain('theme')
  })

  it('toggles between dark and light mode via HEADER_FEATURES.theme.run', async () => {
    await HEADER_FEATURES.theme.run()
    expect(useThemeStore.getState().mode).toBe('light')
    expect(useThemeStore.getState().resolved).toBe('light')

    await HEADER_FEATURES.theme.run()
    expect(useThemeStore.getState().mode).toBe('dark')
    expect(useThemeStore.getState().resolved).toBe('dark')
  })

  it('toggles based on resolved theme when mode is system', async () => {
    useThemeStore.setState({ mode: 'system', resolved: 'dark' })
    await useThemeStore.getState().toggleTheme()
    expect(useThemeStore.getState().mode).toBe('light')
    expect(useThemeStore.getState().resolved).toBe('light')

    useThemeStore.setState({ mode: 'system', resolved: 'light' })
    await useThemeStore.getState().toggleTheme()
    expect(useThemeStore.getState().mode).toBe('dark')
    expect(useThemeStore.getState().resolved).toBe('dark')
  })
})
