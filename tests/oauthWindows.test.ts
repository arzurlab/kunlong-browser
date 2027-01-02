import { EventEmitter } from 'node:events'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { handlePageWindowOpen, setupWebContentsSecurity, trackUserInput } from '../electron/security'

const privateSession = vi.hoisted(() => ({}))
vi.mock('electron', () => ({
  session: { fromPartition: (name: string) => name === 'private-tabs' ? privateSession : {} }
}))

const google = 'https://accounts.google.com/o/oauth2/v2/auth'
function fixture(nested: boolean, session = {}) {
  const send = vi.fn()
  const owner = { isDestroyed: () => false, webContents: { send } } as unknown as Electron.BrowserWindow
  const events = new EventEmitter()
  const setWindowOpenHandler = vi.fn()
  const contents = Object.assign(events, { session, setWindowOpenHandler, setWebRTCIPHandlingPolicy: vi.fn() }) as unknown as Electron.WebContents
  if (nested) setupWebContentsSecurity(contents, owner)
  else trackUserInput(contents)
  function open(url: string, options = {}) {
    const request = { url, frameName: '_blank', disposition: 'foreground-tab', ...options } as Electron.HandlerDetails
    return nested ? setWindowOpenHandler.mock.calls[0][0](request) : handlePageWindowOpen(contents, request, owner)
  }
  return { events, send, open, click: () => events.emit('input-event', {}, { type: 'mouseDown' }) }
}

afterEach(() => vi.useRealTimers())

describe.each([false, true])('page popup routing, nested=%s', nested => {
  it.each([google, 'https://accounts.google.com/o/oauth2/approval',
    'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    'https://github.com/login/oauth/authorize', 'https://appleid.apple.com/auth/authorize',
    'https://www.facebook.com/v20.0/dialog/oauth'])('allows a single delayed request to %s', url => {
    vi.useFakeTimers()
    const f = fixture(nested)
    expect(f.open(url).action).toBe('deny')
    f.click()
    vi.advanceTimersByTime(6200)
    expect(f.open(url).action).toBe('allow')
    expect(f.open(url).action).toBe('deny')
    f.click()
    vi.advanceTimersByTime(10000)
    expect(f.open(url).action).toBe('deny')
    expect(f.send).not.toHaveBeenCalled()
  })

  it.each(['https://accounts.google.com.example.org/o/oauth2/auth', 'https://accounts.google.com@evil.test/o/oauth2/auth',
    'https://accounts.google.com:444/o/oauth2/auth', 'https://accounts.google.com/help?next=/oauth',
    'http://accounts.google.com/o/oauth2/auth', 'https://example.test/login?next=/auth',
    'https://example.test/?next=/o/oauth2/auth', 'about:blank'])('gives no extra time to %s', url => {
    vi.useFakeTimers()
    const f = fixture(nested)
    expect(f.open(url, { features: 'popup' }).action).toBe('deny')
    f.click()
    vi.advanceTimersByTime(5000)
    expect(f.open(url, { features: 'popup' }).action).toBe('deny')
    expect(f.send).not.toHaveBeenCalled()
  })

  it.each(['/authors?next=/o/oauth2/auth#login', '/docs/oauth/guide', '/news/login/help'])(
    'does not infer authentication from unrelated paths or query text in %s', path => {
      const f = fixture(nested)
      f.click()
      expect(f.open('https://example.test' + path, { frameName: 'reader' }).action).toBe('deny')
      expect(f.send).toHaveBeenCalledWith('tabs:open-url', expect.anything())
    }
  )

  it('invalidates activation on document changes', () => {
    const f = fixture(nested)
    f.click()
    f.events.emit('did-navigate')
    expect(f.open(google).action).toBe('deny')
  })

  it('retains the exact private or isolated profile and hardened preferences', () => {
    for (const session of [privateSession, { profile: 1 }, { profile: 2 }]) {
      const f = fixture(nested, session)
      for (const url of ['about:blank#start', '', 'https://id.example.test/oauth2/authorize',
        'https://accounts.google.com/AccountChooser', 'https://example.test/submit']) {
        f.click()
        const result = f.open(url, url.endsWith('submit') ? { postBody: { data: [] } } : { frameName: 'loginWindow' })
        expect(result.action).toBe('allow')
        const prefs = result.overrideBrowserWindowOptions.webPreferences
        expect(prefs.session).toBe(session)
        expect(prefs).toMatchObject({ contextIsolation: true, sandbox: true, webSecurity: true, nodeIntegration: false })
      }
      expect(f.send).not.toHaveBeenCalled()
    }
  })
})
