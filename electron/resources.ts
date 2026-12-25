import { app, BrowserWindow, nativeImage, type NativeImage } from 'electron'
import path from 'path'
import fs from 'fs'
import { APP_ICON_META, DEFAULT_APP_ICON, resolveAppIcon, type AppIconId } from '../shared/appIcons'

let currentAppIcon: AppIconId = DEFAULT_APP_ICON
const nativeIconCache = new Map<string, NativeImage>()

/**
 * Returns the currently active app icon id used by the main process.
 */
export function getActiveAppIcon(): AppIconId {
  return currentAppIcon
}

/**
 * Resolves a resource file from resources/app-icons/<name>.<ext> across dev and packaged builds.
 */
function findAppIconAsset(iconId: AppIconId, ext: 'ico' | 'png'): string | null {
  const meta = APP_ICON_META[iconId]
  const fileName = `${meta.file}.${ext}`
  const candidates = [
    path.join(app.isPackaged ? process.resourcesPath : process.cwd(), 'resources', 'app-icons', fileName),
    path.join(process.resourcesPath, 'app-icons', fileName),
    path.join(process.resourcesPath, 'resources', 'app-icons', fileName),
    path.join(process.cwd(), 'resources', 'app-icons', fileName),
    path.join(__dirname, '../../resources/app-icons', fileName),
    path.join(__dirname, '../resources/app-icons', fileName)
  ]

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate
    }
  }

  return null
}

/**
 * Resolves the Windows .ico or platform native icon accurately in development (process.cwd())
 * and packaged builds (process.resourcesPath).
 */
export function getAppIconPath(iconId?: AppIconId): string {
  const target = resolveAppIcon(iconId ?? currentAppIcon)
  const isWin = process.platform === 'win32'
  const isMac = process.platform === 'darwin'

  if (isWin) {
    const selectedIco = findAppIconAsset(target, 'ico')
    if (selectedIco) return selectedIco
  }

  const selectedPng = findAppIconAsset(target, 'png')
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
    path.join(app.isPackaged ? process.resourcesPath : process.cwd(), 'resources', 'bright-vibe-logo.png'),
    path.join(process.cwd(), 'resources', 'bright-vibe-logo.png'),
    path.join(app.isPackaged ? process.resourcesPath : process.cwd(), 'resources', 'browser-logo.png'),
    path.join(process.resourcesPath, 'browser-logo.png'),
    path.join(process.resourcesPath, 'resources', 'browser-logo.png'),
    path.join(process.cwd(), 'resources', 'browser-logo.png'),
    path.join(process.cwd(), 'build', 'icon.png'),
    path.join(process.cwd(), 'resources', 'icon.png'),
    path.join(__dirname, '../../resources/browser-logo.png'),
    path.join(__dirname, '../resources/browser-logo.png')
  )

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate
    }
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
  }
  return loaded
}

/**
 * Resolves the selected app logo PNG accurately in development (process.cwd())
 * and packaged builds (process.resourcesPath). Defaults to bright-vibe.
 */
export function getBrowserLogoPath(iconId?: AppIconId): string {
  const target = resolveAppIcon(iconId ?? currentAppIcon)
  const selectedPng = findAppIconAsset(target, 'png')
  if (selectedPng) return selectedPng

  const candidates = [
    path.join(app.isPackaged ? process.resourcesPath : process.cwd(), 'resources', 'bright-vibe-logo.png'),
    path.join(process.cwd(), 'resources', 'bright-vibe-logo.png'),
    path.join(app.isPackaged ? process.resourcesPath : process.cwd(), 'resources', 'browser-logo.png'),
    path.join(process.resourcesPath, 'browser-logo.png'),
    path.join(process.resourcesPath, 'resources', 'browser-logo.png'),
    path.join(process.cwd(), 'resources', 'browser-logo.png'),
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

/**
 * Applies the selected app icon live to all open BrowserWindows and the macOS Dock.
 */
export function applyAppIcon(iconId?: AppIconId): AppIconId {
  const target = resolveAppIcon(iconId ?? currentAppIcon)
  currentAppIcon = target

  try {
    const icon = getAppNativeIcon(target)
    if (!icon.isEmpty()) {
      if (process.platform === 'darwin' && app.dock) {
        const dockPng = getBrowserLogoPath(target)
        const dockIcon = nativeImage.createFromPath(dockPng)
        app.dock.setIcon(dockIcon.isEmpty() ? icon : dockIcon)
      }
      if (process.platform !== 'darwin') {
        for (const win of BrowserWindow.getAllWindows()) {
          if (!win.isDestroyed()) {
            win.setIcon(icon)
          }
        }
      }
    }
  } catch (err) {
    console.warn('[AppIcon] Could not apply app icon to windows:', err)
  }

  return target
}
