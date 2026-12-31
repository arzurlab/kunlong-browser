import { EventEmitter } from 'node:events'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { installedChrome, openGmailInChrome, openGoogleAuthorizationInChrome } from '../electron/auth/gmailBrowser'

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

  it('launches a validated OAuth request as a single argument without a shell', async () => {
    vi.spyOn(process, 'platform', 'get').mockReturnValue('win32')
    vi.stubEnv('ProgramFiles', 'Apps')
    vi.mocked(existsSync).mockReturnValue(true)
    const child = Object.assign(new EventEmitter(), { unref: vi.fn() })
    vi.mocked(spawn).mockReturnValue(child as unknown as ReturnType<typeof spawn>)
    const url = 'https://accounts.google.com/o/oauth2/auth?client_id=test&scope=x&response_type=code' +
      '&redirect_uri=https%3A%2F%2Fantigravity.google%2Foauth-callback&state=a%2Bb'
    await expect(openGoogleAuthorizationInChrome(url.replace('google.com', 'example.org'))).rejects.toThrow()
    expect(spawn).not.toHaveBeenCalled()
    const launched = openGoogleAuthorizationInChrome(url)
    child.emit('spawn')
    await launched
    expect(spawn).toHaveBeenCalledWith(expect.stringMatching(/chrome\.exe$/), [url], {
      stdio: 'ignore', shell: false
    })
  })

  it('keeps the browser fallback available when Chrome is absent', async () => {
    vi.mocked(existsSync).mockReturnValue(false)
    expect(installedChrome()).toBeUndefined()
    await expect(openGmailInChrome()).rejects.toThrow('Chrome is unavailable')
    expect(spawn).not.toHaveBeenCalled()
  })
})
