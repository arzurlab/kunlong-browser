import { BrowserWindow, type IpcMain } from 'electron'
import { privacyEngine } from '../privacy/privacyEngine'
import { privacyPinService, type PrivacyPinStatus } from '../privacy/privacyPin'
import type { PrivacyShieldPrefs, StorageClearTarget } from '../privacy/types'
import { secureHandle, Schemas } from '../security'

function broadcastPinStatus(status: PrivacyPinStatus): void {
  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed()) {
      win.webContents.send('privacy:pin-changed', status)
    }
  }
}

export function register(ipcMain: IpcMain): void {
  secureHandle(ipcMain, 'privacy:get-state', null, async () => {
    return {
      prefs: privacyEngine.getPrefs(),
      masterStatus: privacyEngine.getMasterStatus(),
      stats: privacyEngine.getStats()
    }
  })

  secureHandle(ipcMain, 'privacy:update-prefs', Schemas.privacyUpdatePrefs, async (_, updates: Partial<PrivacyShieldPrefs>) => {
    const prefs = privacyEngine.updatePrefs(updates)
    return {
      prefs,
      masterStatus: privacyEngine.getMasterStatus(),
      stats: privacyEngine.getStats()
    }
  })

  secureHandle(ipcMain, 'privacy:get-site-status', Schemas.privacyTargetUrl, async (_, url: string) => {
    return privacyEngine.getSiteStatus(url)
  })

  secureHandle(ipcMain, 'privacy:toggle-site-shield', Schemas.privacyToggleOrigin, async (_, origin: string) => {
    return privacyEngine.toggleSiteShield(origin)
  })

  secureHandle(ipcMain, 'privacy:get-stats', null, async () => {
    return privacyEngine.getStats()
  })

  secureHandle(ipcMain, 'privacy:test-proxy', null, async () => {
    return privacyEngine.testProxy()
  })

  secureHandle(ipcMain, 'privacy:clear-browsing-data', null, async () => {
    return privacyEngine.clearBrowsingData()
  })

  secureHandle(ipcMain, 'privacy:get-storage-usage', null, async () => {
    return privacyEngine.getStorageUsage()
  })

  secureHandle(
    ipcMain,
    'privacy:clear-storage',
    Schemas.privacyClearStorage,
    async (_, payload: { targets: StorageClearTarget[] }) => {
      return privacyEngine.clearStorage(payload.targets)
    }
  )

  // Step-Away Browser Blur PIN lock
  secureHandle(ipcMain, 'privacy:pin-status', null, async () => {
    return privacyPinService.getStatus()
  })

  secureHandle(ipcMain, 'privacy:pin-set', Schemas.privacyPinSet, async (_, payload: { pin: string }) => {
    const res = privacyPinService.setInitialPin(payload.pin)
    if (res.ok) broadcastPinStatus(res.status)
    return res
  })

  secureHandle(ipcMain, 'privacy:pin-verify', Schemas.privacyPinVerify, async (_, payload: { pin: string }) => {
    return privacyPinService.verifyPin(payload.pin)
  })

  secureHandle(ipcMain, 'privacy:pin-set-enabled', Schemas.privacyPinSetEnabled, async (_, payload: { enabled: boolean; pin?: string }) => {
    const res = privacyPinService.setEnabled(payload.enabled, payload.pin)
    if (res.ok) broadcastPinStatus(res.status)
    return res
  })

  secureHandle(ipcMain, 'privacy:pin-change', Schemas.privacyPinChange, async (_, payload: { oldPin: string; newPin: string }) => {
    const res = privacyPinService.changePin(payload.oldPin, payload.newPin)
    if (res.ok) broadcastPinStatus(res.status)
    return res
  })

  secureHandle(ipcMain, 'privacy:pin-remove', Schemas.privacyPinRemove, async (_, payload: { pin: string }) => {
    const res = privacyPinService.removePin(payload.pin)
    if (res.ok) broadcastPinStatus(res.status)
    return res
  })
}
