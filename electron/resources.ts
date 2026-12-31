import { app, BrowserWindow, nativeImage, type NativeImage } from 'electron'
import path from 'path'
import fs from 'fs'
import { APP_ICON_META, DEFAULT_APP_ICON, resolveAppIcon, type AppIconId } from '../shared/appIcons'
import { updateLinuxLaunchers } from './linux/launcherIcons'

let currentAppIcon: AppIconId = DEFAULT_APP_ICON
const nativeIconCache = new Map<string, NativeImage>()

/**
 * Windows Shell (.lnk shortcuts, JumpList, taskbar) cannot read files packed inside app.asar.
 * Only paths outside app.asar (or inside app.asar.unpacked) are real files on disk.
 */
function isRealDiskPath(filePath: string): boolean {
  const normalized = path.normalize(filePath)
  const insideAsar =
    normalized.includes(`${path.sep}app.asar${path.sep}`) ||
    normalized.endsWith(`${path.sep}app.asar`)
  return !insideAsar
}

function existsOnRealDisk(filePath: string): boolean {
  return isRealDiskPath(filePath) && fs.existsSync(filePath)
}

/**
 * Returns the currently active app icon id used by the main process.
 */
export function getActiveAppIcon(): AppIconId {
  return currentAppIcon
}

/**
 * Resolves a resource file from resources/app-icons/<name>.<ext> across dev and packaged builds.
 * Prefers real unpacked files on disk (outside app.asar) so OS APIs can read them.
 */
function findAppIconAsset(
  iconId: AppIconId,
  ext: 'ico' | 'png',
  requireRealDisk = false,
  subdir?: string
): string | null {
  const meta = APP_ICON_META[iconId]
  const fileName = `${meta.file}.${ext}`
  const segments = subdir ? ['app-icons', subdir, fileName] : ['app-icons', fileName]
  const devSegments = subdir ? ['resources', 'app-icons', subdir, fileName] : ['resources', 'app-icons', fileName]
  const candidates = [
    // Packaged extraResources: <install>/resources/app-icons/[subdir/]<file>
    path.join(process.resourcesPath, ...segments),
    // Development: <repo>/resources/app-icons/[subdir/]<file>
    path.join(process.cwd(), ...devSegments),
    path.join(app.isPackaged ? process.resourcesPath : process.cwd(), ...devSegments),
    path.join(process.resourcesPath, ...devSegments),
    path.join(__dirname, '../..', ...devSegments),
    path.join(__dirname, '..', ...devSegments)
  ]

  for (const candidate of candidates) {
    if (requireRealDisk ? existsOnRealDisk(candidate) : fs.existsSync(candidate)) {
      return candidate
    }
  }

  return null
}

/**
 * Resolves the macOS HIG-padded Dock icon (824x824 body on 1024x1024 grid) for the selected app icon.
 * Returns null if the pre-padded asset is missing so the Dock falls back to the padded build/icon.icns
 * instead of rendering an oversized full-bleed PNG.
 */
export function getMacDockIconPath(iconId?: AppIconId): string | null {
  const target = resolveAppIcon(iconId ?? currentAppIcon)
  return findAppIconAsset(target, 'png', true, 'mac') ?? findAppIconAsset(target, 'png', false, 'mac')
}

/**
 * Resolves the Windows .ico or platform native icon accurately in development (process.cwd())
 * and packaged builds (process.resourcesPath). Always prefers real disk files (outside app.asar)
 * so Windows Start Menu shortcuts and JumpLists never render a blank white icon.
 */
export function getAppIconPath(iconId?: AppIconId): string {
  const target = resolveAppIcon(iconId ?? currentAppIcon)
  const isWin = process.platform === 'win32'
  const isMac = process.platform === 'darwin'

  if (isWin) {
    const selectedIco = findAppIconAsset(target, 'ico', true)
    if (selectedIco) return selectedIco
  }

  const selectedPng = findAppIconAsset(target, 'png', true)
  if (selectedPng) return selectedPng

  const candidates: string[] = []

  if (isWin) {
    candidates.push(
      path.join(process.cwd(), 'build', 'icon.ico'),
      path.join(process.cwd(), 'resources', 'icon.ico'),
      path.join(process.resourcesPath, 'icon.ico'),
      path.join(process.resourcesPath, 'resources', 'icon.ico'),
      path.join(process.resourcesPath, 'build', 'icon.ico'),
      path.join(__dirname, '../../build/icon.ico'),
      path.join(__dirname, '../build/icon.ico')
    )
  } else if (isMac) {
    candidates.push(
      path.join(process.cwd(), 'build', 'icon.icns'),
      path.join(process.resourcesPath, 'icon.icns'),
      path.join(process.resourcesPath, 'build', 'icon.icns')
    )
  }

  // Cross-platform fallbacks
  candidates.push(
    path.join(process.resourcesPath, 'bright-vibe-logo.png'),
    path.join(process.cwd(), 'resources', 'bright-vibe-logo.png'),
    path.join(process.resourcesPath, 'browser-logo.png'),
    path.join(process.cwd(), 'resources', 'browser-logo.png'),
    path.join(process.cwd(), 'build', 'icon.png'),
    path.join(process.cwd(), 'resources', 'icon.png')
  )

  for (const candidate of candidates) {
    if (existsOnRealDisk(candidate)) {
      return candidate
    }
  }

  // On Windows packaged builds, the executable itself embeds the app icon;
  // returning an app.asar path would break Start Menu shortcuts & taskbar icons.
  if (isWin && app.isPackaged) {
    return process.execPath
  }

  return path.join(process.cwd(), 'resources', 'bright-vibe-logo.png')
}

/**
 * Loads the application icon as a cached NativeImage preserving multi-resolution mipmaps (16px to 256px).
 */
export function getAppNativeIcon(iconId?: AppIconId): NativeImage {
  const target = resolveAppIcon(iconId ?? currentAppIcon)
  const iconPath = getAppIconPath(target)
  const cached = nativeIconCache.get(iconPath)
  if (cached && !cached.isEmpty()) return cached

  const loaded = nativeImage.createFromPath(iconPath)
  if (!loaded.isEmpty()) {
    nativeIconCache.set(iconPath, loaded)
    return loaded
  }

  // If the real-disk path couldn't be decoded, try reading the icon from app.asar as a last resort
  const asarFallback = findAppIconAsset(target, process.platform === 'win32' ? 'ico' : 'png', false)
    ?? findAppIconAsset(target, 'png', false)
  if (asarFallback) {
    const fromAsar = nativeImage.createFromPath(asarFallback)
    if (!fromAsar.isEmpty()) {
      nativeIconCache.set(asarFallback, fromAsar)
      return fromAsar
    }
  }

  return loaded
}

/**
 * Resolves the selected app logo PNG accurately in development (process.cwd())
 * and packaged builds (process.resourcesPath). Defaults to bright-vibe.
 */
export function getBrowserLogoPath(iconId?: AppIconId): string {
  const target = resolveAppIcon(iconId ?? currentAppIcon)
  const selectedPng = findAppIconAsset(target, 'png', true) ?? findAppIconAsset(target, 'png', false)
  if (selectedPng) return selectedPng

  const candidates = [
    path.join(process.resourcesPath, 'bright-vibe-logo.png'),
    path.join(process.cwd(), 'resources', 'bright-vibe-logo.png'),
    path.join(app.isPackaged ? process.resourcesPath : process.cwd(), 'resources', 'bright-vibe-logo.png'),
    path.join(process.resourcesPath, 'browser-logo.png'),
    path.join(process.cwd(), 'resources', 'browser-logo.png'),
    path.join(app.isPackaged ? process.resourcesPath : process.cwd(), 'resources', 'browser-logo.png'),
    path.join(__dirname, '../../resources/browser-logo.png'),
    path.join(__dirname, '../resources/browser-logo.png'),
    path.join(process.cwd(), 'build', 'icon.png')
  ]

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate
    }
  }

  return path.join(process.cwd(), 'resources', 'bright-vibe-logo.png')
}

/** Refresh existing user-owned Linux desktop and menu entries on an explicit icon change. */
export function refreshLinuxLauncherIcons(): void {
  if (process.platform !== 'linux') return
  try {
    const data = process.env.XDG_DATA_HOME
    const home = app.getPath('home')
    const desktop = app.getPath('desktop')
    const appImage = app.isPackaged && process.env.APPIMAGE
    let icon = getAppIconPath()
    if (appImage) {
      // AppImage mount paths disappear on exit. Keep the selected PNG outside the mount.
      const folder = path.join(app.getPath('userData'), 'launcher-icons')
      fs.mkdirSync(folder, { recursive: true })
      const saved = path.join(folder, currentAppIcon + '.png')
      fs.copyFileSync(icon, saved)
      icon = saved
    }
    updateLinuxLaunchers({
      desktop: desktop === home ? '' : desktop,
      applications: path.join(data && path.isAbsolute(data) ? data : path.join(home, '.local/share'), 'applications'),
      executable: appImage || process.execPath,
      project: app.isPackaged ? undefined : app.getAppPath()
    }, icon)
  } catch (error) {
    console.warn('[AppIcon] Could not refresh Linux launchers:', error)
  }
}

// Windows uses the relaunch name and command as a pair for taskbar pins.
export function windowsAppDetails(appId: string, displayName: string, iconPath: string): Electron.AppDetailsOptions {
  return {
    appId,
    appIconPath: iconPath,
    appIconIndex: 0,
    relaunchCommand: app.isPackaged ? `"${process.execPath}"` : `"${process.execPath}" "${app.getAppPath()}"`,
    relaunchDisplayName: displayName
  }
}

/** Apply the selected icon to open windows and the macOS Dock. */
export function applyAppIcon(
  iconId?: AppIconId,
  windowsMeta?: { appId: string; displayName: string }
): AppIconId {
  const target = resolveAppIcon(iconId ?? currentAppIcon)
  currentAppIcon = target

  try {
    const iconPath = getAppIconPath(target)
    const icon = getAppNativeIcon(target)
    const realDiskIcon = existsOnRealDisk(iconPath) ? iconPath : null

    if (process.platform === 'darwin' && app.dock) {
      const dockPng = getMacDockIconPath(target)
      if (dockPng) {
        const dockIcon = nativeImage.createFromPath(dockPng)
        if (!dockIcon.isEmpty()) {
          app.dock.setIcon(dockIcon)
        }
      }
    }

    if (process.platform !== 'darwin') {
      for (const win of BrowserWindow.getAllWindows()) {
        if (win.isDestroyed()) continue
        if (process.platform === 'win32' && realDiskIcon) {
          win.setIcon(realDiskIcon)
          if (windowsMeta && !process.windowsStore) {
            win.setAppDetails(windowsAppDetails(windowsMeta.appId, windowsMeta.displayName, realDiskIcon))
          }
        } else if (!icon.isEmpty()) {
          win.setIcon(icon)
        }
      }
    }
  } catch (err) {
    console.warn('[AppIcon] Could not apply app icon to windows:', err)
  }

  return target
}
