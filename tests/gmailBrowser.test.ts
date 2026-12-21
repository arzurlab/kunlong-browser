import { EventEmitter } from 'node:events'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { installedChrome, openGmailInChrome } from '../electron/auth/gmailBrowser'

vi.mock('node:child_process', () => ({ spawn: vi.fn() }))
vi.mock('node:fs', () => ({ existsSync: vi.fn() }))

describe('Gmail in Chrome', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.resetAllMocks()
    vi.unstubAllEnvs()
  })

  it('uses the per-user Chrome installation and opens only Gmail', async () => {
    vi.spyOn(process, 'platform', 'get').mockReturnValue('win32')
    vi.stubEnv('LOCALAPPDATA', 'TestLocalAppData')
    vi.mocked(existsSync).mockImplementation(file => String(file).startsWith('TestLocalAppData'))
    const child = Object.assign(new EventEmitter(), { unref: vi.fn() })
    vi.mocked(spawn).mockReturnValue(child as unknown as ReturnType<typeof spawn>)
    const launched = openGmailInChrome()
    child.emit('spawn')
    await launched
    expect(spawn).toHaveBeenCalledWith(expect.stringMatching(/chrome\.exe$/), ['https://mail.google.com/mail/'], {
      stdio: 'ignore', shell: false
    })
    expect(child.unref).toHaveBeenCalledOnce()
  })

  it('keeps the browser fallback available when Chrome is absent', async () => {
    vi.mocked(existsSync).mockReturnValue(false)
    expect(installedChrome()).toBeUndefined()
    await expect(openGmailInChrome()).rejects.toThrow('Chrome is unavailable')
    expect(spawn).not.toHaveBeenCalled()
  })
})
