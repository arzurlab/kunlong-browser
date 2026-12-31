import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildSync } from 'esbuild'
import { expect, it, vi } from 'vitest'
import type { BrowserWindow } from 'electron'
import { APP_ICONS } from '../shared/appIcons'

vi.mock('electron', () => ({ app: {}, shell: {}, BrowserWindow: {} }))

it('refreshes the entire running group together and leaves hidden helpers alone', async () => {
  const { refreshRunningButtons } = await import('../electron/windows/taskbar')
  const calls: string[] = []
  const button = (name: string, visible: boolean, minimized = false) => ({
    isDestroyed: () => false,
    isVisible: () => visible,
    isMinimized: () => minimized,
    isFocusable: () => true,
    setSkipTaskbar: (skip: boolean) => calls.push(name + (skip ? '-' : '+'))
  })
  const settings = button('settings', true)
  vi.useFakeTimers()
  try {
    refreshRunningButtons([
      button('main', true), settings, button('other', false, true), button('helper', false)
    ] as BrowserWindow[])
    expect(calls).toEqual(['main-', 'settings-', 'other-'])
    settings.isDestroyed = () => true
    vi.runAllTimers()
    expect(calls).toEqual(['main-', 'settings-', 'other-', 'main+', 'other+'])
  } finally {
    vi.useRealTimers()
  }
})

it.runIf(process.platform === 'win32')('updates existing Windows shortcuts through the native Electron shell', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kunlong-shortcuts-'))
  try {
    const outfile = join(dir, 'check.cjs')
    buildSync({
      entryPoints: ['tests/fixtures/windowsShortcuts.ts'], outfile, platform: 'node',
      bundle: true, external: ['electron']
    })
    const env = { ...process.env }
    delete env.ELECTRON_RUN_AS_NODE
    execFileSync(require('electron'), [outfile, `--user-data-dir=${join(dir, 'profile')}`], {
      env, windowsHide: true, timeout: 20000
    })
    expect(readFileSync(join(dir, 'verified.txt'), 'utf8')).toBe(APP_ICONS.join(','))
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
  }
}, 30000)
