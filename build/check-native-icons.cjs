// Run on macOS or on Linux with an X11 display (xvfb-run on CI).
const { execFileSync } = require('node:child_process')
const { mkdtempSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { buildSync } = require('esbuild')

const work = mkdtempSync(join(tmpdir(), 'kunlong-icons-'))
try {
  const outfile = join(work, 'nativeIcons.cjs')
  buildSync({
    entryPoints: ['tests/fixtures/nativeIcons.ts'], outfile,
    platform: 'node', bundle: true, external: ['electron']
  })
  const env = { ...process.env }
  delete env.ELECTRON_RUN_AS_NODE
  const args = [outfile, `--user-data-dir=${join(work, 'profile')}`]
  if (process.platform === 'linux') args.push('--ozone-platform=x11')
  execFileSync(require('electron'), args, { env, stdio: 'inherit', timeout: 60000 })
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 3 })
}
