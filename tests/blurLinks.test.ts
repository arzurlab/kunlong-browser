import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { SHORTCUT_ACTIONS } from '@shared/shortcuts'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kunlong-blur-links-'))
const stateFilePath = path.join(dir, 'browser-state.json')
vi.mock('electron', () => ({
  app: { getPath: () => dir, getPreferredSystemLanguages: () => [] },
  safeStorage: { isEncryptionAvailable: () => false }
}))
vi.mock('../electron/storage/paths', () => ({ getAppPaths: () => ({ stateFilePath }) }))

describe('blur links privacy feature', async () => {
  const { Schemas } = await import('../electron/security')
  const { localStorageService: storage } = await import('../electron/storage/localStorage')

  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }))

  it('registers non-conflicting Mod+Shift+L and Mod+Shift+H blur shortcuts', () => {
    const blurLinks = SHORTCUT_ACTIONS.find((a) => a.id === 'toggle-blur-links')
    expect(blurLinks?.defaults).toEqual(['Mod+Shift+L'])
    const otherLinks = SHORTCUT_ACTIONS.filter((a) => a.id !== 'toggle-blur-links').flatMap((a) => a.defaults)
    expect(otherLinks).not.toContain('Mod+Shift+L')

    const blurBrowser = SHORTCUT_ACTIONS.find((a) => a.id === 'toggle-blur-browser')
    expect(blurBrowser?.defaults).toEqual(['Mod+Shift+H'])
    const otherBrowser = SHORTCUT_ACTIONS.filter((a) => a.id !== 'toggle-blur-browser').flatMap((a) => a.defaults)
    expect(otherBrowser).not.toContain('Mod+Shift+H')
  })

  it('validates and persists blurLinks toggle in settings', () => {
    expect(storage.getSettings().blurLinks).toBe(false)
    expect(Schemas.settingsUpdate.safeParse({ blurLinks: 'yes' }).success).toBe(false)

    storage.updateSettings(Schemas.settingsUpdate.parse({ blurLinks: true }))
    storage.flushSave()
    expect(JSON.parse(fs.readFileSync(stateFilePath, 'utf8')).settings.blurLinks).toBe(true)

    storage.updateSettings(Schemas.settingsUpdate.parse({ blurLinks: false }))
    storage.flushSave()
    expect(JSON.parse(fs.readFileSync(stateFilePath, 'utf8')).settings.blurLinks).toBe(false)
  })
})
