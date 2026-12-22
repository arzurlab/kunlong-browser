import { app, type ProxyConfig } from 'electron'
import { execFile } from 'child_process'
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

export type LinuxPackageFormat = 'deb' | 'rpm' | 'pacman'

export function linuxUpdateUnsupportedReason(env: NodeJS.ProcessEnv = process.env): string | null {
  if (env.SNAP) return 'Snap keeps this app up to date'
  if (env.FLATPAK_ID) return 'Flatpak keeps this app up to date'
  return null
}

export function selectLinuxUpdateAsset(
  files: UpdateAsset[],
  format: LinuxPackageFormat,
  arch: 'x64' | 'arm64'
): UpdateAsset | null {
  const ext = `.${format}`
  const pkgs = files.filter((f) => {
    const name = path.basename(f.url)
    return name.endsWith(ext) && !f.url.includes('..')
  })
  if (pkgs.length === 0) return null

  const archTokens = arch === 'arm64' ? ['arm64', 'aarch64'] : ['amd64', 'x86_64', 'x64']
  const matchesArch = (f: UpdateAsset) =>
    archTokens.some((token) => new RegExp(`(^|[-_.])${token}([-_.]|$)`, 'i').test(path.basename(f.url, ext)))

  return pkgs.find(matchesArch) ?? null
}

export function buildLinuxInstallCommand(
  pkgPath: string,
  format: LinuxPackageFormat
): { cmd: string; args: string[] } {
  if (format === 'deb') {
    return {
      cmd: '/bin/sh',
      args: [
        '-c',
        'dpkg -i "$1" || { command -v apt-get >/dev/null 2>&1 && apt-get install -y -f; }',
        'kunlong-updater',
        pkgPath
      ]
    }
  }
  if (format === 'rpm') {
    return {
      cmd: '/bin/sh',
      args: [
        '-c',
        'if command -v dnf >/dev/null 2>&1; then dnf install -y "$1"; else rpm -Uvh --replacepkgs "$1"; fi',
        'kunlong-updater',
        pkgPath
      ]
    }
  }
  return {
    cmd: 'pacman',
    args: ['-U', '--noconfirm', pkgPath]
  }
}

interface StagedLinuxMetadata {
  version: string
  sha512: string
  fileName: string
  format: LinuxPackageFormat
}

export class LinuxPackageUpdater {
  private readonly callbacks: UpdaterCallbacks
  private readonly getProxyConfig: () => ProxyConfig
  private readonly repoConfig: AppUpdateRepoConfig
  private stagedPkgPath: string | null = null
  private stagedFormat: LinuxPackageFormat | null = null
  private active = false

  constructor(callbacks: UpdaterCallbacks, getProxyConfig: () => ProxyConfig) {
    this.callbacks = callbacks
    this.getProxyConfig = getProxyConfig
    this.repoConfig = loadAppUpdateRepoConfig(process.resourcesPath)
  }

  private detectArch(): 'x64' | 'arm64' {
    return process.arch === 'arm64' ? 'arm64' : 'x64'
  }

  private async detectPackageFormat(): Promise<LinuxPackageFormat | null> {
    const execPath = process.execPath
    const checks: Array<{ cmd: string; args: string[]; format: LinuxPackageFormat }> = [
      { cmd: 'dpkg-query', args: ['-S', execPath], format: 'deb' },
      { cmd: 'rpm', args: ['-qf', execPath], format: 'rpm' },
      { cmd: 'pacman', args: ['-Qo', execPath], format: 'pacman' }
    ]
    for (const c of checks) {
      try {
        await execFileAsync(c.cmd, c.args)
        return c.format
      } catch {}
    }
    if (fs.existsSync('/usr/bin/dpkg')) return 'deb'
    if (fs.existsSync('/usr/bin/rpm')) return 'rpm'
    if (fs.existsSync('/usr/bin/pacman')) return 'pacman'
    return null
  }

  private async verifyPackageArchive(pkgPath: string, format: LinuxPackageFormat): Promise<void> {
    if (format === 'deb') {
      await execFileAsync('dpkg-deb', ['--info', pkgPath])
    } else if (format === 'rpm') {
      await execFileAsync('rpm', ['-qp', pkgPath])
    } else {
      await execFileAsync('tar', ['-tf', pkgPath, '.PKGINFO'])
    }
  }

  private isAlreadyStaged(version: string, sha512: string, format: LinuxPackageFormat): string | null {
    try {
      const pendingDir = getPendingUpdateDir()
      const metaPath = path.join(pendingDir, 'staged', 'metadata.json')
      if (!fs.existsSync(metaPath)) return null
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as StagedLinuxMetadata
      const pkgPath = path.join(pendingDir, 'staged', meta.fileName)
      if (meta.version === version && meta.sha512 === sha512 && meta.format === format && fs.existsSync(pkgPath)) {
        return pkgPath
      }
    } catch {}
    return null
  }

  public async checkAndDownload(autoDownload: boolean): Promise<void> {
    if (this.active) return
    this.active = true
    try {
      this.callbacks.onChecking()
      const format = await this.detectPackageFormat()
      if (!format) {
        this.callbacks.onUpdateNotAvailable()
        return
      }

      const updaterSession = await getUpdaterSession('kunlong-linux-updater', this.getProxyConfig())
      const manifest = await fetchReleaseManifest(updaterSession, this.repoConfig, 'latest-linux.yml')

      if (!isRemoteVersionNewer(manifest.version, app.getVersion())) {
        this.callbacks.onUpdateNotAvailable()
        return
      }

      const asset = selectLinuxUpdateAsset(manifest.files, format, this.detectArch())
      if (!asset) {
        this.callbacks.onUpdateNotAvailable()
        return
      }

      this.callbacks.onUpdateAvailable(manifest.version)
      if (!autoDownload) return

      const existing = this.isAlreadyStaged(manifest.version, asset.sha512.trim(), format)
      if (existing) {
        try {
          await this.verifyPackageArchive(existing, format)
          this.stagedPkgPath = existing
          this.stagedFormat = format
          this.callbacks.onUpdateDownloaded(manifest.version)
          return
        } catch {}
      }

      const pendingDir = getPendingUpdateDir()
      const stagedDir = path.join(pendingDir, 'staged')
      fs.rmSync(pendingDir, { recursive: true, force: true })
      fs.mkdirSync(stagedDir, { recursive: true })

      const fileName = path.basename(asset.url)
      const pkgPath = path.join(stagedDir, fileName)
      await downloadVerifiedAsset({
        updaterSession,
        repoConfig: this.repoConfig,
        version: manifest.version,
        asset,
        destPath: pkgPath,
        onProgress: this.callbacks.onDownloadProgress
      })

      await this.verifyPackageArchive(pkgPath, format)
      const meta: StagedLinuxMetadata = {
        version: manifest.version,
        sha512: asset.sha512.trim(),
        fileName,
        format
      }
      fs.writeFileSync(path.join(stagedDir, 'metadata.json'), JSON.stringify(meta), 'utf8')
      this.stagedPkgPath = pkgPath
      this.stagedFormat = format
      this.callbacks.onUpdateDownloaded(manifest.version)
    } catch (err: any) {
      this.callbacks.onError(err instanceof Error ? err : new Error(String(err)))
    } finally {
      this.active = false
    }
  }

  public isReady(): boolean {
    return !!this.stagedPkgPath && !!this.stagedFormat && fs.existsSync(this.stagedPkgPath)
  }

  /** Installs the verified package via pkexec (unless root) and schedules relaunch. */
  public async installAndRelaunch(): Promise<boolean> {
    if (!this.isReady()) return false
    const pkgPath = this.stagedPkgPath!
    const format = this.stagedFormat!
    const { cmd, args } = buildLinuxInstallCommand(pkgPath, format)

    try {
      const isRoot = typeof process.getuid === 'function' && process.getuid() === 0
      if (isRoot) {
        await execFileAsync(cmd, args)
      } else {
        const pkexec = fs.existsSync('/usr/bin/pkexec') ? '/usr/bin/pkexec' : 'pkexec'
        await execFileAsync(pkexec, [cmd, ...args])
      }
    } catch {
      return false
    }

    try {
      fs.rmSync(getPendingUpdateDir(), { recursive: true, force: true })
    } catch {}
    app.relaunch()
    return true
  }
}
