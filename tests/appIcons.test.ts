import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { APP_ICONS, APP_ICON_META, DEFAULT_APP_ICON, resolveAppIcon } from '@shared/appIcons'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kunlong-app-icons-'))
const stateFilePath = path.join(dir, 'browser-state.json')
vi.mock('electron', () => ({
  app: { getPath: () => dir, getPreferredSystemLanguages: () => [] },
  safeStorage: { isEncryptionAvailable: () => false }
}))
vi.mock('../electron/storage/paths', () => ({ getAppPaths: () => ({ stateFilePath }) }))

describe('app icons', async () => {
  const { Schemas } = await import('../electron/security')
  const { localStorageService: storage } = await import('../electron/storage/localStorage')

  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }))

  it('defaults to bright-vibe for older profiles and invalid values', () => {
    expect(DEFAULT_APP_ICON).toBe('bright-vibe')
    expect(resolveAppIcon(undefined)).toBe('bright-vibe')
    expect(resolveAppIcon('unknown')).toBe('bright-vibe')
    expect(APP_ICON_META['bright-vibe'].sourceFile).toBe('bright-vibe-logo.png')
    expect(Schemas.settingsUpdate.safeParse({ appIcon: 'unknown' }).success).toBe(false)
  })

  it.each(APP_ICONS)('has generated PNG, ICO, and renderer assets for %s', (iconId) => {
    const { file } = APP_ICON_META[iconId]
    expect(fs.existsSync(path.join(process.cwd(), 'resources', 'app-icons', `${file}.png`))).toBe(true)
    expect(fs.existsSync(path.join(process.cwd(), 'resources', 'app-icons', `${file}.ico`))).toBe(true)
    expect(fs.existsSync(path.join(process.cwd(), 'src', 'assets', 'app-icons', `${file}.png`))).toBe(true)
  })

  it.each(APP_ICONS)('saves the %s selection through settings', (appIcon) => {
    const update = Schemas.settingsUpdate.parse({ appIcon })
    storage.updateSettings(update)
    storage.flushSave()
    const saved = JSON.parse(fs.readFileSync(stateFilePath, 'utf8')).settings
    expect(saved.appIcon).toBe(appIcon)
    expect(resolveAppIcon(saved.appIcon)).toBe(appIcon)
  })

  it('ships app icons in extraResources (outside app.asar) for Windows shortcuts', () => {
    const builderConfig = fs.readFileSync(path.join(process.cwd(), 'electron-builder.yml'), 'utf8')
    expect(builderConfig).toContain('from: resources/app-icons')
    expect(builderConfig).toContain('to: app-icons')
    expect(builderConfig).not.toContain('- resources/app-icons/**/*')
  })
})
