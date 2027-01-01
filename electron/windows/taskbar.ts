import { app, BrowserWindow, shell } from 'electron'
import { execFile } from 'child_process'
import path from 'path'
import fs from 'fs'
import { getAppIconPath } from '../resources'
import { refreshShortcutImages } from './pinImages'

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
export function setupWindowsTaskbar(releaseAppId: string, releaseName: string, startup = true) {
  const pins: string[] = []
  const shortcuts: string[] = []
  // A development run has its own identity and shortcut: it must never take over the installed
  // browser's "Kunlong" entry in the Start menu
  const appId = app.isPackaged ? releaseAppId : `${releaseAppId}.dev`
  const displayName = app.isPackaged ? releaseName : `${releaseName} (development)`

  // Microsoft Store package: Windows creates the Start menu entry and taskbar identity itself
  if (process.platform !== 'win32' || process.windowsStore) return { pins, shortcuts }

  // Windows remembers an app's name from its first run. Versions before 0.1.6 were still called
  // "Electron" by "GitHub, Inc.", and the firewall and "Open with" kept showing that after updates.
  if (startup && app.isPackaged) forgetOldWindowsName()
  const iconPath = getShortcutIconPath()

  // 2. Ensure Start Menu shortcut exists with matching AppUserModelId and high-res icon.
  // Windows Taskbar Shell resolves the right-click Jumplist application header (name + icon)
  // strictly via registered Start Menu shortcuts associated with the active AppUserModelID.
  try {
    const programsPath = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs')
    if (fs.existsSync(programsPath)) {
      const shortcutPath = path.join(programsPath, `${displayName}.lnk`)
      if (fs.existsSync(shortcutPath)) {
        if (updateShortcutIcon(shortcutPath, appId, iconPath)) shortcuts.push(shortcutPath)
      } else if (startup) {
        const created = shell.writeShortcutLink(shortcutPath, 'create', {
          target: process.execPath,
          args: app.isPackaged ? '' : `"${app.getAppPath()}"`,
          cwd: app.isPackaged ? path.dirname(process.execPath) : app.getAppPath(),
          appUserModelId: appId,
          icon: iconPath,
          iconIndex: 0,
          description: displayName
        })
        if (created) shortcuts.push(shortcutPath)
      }
    }
  } catch (err) {
    console.warn('[Windows Taskbar] Failed to configure Start Menu shortcut:', err)
  }

  // 3. Update any pinned Windows Taskbar or Desktop .lnk shortcuts for this exact executable
  // in place so the new icon applies without unpinning or recreating shortcuts.
  updatePinnedTaskbarShortcuts(appId, iconPath, pins)
  shortcuts.push(...pins)
  if (startup && shortcuts.length) refreshShortcutImages(shortcuts)
  updateDesktopShortcuts(appId, iconPath)

  // 4. Populate Windows JumpList tasks for right-click context menu ("New Window", "New Incognito Window")
  try {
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
  return { pins, shortcuts }
}

const MUI_CACHE = 'HKCU\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\Shell\\MuiCache'

/**
 * Update an existing link for this executable without changing how it launches.
 */
function updateShortcutIcon(shortcutPath: string, appId: string, iconPath: string): boolean {
  const info = shell.readShortcutLink(shortcutPath)
  const normalize = (file: string) => path.normalize(file).toLowerCase()
  if (!info.target || normalize(info.target) !== normalize(process.execPath)) return false
  if (!app.isPackaged) {
    // Electron can be shared by multiple projects. Match the complete project argument.
    const arg = info.args?.match(/^(?:"([^"]+)"|(\S+))(?:\s|$)/)
    const project = arg?.[1] || arg?.[2]
    if (!project || normalize(path.resolve(info.cwd || '.', project)) !== normalize(app.getAppPath())) return false
    if (info.appUserModelId && info.appUserModelId !== appId) return false
  }
  if (info.icon && normalize(info.icon) === normalize(iconPath) && info.iconIndex === 0 && info.appUserModelId === appId) {
    return false
  }
  // Preserve custom names, arguments, working directories and launch options.
  const ok = shell.writeShortcutLink(shortcutPath, 'update', {
    target: info.target, appUserModelId: appId, icon: iconPath, iconIndex: 0
  })
  if (!ok) console.warn('[Windows Taskbar] Could not update shortcut icon:', shortcutPath)
  return ok
}

function updateMatchingShortcutsInDir(dir: string, appId: string, iconPath: string, changed?: string[]): number {
  let updated = 0
  if (!dir || !fs.existsSync(dir)) return 0

  for (const entry of fs.readdirSync(dir)) {
    if (!entry.toLowerCase().endsWith('.lnk')) continue
    const shortcutPath = path.join(dir, entry)
    try {
      if (updateShortcutIcon(shortcutPath, appId, iconPath)) {
        changed?.push(shortcutPath)
        updated++
      }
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
export function updatePinnedTaskbarShortcuts(appId: string, iconPath: string, changed?: string[]): number {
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
    return updateMatchingShortcutsInDir(pinnedDir, appId, iconPath, changed)
  } catch (err) {
    console.warn('[Windows Taskbar] Failed to update pinned taskbar shortcuts:', err)
    return 0
  }
}

/**
 * Updates any Desktop shortcut (.lnk) belonging to this exact executable so switching app icons
 * updates the desktop icon in place as well.
 */
export function updateDesktopShortcuts(appId: string, iconPath: string): number {
  if (process.platform !== 'win32' || process.windowsStore) return 0
  let updated = 0
  try {
    const dirs = [app.getPath('desktop')]
    const publicDesktop = process.env.PUBLIC ? path.join(process.env.PUBLIC, 'Desktop') : ''
    if (publicDesktop && !dirs.some((d) => d.toLowerCase() === publicDesktop.toLowerCase())) {
      dirs.push(publicDesktop)
    }
    for (const dir of dirs) {
      updated += updateMatchingShortcutsInDir(dir, appId, iconPath)
    }
  } catch (err) {
    console.warn('[Windows Taskbar] Failed to update desktop shortcuts:', err)
  }
  return updated
}

// Explorer caches the running group's first icon even after WM_SETICON and
// setAppDetails. Remove all running buttons together, then restore them on the
// next shell update. This leaves pinned links and window visibility alone.
export function refreshRunningButtons(windows: BrowserWindow[]): void {
  const removed: BrowserWindow[] = []
  for (const win of windows) {
    if (win.isDestroyed() || (!win.isVisible() && !win.isMinimized()) || !win.isFocusable()) continue
    try {
      win.setSkipTaskbar(true)
      removed.push(win)
    } catch (error) {
      console.warn('[Windows Taskbar] Could not refresh window button:', error)
    }
  }
  if (!removed.length) return
  setTimeout(() => {
    for (const win of removed) {
      if (win.isDestroyed()) continue
      try {
        win.setSkipTaskbar(false)
      } catch (error) {
        console.warn('[Windows Taskbar] Could not restore window button:', error)
      }
    }
  }, 180)
}

let refreshTimer: ReturnType<typeof setTimeout> | undefined

export function refreshWindowsTaskbarIcon(releaseAppId: string, releaseName: string): void {
  if (process.platform !== 'win32' || process.windowsStore) return
  const { pins, shortcuts } = setupWindowsTaskbar(releaseAppId, releaseName, false)
  // Explorer indexes the Start menu shortcut asynchronously. Rebuilding the
  // group immediately can cache the previous icon again. Coalesce quick picks.
  clearTimeout(refreshTimer)
  refreshTimer = setTimeout(() => {
    // Windows Search uses the Start menu link even when the app isn't pinned.
    if (!pins.length) refreshRunningButtons(BrowserWindow.getAllWindows())
    if (shortcuts.length) refreshShortcutImages(shortcuts)
    else execFile('ie4uinit.exe', ['-show'], { windowsHide: true }, () => {})
  }, 900)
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
