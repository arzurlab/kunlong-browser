import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildSync } from 'esbuild'
import { expect, it } from 'vitest'
import { APP_ICONS } from '../shared/appIcons'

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
