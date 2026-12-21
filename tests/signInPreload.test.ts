import { afterEach, describe, expect, it, vi } from 'vitest'

const executeInMainWorld = vi.hoisted(() => vi.fn())
vi.mock('electron', () => ({
  contextBridge: { executeInMainWorld },
  ipcRenderer: { sendSync: vi.fn() }
}))

describe('tab preload on account pages', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
    executeInMainWorld.mockClear()
  })

  async function loadPage(hostname: string): Promise<void> {
    vi.stubGlobal('window', { addEventListener: vi.fn() })
    vi.stubGlobal('location', new URL('https://' + hostname + '/'))
    await import('../electron/pagePreload')
  }

  it.each(['accounts.google.com', 'accounts.google.co.uk', 'accounts.youtube.com'])(
    'leaves native APIs untouched on %s',
    async hostname => {
      await loadPage(hostname)
      expect(executeInMainWorld).not.toHaveBeenCalled()
    }
  )

  it('keeps ordinary page dialogs without rewriting browser identity', async () => {
    await loadPage('example.org')
    const hooks = executeInMainWorld.mock.calls.map(([options]) => options.func.name)
    expect(hooks).toContain('addDialogs')
    expect(hooks).not.toContain('alignNavigatorUserAgentData')
  })
})
