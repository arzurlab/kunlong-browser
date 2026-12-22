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

  it('registers a non-conflicting Mod+Shift+L toggle shortcut', () => {
    const action = SHORTCUT_ACTIONS.find((a) => a.id === 'toggle-blur-links')
    expect(action).toBeDefined()
    expect(action?.defaults).toEqual(['Mod+Shift+L'])
    const others = SHORTCUT_ACTIONS.filter((a) => a.id !== 'toggle-blur-links').flatMap((a) => a.defaults)
    expect(others).not.toContain('Mod+Shift+L')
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
