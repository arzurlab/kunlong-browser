import { app, BrowserWindow } from 'electron'
import { autoUpdater } from 'electron-updater'
import { localStorageService } from '../storage/localStorage'
import { privacyEngine } from '../privacy/privacyEngine'
import { MacDmgUpdater, macUpdateUnsupportedReason, resolveMacAppBundlePath } from './macUpdater'
import { LinuxPackageUpdater, linuxUpdateUnsupportedReason } from './linuxUpdater'
import type { UpdaterCallbacks } from './updateFeed'
import type { UpdateState } from '../../src/types/essentials'

/**
 * Auto-update from the project's GitHub Releases (see "publish" in electron-builder.yml).
 * - Windows / Linux AppImage: electron-updater checks SHA-512 against latest*.yml before running.
 * - macOS: MacDmgUpdater fetches latest-mac.yml, verifies SHA-512 + codesign on the downloaded
 *   .dmg/.app, and swaps the bundle cleanly on restart (works with both ad-hoc & Developer ID builds).
 * - Linux (.deb/.rpm/.pacman): LinuxPackageUpdater fetches latest-linux.yml, verifies SHA-512 + package
 *   archive integrity, installs via pkexec on "Restart to update", and relaunches.
 * The Microsoft Store, Snap, Flatpak, dev, and portable builds don't update themselves here.
 */

const FIRST_CHECK_MS = 30_000
const CHECK_EVERY_MS = 6 * 3600_000

function unsupportedReason(): string | null {
  if (!app.isPackaged) return 'Development build'
  if (process.windowsStore) return 'The Microsoft Store keeps this app up to date'
  if (process.env.PORTABLE_EXECUTABLE_DIR) return 'The portable version does not update itself'
  if (process.platform === 'darwin') return macUpdateUnsupportedReason(resolveMacAppBundlePath(process.execPath))
  if (process.platform === 'linux' && !process.env.APPIMAGE) return linuxUpdateUnsupportedReason()
  return null
}

class UpdateService {
  private state: UpdateState = { phase: 'idle' }
  private readonly blocked = unsupportedReason()
  private macUpdater: MacDmgUpdater | null = null
  private linuxUpdater: LinuxPackageUpdater | null = null
  /** Asks about unsaved pages before restarting */
  public confirmQuit: () => Promise<boolean> = async () => true

  public init(): void {
    if (this.blocked) {
      this.state = { phase: 'unsupported', reason: this.blocked }
      return
    }
    const callbacks: UpdaterCallbacks = {
      onChecking: () => this.set({ phase: 'checking' }),
      onUpdateAvailable: (version) => this.set({ phase: 'available', version }),
      onUpdateNotAvailable: () => this.set({ phase: 'none', checkedAt: Date.now() }),
      onDownloadProgress: (percent) =>
        this.set({ phase: 'downloading', version: this.state.version, percent }),
      onUpdateDownloaded: (version) => this.set({ phase: 'ready', version }),
      onError: (err) => {
        console.warn('[Updater]', err?.message)
        this.set({ phase: 'error', error: this.describe(err), checkedAt: Date.now() })
      }
    }

    if (process.platform === 'darwin') {
      this.macUpdater = new MacDmgUpdater(callbacks, () => privacyEngine.getProxyConfig())
      app.once('will-quit', () => {
        if (this.macUpdater?.isReady() && !this.macUpdater.hasTriggeredInstall()) {
          void this.macUpdater.spawnSwapHelper(false)
        }
      })
    } else if (process.platform === 'linux' && !process.env.APPIMAGE) {
      this.linuxUpdater = new LinuxPackageUpdater(callbacks, () => privacyEngine.getProxyConfig())
    } else {
      autoUpdater.logger = null
      autoUpdater.autoDownload = true
      autoUpdater.autoInstallOnAppQuit = true
      autoUpdater.allowDowngrade = false
      autoUpdater.on('checking-for-update', callbacks.onChecking)
      autoUpdater.on('update-not-available', callbacks.onUpdateNotAvailable)
      autoUpdater.on('update-available', (i) => callbacks.onUpdateAvailable(i.version))
      autoUpdater.on('download-progress', (p) => callbacks.onDownloadProgress(Math.round(p.percent)))
      autoUpdater.on('update-downloaded', (i) => callbacks.onUpdateDownloaded(i.version))
      autoUpdater.on('error', callbacks.onError)
    }
    setTimeout(() => void this.autoCheck(), FIRST_CHECK_MS)
    setInterval(() => void this.autoCheck(), CHECK_EVERY_MS)
  }

  private describe(err: Error | undefined): string {
    const msg = err?.message || ''
    if (/404|latest.*\.yml/i.test(msg)) return 'No published update information was found.'
    if (/net::|ENOTFOUND|ECONN|ETIMEDOUT|fetch failed/i.test(msg)) return 'Could not reach the update server.'
    if (/code signature|not signed|signed|SHA-512|team/i.test(msg)) return 'The update failed verification, so it was not installed.'
    return 'The update check failed.'
  }

  private set(next: UpdateState): void {
    this.state = next
    for (const win of BrowserWindow.getAllWindows()) {
      if (!win.isDestroyed()) win.webContents.send('updates:state', next)
    }
  }

  private async autoCheck(): Promise<void> {
    if (localStorageService.getSettings().autoUpdate === false) return
    await this.check()
  }

  public getState(): UpdateState {
    return this.state
  }

  public async check(): Promise<UpdateState> {
    if (this.blocked || ['checking', 'available', 'downloading', 'ready'].includes(this.state.phase)) return this.state
    try {
      if (this.macUpdater) {
        await this.macUpdater.checkAndDownload(true)
      } else if (this.linuxUpdater) {
        await this.linuxUpdater.checkAndDownload(true)
      } else {
        // Updates go through the same proxy as the browser (Tor users must not expose their address)
        await autoUpdater.netSession.setProxy(privacyEngine.getProxyConfig())
        await autoUpdater.checkForUpdates()
      }
    } catch {
      // Reported through the 'error' event
    }
    return this.state
  }

  /** Restart into the downloaded update. Silent: no setup wizard, same folder and user as before. */
  public async install(): Promise<boolean> {
    if (this.state.phase !== 'ready' || !(await this.confirmQuit())) return false
    if (this.macUpdater) {
      const ok = await this.macUpdater.spawnSwapHelper(true)
      if (!ok) return false
      setImmediate(() => app.quit())
      return true
    }
    if (this.linuxUpdater) {
      const ok = await this.linuxUpdater.installAndRelaunch()
      if (!ok) return false
      setImmediate(() => app.quit())
      return true
    }
    setImmediate(() => autoUpdater.quitAndInstall(true, true))
    return true
  }
}

export const updateService = new UpdateService()
