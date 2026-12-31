import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { googleAuthorizationRequest } from '../../shared/googleAuthorization'

export function installedChrome(): string | undefined {
  if (process.platform !== 'win32') return
  for (const root of [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]) {
    if (!root) continue
    const executable = join(root, 'Google', 'Chrome', 'Application', 'chrome.exe')
    if (existsSync(executable)) return executable
  }
  return
}

export async function openGmailInChrome(): Promise<void> {
  return launchChrome('https://mail.google.com/mail/')
}

export async function openGoogleAuthorizationInChrome(url: string): Promise<void> {
  if (!googleAuthorizationRequest(url)) throw new Error('Invalid Google authorization request')
  return launchChrome(url)
}

async function launchChrome(url: string): Promise<void> {
  const executable = installedChrome()
  if (!executable) throw new Error('Chrome is unavailable')
  await new Promise<void>((resolve, reject) => {
    const child = spawn(executable, [url], { stdio: 'ignore', shell: false })
    child.once('error', reject)
    child.once('spawn', () => {
      child.unref()
      resolve()
    })
  })
}
