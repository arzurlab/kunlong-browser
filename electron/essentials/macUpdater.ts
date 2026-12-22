import { app, type ProxyConfig } from 'electron'
import { execFile, spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import { promisify } from 'util'
import {
  downloadVerifiedAsset,
  fetchReleaseManifest,
  getPendingUpdateDir,
  getUpdaterSession,
  isRemoteVersionNewer,
  loadAppUpdateRepoConfig,
  type AppUpdateRepoConfig,
  type UpdateAsset,
  type UpdaterCallbacks
} from './updateFeed'

const execFileAsync = promisify(execFile)

export type { UpdateAsset as MacUpdateFile, ReleaseManifest as LatestMacManifest, AppUpdateRepoConfig, UpdaterCallbacks as MacUpdaterCallbacks } from './updateFeed'
export { compareSemver, isTrustedGitHubDownloadUrl, parseAppUpdateConfig, parseReleaseManifest as parseLatestMacYml } from './updateFeed'

/** Resolves `/Applications/Kunlong.app` from `.../Kunlong.app/Contents/MacOS/Kunlong`. */
export function resolveMacAppBundlePath(execPath: string): string | null {
  if (!execPath) return null
  const macosDir = path.dirname(execPath)
  const contentsDir = path.dirname(macosDir)
  const bundleDir = path.dirname(contentsDir)
  if (
    path.basename(macosDir) === 'MacOS' &&
    path.basename(contentsDir) === 'Contents' &&
    bundleDir.endsWith('.app')
  ) {
    return bundleDir
  }
  return null
}

/** Returns null when the Mac app is installed in a location that can be updated in place. */
export function macUpdateUnsupportedReason(appBundlePath: string | null): string | null {
  if (!appBundlePath) return 'Could not locate the Kunlong application bundle'
  if (appBundlePath.startsWith('/Volumes/') || appBundlePath.includes('/AppTranslocation/')) {
    return 'Move Kunlong to Applications to enable automatic updates'
  }
  return null
}

export function selectMacUpdateAsset(files: UpdateAsset[], arch: 'arm64' | 'x64'): UpdateAsset | null {
  const dmgs = files.filter((f) => {
    const name = path.basename(f.url)
    return name.endsWith('.dmg') && !f.url.includes('..')
  })
  if (dmgs.length === 0) return null

  const hasArch = (f: UpdateAsset, token: string) =>
    new RegExp(`(^|[-_.])${token}([-_.]|$)`, 'i').test(path.basename(f.url, '.dmg'))

  if (arch === 'arm64') {
    return (
      dmgs.find((f) => hasArch(f, 'arm64')) ??
      dmgs.find((f) => hasArch(f, 'universal')) ??
      null
    )
  }
  return (
    dmgs.find((f) => hasArch(f, 'x64')) ??
    dmgs.find((f) => hasArch(f, 'universal')) ??
    dmgs.find((f) => !hasArch(f, 'arm64')) ??
    null
  )
}

interface StagedMetadata {
  version: string
  sha512: string
  appName: string
}

const UPDATE_SWAP_SCRIPT = `
set -euo pipefail
target="$1"
staged="$2"
pid="$3"
restart="$4"
pending_dir="$5"

for _ in $(seq 1 300); do
  if ! kill -0 "$pid" 2>/dev/null; then
    break
  fi
  sleep 0.1
done

backup="\${target}.kunlong-backup-$$"
rm -rf "$backup"
mv "$target" "$backup"
if ! mv "$staged" "$target"; then
  mv "$backup" "$target" || true
  exit 1
fi
rm -rf "$backup" "$pending_dir" || true
xattr -cr "$target" 2>/dev/null || true

if [ "$restart" = "1" ]; then
  open -n "$target"
fi
`

export class MacDmgUpdater {
  private readonly callbacks: UpdaterCallbacks
  private readonly getProxyConfig: () => ProxyConfig
  private readonly appBundlePath: string
  private readonly repoConfig: AppUpdateRepoConfig
  private stagedAppPath: string | null = null
  private installTriggered = false
  private active = false

  constructor(callbacks: UpdaterCallbacks, getProxyConfig: () => ProxyConfig) {
    this.callbacks = callbacks
    this.getProxyConfig = getProxyConfig
    this.appBundlePath = resolveMacAppBundlePath(process.execPath) || ''
    this.repoConfig = loadAppUpdateRepoConfig(process.resourcesPath)
  }

  private async verifyCodesignAndTeam(candidateAppPath: string): Promise<void> {
    await execFileAsync('codesign', ['--verify', '--deep', '--strict', candidateAppPath])

    const readTeamId = async (target: string): Promise<string | null> => {
      try {
        const { stderr, stdout } = await execFileAsync('codesign', ['-dv', target])
        const out = `${stdout}\n${stderr}`
        const m = /^TeamIdentifier=(.+)$/m.exec(out)
        const val = m?.[1]?.trim()
        return val && val !== 'not set' ? val : null
      } catch {
        return null
      }
    }

    const currentTeam = await readTeamId(this.appBundlePath)
    if (currentTeam) {
      const nextTeam = await readTeamId(candidateAppPath)
      if (nextTeam !== currentTeam) {
        throw new Error('The update code signature team does not match the installed app')
      }
    }
  }

  private isAlreadyStaged(version: string, sha512: string): string | null {
    try {
      const pendingDir = getPendingUpdateDir()
      const metaPath = path.join(pendingDir, 'staged', 'metadata.json')
      if (!fs.existsSync(metaPath)) return null
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as StagedMetadata
      const appPath = path.join(pendingDir, 'staged', meta.appName)
      if (meta.version === version && meta.sha512 === sha512 && fs.existsSync(appPath)) {
        return appPath
      }
    } catch {}
    return null
  }

  private detectArch(): 'arm64' | 'x64' {
    return process.arch === 'arm64' || app.runningUnderARM64Translation ? 'arm64' : 'x64'
  }

  public async checkAndDownload(autoDownload: boolean): Promise<void> {
    if (this.active) return
    this.active = true
    try {
      this.callbacks.onChecking()
      const updaterSession = await getUpdaterSession('kunlong-mac-updater', this.getProxyConfig())
      const manifest = await fetchReleaseManifest(updaterSession, this.repoConfig, 'latest-mac.yml')

      if (!isRemoteVersionNewer(manifest.version, app.getVersion())) {
        this.callbacks.onUpdateNotAvailable()
        return
      }

      const asset = selectMacUpdateAsset(manifest.files, this.detectArch())
      if (!asset) {
        this.callbacks.onUpdateNotAvailable()
        return
      }

      this.callbacks.onUpdateAvailable(manifest.version)
      if (!autoDownload) return

      const existingStaged = this.isAlreadyStaged(manifest.version, asset.sha512)
      if (existingStaged) {
        try {
          await this.verifyCodesignAndTeam(existingStaged)
          this.stagedAppPath = existingStaged
          this.callbacks.onUpdateDownloaded(manifest.version)
          return
        } catch {
          // Staged copy failed verification; re-download cleanly
        }
      }

      await this.downloadAndStage(updaterSession, manifest.version, asset)
      this.callbacks.onUpdateDownloaded(manifest.version)
    } catch (err: any) {
      this.callbacks.onError(err instanceof Error ? err : new Error(String(err)))
    } finally {
      this.active = false
    }
  }

  private async downloadAndStage(
    updaterSession: Electron.Session,
    version: string,
    asset: UpdateAsset
  ): Promise<void> {
    const pendingDir = getPendingUpdateDir()
    fs.rmSync(pendingDir, { recursive: true, force: true })
    fs.mkdirSync(pendingDir, { recursive: true })

    const dmgPath = path.join(pendingDir, path.basename(asset.url))
    await downloadVerifiedAsset({
      updaterSession,
      repoConfig: this.repoConfig,
      version,
      asset,
      destPath: dmgPath,
      onProgress: this.callbacks.onDownloadProgress
    })

    const mntDir = path.join(pendingDir, 'mnt')
    const stagedDir = path.join(pendingDir, 'staged')
    const stagedTmpDir = path.join(pendingDir, 'staged-tmp')
    fs.mkdirSync(mntDir, { recursive: true })
    fs.mkdirSync(stagedTmpDir, { recursive: true })

    let attached = false
    try {
      await execFileAsync('hdiutil', ['attach', dmgPath, '-nobrowse', '-readonly', '-mountpoint', mntDir])
      attached = true

      const appName = path.basename(this.appBundlePath)
      let srcApp = path.join(mntDir, appName)
      if (!fs.existsSync(srcApp)) {
        const entry = fs.readdirSync(mntDir).find((n) => n.endsWith('.app'))
        if (!entry) throw new Error('Application bundle not found inside downloaded DMG')
        srcApp = path.join(mntDir, entry)
      }

      const stagedAppName = path.basename(srcApp)
      const stagedTmpApp = path.join(stagedTmpDir, stagedAppName)
      await execFileAsync('ditto', [srcApp, stagedTmpApp])

      try {
        await execFileAsync('xattr', ['-cr', stagedTmpApp])
      } catch {}
      await this.verifyCodesignAndTeam(stagedTmpApp)

      fs.rmSync(stagedDir, { recursive: true, force: true })
      fs.renameSync(stagedTmpDir, stagedDir)
      const finalStagedApp = path.join(stagedDir, stagedAppName)
      const meta: StagedMetadata = { version, sha512: asset.sha512.trim(), appName: stagedAppName }
      fs.writeFileSync(path.join(stagedDir, 'metadata.json'), JSON.stringify(meta), 'utf8')
      this.stagedAppPath = finalStagedApp
    } finally {
      if (attached) {
        await execFileAsync('hdiutil', ['detach', mntDir, '-quiet']).catch(() =>
          execFileAsync('hdiutil', ['detach', mntDir, '-force', '-quiet']).catch(() => {})
        )
      }
      fs.rmSync(mntDir, { recursive: true, force: true })
      fs.rmSync(stagedTmpDir, { recursive: true, force: true })
      fs.rmSync(dmgPath, { force: true })
    }
  }

  private canWriteTarget(): boolean {
    try {
      fs.accessSync(path.dirname(this.appBundlePath), fs.constants.W_OK)
      fs.accessSync(this.appBundlePath, fs.constants.W_OK)
      return true
    } catch {
      return false
    }
  }

  public isReady(): boolean {
    return !!this.stagedAppPath && fs.existsSync(this.stagedAppPath) && !!this.appBundlePath
  }

  public hasTriggeredInstall(): boolean {
    return this.installTriggered
  }

  /** Spawns a detached swap helper that replaces the app bundle once this process exits. */
  public async spawnSwapHelper(restart: boolean): Promise<boolean> {
    if (!this.isReady() || this.installTriggered) return false
    const staged = this.stagedAppPath!
    const target = this.appBundlePath
    const pendingDir = getPendingUpdateDir()

    if (!this.canWriteTarget()) {
      if (!restart) return false
      this.installTriggered = true
      try {
        const scriptPath = path.join(pendingDir, 'apply-update.sh')
        fs.writeFileSync(scriptPath, `#!/bin/bash\n${UPDATE_SWAP_SCRIPT}`, { mode: 0o700 })
        const q = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`
        const shellCmd = `${q(scriptPath)} ${q(target)} ${q(staged)} ${process.pid} 1 ${q(pendingDir)} >/dev/null 2>&1 &`
        const appleScript = `do shell script ${JSON.stringify(shellCmd)} with administrator privileges`
        await execFileAsync('osascript', ['-e', appleScript])
        return true
      } catch {
        this.installTriggered = false
        return false
      }
    }

    this.installTriggered = true
    const child = spawn(
      '/bin/bash',
      ['-c', UPDATE_SWAP_SCRIPT, 'kunlong-updater', target, staged, String(process.pid), restart ? '1' : '0', pendingDir],
      { detached: true, stdio: 'ignore' }
    )
    child.unref()
    return true
  }
}
