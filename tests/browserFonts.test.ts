import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { BROWSER_FONTS, browserFonts, resolveBrowserFont } from '@shared/browserFonts'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kunlong-fonts-'))
const stateFilePath = path.join(dir, 'browser-state.json')
vi.mock('electron', () => ({
  app: { getPath: () => dir, getPreferredSystemLanguages: () => [] },
  safeStorage: { isEncryptionAvailable: () => false }
}))
vi.mock('../electron/storage/paths', () => ({ getAppPaths: () => ({ stateFilePath }) }))

describe('browser font', async () => {
  const { Schemas } = await import('../electron/security')
  const { localStorageService: storage } = await import('../electron/storage/localStorage')

  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }))

  it('uses the system font for older profiles and invalid values', () => {
    expect(resolveBrowserFont(undefined)).toBe('system')
    expect(resolveBrowserFont('unknown')).toBe('system')
    expect(browserFonts.system.family).toMatch(/^system-ui/)
    expect(Schemas.settingsUpdate.safeParse({ browserFont: 'unknown' }).success).toBe(false)
  })

  it.each(BROWSER_FONTS)('saves the %s selection through settings', (browserFont) => {
    const update = Schemas.settingsUpdate.parse({ browserFont })
    storage.updateSettings(update)
    storage.flushSave()
    const saved = JSON.parse(fs.readFileSync(stateFilePath, 'utf8')).settings
    expect(saved.browserFont).toBe(browserFont)
    expect(resolveBrowserFont(saved.browserFont)).toBe(browserFont)
  })
})
