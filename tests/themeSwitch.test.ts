import { expect, it, vi } from 'vitest'
import { themeManager } from '../electron/theme/themeManager'
import { localStorageService } from '../electron/storage/localStorage'

vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [] },
  nativeTheme: { themeSource: 'dark', shouldUseDarkColors: true },
  session: {}
}))
vi.mock('../electron/security', () => ({}))
vi.mock('../electron/storage/localStorage', () => {
  const settings = { theme: 'dark', accentPreset: 'kunlong-blue' }
  return {
    localStorageService: {
      flushSave: vi.fn(),
      getSettings: () => ({ ...settings }),
      updateSettings: vi.fn(data => Object.assign(settings, data))
    }
  }
})

it('batches accent changes through profile storage without touching website colors', () => {
  const native = vi.spyOn(themeManager, 'applyNativeThemeSource')
  const broadcast = vi.spyOn(themeManager, 'broadcastThemeChanged')
  themeManager.setTheme({ accent: 'ide-winter' })
  expect(localStorageService.updateSettings).toHaveBeenCalledExactlyOnceWith({ accentPreset: 'ide-winter' })
  expect(broadcast).toHaveBeenCalledTimes(1)
  expect(native).not.toHaveBeenCalled()
  // A second window opened before the batched write still sees the latest preset.
  expect(themeManager.getStartupTheme().accent).toBe('ide-winter')
  native.mockClear()
  themeManager.setTheme({ mode: 'light' })
  expect(native).toHaveBeenCalledExactlyOnceWith('light', 'match-browser')
})

