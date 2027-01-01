import { app, BrowserWindow, nativeTheme, session, type IpcMain } from 'electron'
import { getPersistentTabSessions } from '../sessions'
import { PRIVATE_PARTITION } from '../privacy/types'
import { applySpellcheck } from '../essentials/spellcheck'
import { safeBrowsing } from '../essentials/safeBrowsing'
import type { UpdateSettingsData } from '../../src/types/api'
import { localStorageService } from '../storage/localStorage'
import { getAppPaths } from '../storage/paths'
import { themeManager } from '../theme/themeManager'
import { applyAppIcon, refreshLinuxLauncherIcons } from '../resources'
import { syncMacFinderIcon } from '../mac/finderIcon'
import { refreshWindowsTaskbarIcon } from '../windows/taskbar'
import { secureHandle, Schemas } from '../security'

export async function syncSearchEngineCookies(_isDark: boolean): Promise<void> {
  const ses = session.defaultSession
  if (!ses) return

  try {
    const ytCookies = await ses.cookies.get({ domain: '.youtube.com', name: 'PREF' })
    for (const c of ytCookies) {
      if (c.value && c.value.includes('Asia.Bangkok')) {
        await ses.cookies.remove('https://www.youtube.com', 'PREF')
      }
    }
  } catch {}

  try {
    await ses.cookies.remove('https://www.tradingview.com', 'theme')
  } catch {}
}

export function applyNativeTheme(theme: string | undefined): void {
  if (!theme) return
  if (theme === 'light') {
    nativeTheme.themeSource = 'light'
  } else if (theme === 'dark') {
    nativeTheme.themeSource = 'dark'
  } else {
    nativeTheme.themeSource = 'system'
  }

  const isDark = nativeTheme.shouldUseDarkColors
  syncSearchEngineCookies(isDark).catch(() => {})
}

export function register(ipcMain: IpcMain): void {
  // Get settings
  secureHandle(ipcMain, 'settings:get', null, async () => {
    return localStorageService.getSettings()
  })

  // Update settings
  secureHandle(ipcMain, 'settings:update', Schemas.settingsUpdate, async (event, input: UpdateSettingsData) => {
    // Known settings only. A new download folder comes from the system folder picker
    // (downloads:select-directory); here it can only be kept or reset.
    const data = Schemas.settingsUpdate.parse(input) as UpdateSettingsData
    if (data.downloadPath && data.downloadPath !== localStorageService.getSettings().downloadPath) delete data.downloadPath
    if (data.theme || data.accentPreset || data.webColorScheme) {
      themeManager.setTheme({
        ...(data.theme ? { mode: data.theme as any } : {}),
        ...(data.accentPreset ? { accent: data.accentPreset } : {}),
        ...(data.webColorScheme ? { webColorScheme: data.webColorScheme } : {})
      })
    } else if (data.theme) {
      applyNativeTheme(data.theme)
    }
    const updated = localStorageService.updateSettings(data)
    if (data.spellcheck !== undefined || data.spellcheckLanguages !== undefined) {
      for (const ses of [...getPersistentTabSessions(), session.fromPartition(PRIVATE_PARTITION)]) applySpellcheck(ses, updated)
    }
    if (data.safeBrowsing) void safeBrowsing.refresh()
    if (data.appIcon !== undefined) {
      try {
        const paths = getAppPaths()
        const releaseAppId = paths.channelMeta.appId
        const releaseName = paths.channelMeta.displayName
        const appId = app.isPackaged ? releaseAppId : `${releaseAppId}.dev`
        const displayName = app.isPackaged ? releaseName : `${releaseName} (development)`
        const icon = applyAppIcon(updated.appIcon, { appId, displayName })
        void syncMacFinderIcon(icon).catch(error => {
          console.warn('[AppIcon] Could not update Finder icon:', error)
          if (!event.sender.isDestroyed() && localStorageService.getSettings().appIcon === icon) {
            event.sender.send('settings:finderIconFailed')
          }
        })
        refreshLinuxLauncherIcons()
        refreshWindowsTaskbarIcon(releaseAppId, releaseName)
      } catch (err) {
        applyAppIcon(updated.appIcon)
        console.warn('[Settings] Failed to refresh taskbar icon:', err)
      }
    }
    // Other windows show the same settings
    for (const win of BrowserWindow.getAllWindows()) {
      if (!win.isDestroyed() && win.webContents !== event.sender) win.webContents.send('settings:changed', updated)
    }
    return updated
  })
}
