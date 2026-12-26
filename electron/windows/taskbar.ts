import { app, shell } from 'electron'
import { execFile } from 'child_process'
import path from 'path'
import fs from 'fs'
import { getAppIconPath } from '../resources'

function getShortcutIconPath(): string {
  const iconPath = getAppIconPath()
  const normalized = path.normalize(iconPath)
  const insideAsar =
    normalized.includes(`${path.sep}app.asar${path.sep}`) ||
    normalized.endsWith(`${path.sep}app.asar`)
  if (!insideAsar && fs.existsSync(iconPath)) {
    return iconPath
  }
  return process.execPath
}

/**
 * Optimizes the Windows Taskbar identity, context menu (JumpList), and icon.
 * Ensures the app displays the official branded name (e.g. "Kunlong") and custom icon
 * instead of the default generic "Electron" text and blue Electron atom icon
 * when right-clicked on the Windows taskbar in both development and production.
 */
export function setupWindowsTaskbar(releaseAppId: string, releaseName: string): void {
  // A development run has its own identity and shortcut: it must never take over the installed
  // browser's "Kunlong" entry in the Start menu
  const appId = app.isPackaged ? releaseAppId : `${releaseAppId}.dev`
  const displayName = app.isPackaged ? releaseName : `${releaseName} (development)`

  // Microsoft Store package: Windows creates the Start menu entry and taskbar identity itself
  if (process.platform !== 'win32' || process.windowsStore) return

  // Windows remembers an app's name from its first run. Versions before 0.1.6 were still called
  // "Electron" by "GitHub, Inc.", and the firewall and "Open with" kept showing that after updates.
  if (app.isPackaged) forgetOldWindowsName()

  // 1. Explicitly associate the current process with the application's unique AppUserModelID
  app.setAppUserModelId(appId)

  // 2. Ensure Start Menu shortcut exists with matching AppUserModelId and high-res icon.
  // Windows Taskbar Shell resolves the right-click Jumplist application header (name + icon)
  // strictly via registered Start Menu shortcuts associated with the active AppUserModelID.
  try {
    const programsPath = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs')
    if (fs.existsSync(programsPath)) {
      const shortcutPath = path.join(programsPath, `${displayName}.lnk`)
      const iconPath = getShortcutIconPath()
      const isPackaged = app.isPackaged

      const target = process.execPath
      const args = isPackaged ? '' : `"${process.cwd()}"`
      const cwd = isPackaged ? path.dirname(process.execPath) : process.cwd()

      const exists = fs.existsSync(shortcutPath)
      const op = exists ? 'update' : 'create'

      const written = shell.writeShortcutLink(shortcutPath, op, {
        target,
        args,
        cwd,
        appUserModelId: appId,
        icon: iconPath,
        iconIndex: 0,
        description: displayName
      })

      if (!written && !exists) {
        shell.writeShortcutLink(shortcutPath, 'create', {
          target,
          args,
          cwd,
          appUserModelId: appId,
          icon: iconPath,
          iconIndex: 0,
          description: displayName
        })
      }
    }
  } catch (err) {
    console.warn('[Windows Taskbar] Failed to configure Start Menu shortcut:', err)
  }

  // 3. Update any pinned Windows Taskbar or Desktop .lnk shortcuts for this exact executable
  // in place so the new icon applies without unpinning or recreating shortcuts.
  const shortcutIconPath = getShortcutIconPath()
  updatePinnedTaskbarShortcuts(appId, displayName, shortcutIconPath)
  updateDesktopShortcuts(appId, displayName, shortcutIconPath)

  // 4. Populate Windows JumpList tasks for right-click context menu ("New Window", "New Incognito Window")
  try {
    const iconPath = getShortcutIconPath()
    app.setUserTasks([
      {
        program: process.execPath,
        arguments: app.isPackaged ? '--new-window' : `"${process.cwd()}" --new-window`,
        title: 'New Window',
        description: 'Open a new Kunlong window',
        iconPath: iconPath,
        iconIndex: 0
      },
      {
        program: process.execPath,
        arguments: app.isPackaged ? '--incognito' : `"${process.cwd()}" --incognito`,
        title: 'New Incognito Window',
        description: 'Open a new private browsing window',
        iconPath: iconPath,
        iconIndex: 0
      }
    ])
  } catch (err) {
    console.warn('[Windows Taskbar] Failed to configure JumpList tasks:', err)
  }
}

const MUI_CACHE = 'HKCU\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\Shell\\MuiCache'

/**
 * Updates any .lnk shortcut in the given directory belonging to this exact executable
 * in place (icon, AppUserModelID) without touching unrelated apps.
 */
function updateMatchingShortcutsInDir(dir: string, appId: string, displayName: string, iconPath: string): number {
  let updated = 0
  if (!dir || !fs.existsSync(dir)) return 0

  const exeNorm = path.normalize(process.execPath).toLowerCase()
  const cwdNorm = path.normalize(process.cwd()).toLowerCase()
  const isPackaged = app.isPackaged

  for (const entry of fs.readdirSync(dir)) {
    if (!entry.toLowerCase().endsWith('.lnk')) continue
    const shortcutPath = path.join(dir, entry)
    try {
      const info = shell.readShortcutLink(shortcutPath)
      const targetNorm = info.target ? path.normalize(info.target).toLowerCase() : ''
      if (targetNorm !== exeNorm) continue
      if (!isPackaged && !(info.args || '').toLowerCase().includes(cwdNorm)) continue

      const ok = shell.writeShortcutLink(shortcutPath, 'update', {
        target: info.target,
        args: info.args,
        cwd: info.cwd,
        appUserModelId: appId,
        icon: iconPath,
        iconIndex: 0,
        description: info.description || displayName
      })
      if (ok) updated++
    } catch {
      // Ignore unreadable shortcuts belonging to other apps
    }
  }

  return updated
}

/**
 * Updates any pinned Windows Taskbar shortcut (.lnk) belonging to this exact executable
 * so switching app icons updates pinned icons in place without unpinning/re-pinning.
 */
export function updatePinnedTaskbarShortcuts(appId: string, displayName: string, iconPath: string): number {
  if (process.platform !== 'win32' || process.windowsStore) return 0
  try {
    const pinnedDir = path.join(
      app.getPath('appData'),
      'Microsoft',
      'Internet Explorer',
      'Quick Launch',
      'User Pinned',
      'TaskBar'
    )
    return updateMatchingShortcutsInDir(pinnedDir, appId, displayName, iconPath)
  } catch (err) {
    console.warn('[Windows Taskbar] Failed to update pinned taskbar shortcuts:', err)
    return 0
  }
}

/**
 * Updates any Desktop shortcut (.lnk) belonging to this exact executable so switching app icons
 * updates the desktop icon in place as well.
 */
export function updateDesktopShortcuts(appId: string, displayName: string, iconPath: string): number {
  if (process.platform !== 'win32' || process.windowsStore) return 0
  let updated = 0
  try {
    const dirs = [app.getPath('desktop')]
    const publicDesktop = process.env.PUBLIC ? path.join(process.env.PUBLIC, 'Desktop') : ''
    if (publicDesktop && !dirs.some((d) => d.toLowerCase() === publicDesktop.toLowerCase())) {
      dirs.push(publicDesktop)
    }
    for (const dir of dirs) {
      updated += updateMatchingShortcutsInDir(dir, appId, displayName, iconPath)
    }
  } catch (err) {
    console.warn('[Windows Taskbar] Failed to update desktop shortcuts:', err)
  }
  return updated
}

/**
 * Refreshes the Windows Start Menu shortcut, pinned taskbar shortcut, desktop shortcut,
 * and JumpList icons after the user switches app icon.
 */
export function refreshWindowsTaskbarIcon(releaseAppId: string, releaseName: string): void {
  if (process.platform !== 'win32' || process.windowsStore) return
  setupWindowsTaskbar(releaseAppId, releaseName)
  // Ask Windows Explorer to reload cached shortcut icons without restarting the shell
  execFile('ie4uinit.exe', ['-show'], { windowsHide: true }, () => {})
}

/** Removes this program's own cached name, only when it is the old "Electron" one */
function forgetOldWindowsName(): void {
  for (const field of ['FriendlyAppName', 'ApplicationCompany']) {
    const value = `${process.execPath}.${field}`
    execFile('reg', ['query', MUI_CACHE, '/v', value], { windowsHide: true }, (err, out) => {
      if (err || !/REG_SZ\s+(Electron|GitHub, Inc\.)\s*$/m.test(String(out))) return
      execFile('reg', ['delete', MUI_CACHE, '/v', value, '/f'], { windowsHide: true }, () => {})
    })
  }
}
