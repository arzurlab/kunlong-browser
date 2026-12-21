import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

export function installedChrome(): string | undefined {
  if (process.platform !== 'win32') return
  for (const root of [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]) {
    if (!root) continue
    const executable = join(root, 'Google', 'Chrome', 'Application', 'chrome.exe')
    if (existsSync(executable)) return executable
  }
  return
}

// The renderer cannot supply an executable, arguments or a redirect URL.
export async function openGmailInChrome(): Promise<void> {
  const executable = installedChrome()
  if (!executable) throw new Error('Chrome is unavailable')
  await new Promise<void>((resolve, reject) => {
    const child = spawn(executable, ['https://mail.google.com/mail/'], { stdio: 'ignore', shell: false })
    child.once('error', reject)
    child.once('spawn', () => {
      child.unref()
      resolve()
    })
  })
}
