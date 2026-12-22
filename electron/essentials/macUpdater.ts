import { app, session, type ProxyConfig } from 'electron'
import { execFile, spawn } from 'child_process'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { promisify } from 'util'

const execFileAsync = promisify(execFile)

export interface MacUpdateFile {
  url: string
  sha512: string
  size?: number
}

export interface LatestMacManifest {
  version: string
  files: MacUpdateFile[]
  releaseDate?: string
}

export interface AppUpdateRepoConfig {
  owner: string
  repo: string
}

export interface MacUpdaterCallbacks {
  onChecking: () => void
  onUpdateAvailable: (version: string) => void
  onUpdateNotAvailable: () => void
  onDownloadProgress: (percent: number) => void
  onUpdateDownloaded: (version: string) => void
  onError: (err: Error) => void
}

const DEFAULT_REPO: AppUpdateRepoConfig = { owner: 'arzurlab', repo: 'kunlong-browser' }
const ALLOWED_DOWNLOAD_HOSTS = new Set(['github.com', 'objects.githubusercontent.com', 'release-assets.githubusercontent.com'])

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

export function parseAppUpdateConfig(yml: string): AppUpdateRepoConfig {
  const owner = /^\s*owner:\s*['"]?([A-Za-z0-9_.-]+)['"]?\s*$/m.exec(yml)?.[1]
  const repo = /^\s*repo:\s*['"]?([A-Za-z0-9_.-]+)['"]?\s*$/m.exec(yml)?.[1]
  return {
    owner: owner || DEFAULT_REPO.owner,
    repo: repo || DEFAULT_REPO.repo
  }
}

function unquoteYaml(raw: string): string {
  const trimmed = raw.trim()
  if ((trimmed.startsWith("'") && trimmed.endsWith("'")) || (trimmed.startsWith('"') && trimmed.endsWith('"'))) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

/** Parses electron-builder's `latest-mac.yml` without adding a YAML dependency. */
export function parseLatestMacYml(yml: string): LatestMacManifest | null {
  const versionRaw = /^\s*version:\s*(.+)$/m.exec(yml)?.[1]
  if (!versionRaw) return null
  const version = unquoteYaml(versionRaw)
  if (!version) return null

  const releaseDateRaw = /^\s*releaseDate:\s*(.+)$/m.exec(yml)?.[1]
  const releaseDate = releaseDateRaw ? unquoteYaml(releaseDateRaw) : undefined

  const files: MacUpdateFile[] = []
  let inFiles = false
  let current: Partial<MacUpdateFile> | null = null

  for (const line of yml.split(/\r?\n/)) {
    if (/^\s*files:\s*$/.test(line)) {
      inFiles = true
      continue
    }
    if (inFiles && /^\S/.test(line) && line.trim() !== '') {
      if (current?.url && current?.sha512) files.push(current as MacUpdateFile)
      current = null
      inFiles = false
    }
    if (!inFiles) continue

    const urlItem = /^\s*-\s*url:\s*(.+)$/.exec(line)
    if (urlItem) {
      if (current?.url && current?.sha512) files.push(current as MacUpdateFile)
      current = { url: unquoteYaml(urlItem[1]) }
      continue
    }
    if (!current) continue
    const shaLine = /^\s*sha512:\s*(.+)$/.exec(line)
    if (shaLine) {
      current.sha512 = unquoteYaml(shaLine[1])
      continue
    }
    const sizeLine = /^\s*size:\s*(\d+)\s*$/.exec(line)
    if (sizeLine) {
      current.size = Number(sizeLine[1])
    }
  }
  if (current?.url && current?.sha512) files.push(current as MacUpdateFile)

  if (files.length === 0) {
    const topPath = /^\s*path:\s*(.+)$/m.exec(yml)?.[1]
    const topSha = /^\s*sha512:\s*(.+)$/m.exec(yml)?.[1]
    if (topPath && topSha) {
      files.push({ url: unquoteYaml(topPath), sha512: unquoteYaml(topSha) })
    }
  }

  return files.length > 0 ? { version, files, releaseDate } : null
}

interface ParsedSemver {
  major: number
  minor: number
  patch: number
  pre: string[]
}

function parseSemver(raw: string): ParsedSemver | null {
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/.exec(raw.trim())
  if (!m) return null
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
    pre: m[4] ? m[4].split('.') : []
  }
}

/** Returns > 0 if `a > b`, < 0 if `a < b`, 0 if equal (or invalid). */
export function compareSemver(a: string, b: string): number {
  const pa = parseSemver(a)
  const pb = parseSemver(b)
  if (!pa || !pb) return 0

  if (pa.major !== pb.major) return pa.major - pb.major
  if (pa.minor !== pb.minor) return pa.minor - pb.minor
  if (pa.patch !== pb.patch) return pa.patch - pb.patch

  if (pa.pre.length === 0 && pb.pre.length === 0) return 0
  if (pa.pre.length === 0) return 1
  if (pb.pre.length === 0) return -1

  const len = Math.max(pa.pre.length, pb.pre.length)
  for (let i = 0; i < len; i++) {
    const ia = pa.pre[i]
    const ib = pb.pre[i]
    if (ia === undefined) return -1
    if (ib === undefined) return 1
    const na = /^\d+$/.test(ia) ? Number(ia) : null
    const nb = /^\d+$/.test(ib) ? Number(ib) : null
    if (na !== null && nb !== null) {
      if (na !== nb) return na - nb
    } else if (na !== null) {
      return -1
    } else if (nb !== null) {
      return 1
    } else if (ia !== ib) {
      return ia < ib ? -1 : 1
    }
  }
  return 0
}

export function selectMacUpdateAsset(files: MacUpdateFile[], arch: 'arm64' | 'x64'): MacUpdateFile | null {
  const dmgs = files.filter((f) => {
    const name = path.basename(f.url)
    return name.endsWith('.dmg') && !f.url.includes('..')
  })
  if (dmgs.length === 0) return null

  const hasArch = (f: MacUpdateFile, token: string) =>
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

export function isTrustedGitHubDownloadUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol !== 'https:') return false
    const host = parsed.hostname.toLowerCase()
    return ALLOWED_DOWNLOAD_HOSTS.has(host) || host.endsWith('.githubusercontent.com')
  } catch {
    return false
  }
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
  private readonly callbacks: MacUpdaterCallbacks
  private readonly getProxyConfig: () => ProxyConfig
  private readonly appBundlePath: string
  private readonly repoConfig: AppUpdateRepoConfig
  private stagedAppPath: string | null = null
  private installTriggered = false
  private active = false

  constructor(callbacks: MacUpdaterCallbacks, getProxyConfig: () => ProxyConfig) {
    this.callbacks = callbacks
    this.getProxyConfig = getProxyConfig
    this.appBundlePath = resolveMacAppBundlePath(process.execPath) || ''
    this.repoConfig = this.loadRepoConfig()
  }

  private loadRepoConfig(): AppUpdateRepoConfig {
    try {
      const ymlPath = path.join(process.resourcesPath, 'app-update.yml')
      if (fs.existsSync(ymlPath)) {
        return parseAppUpdateConfig(fs.readFileSync(ymlPath, 'utf8'))
      }
    } catch {}
    return DEFAULT_REPO
  }

  private getPendingDir(): string {
    return path.join(app.getPath('userData'), 'pending-update')
  }

  private async getUpdaterSession(): Promise<Electron.Session> {
    const s = session.fromPartition('kunlong-mac-updater')
    await s.setProxy(this.getProxyConfig())
    return s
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
      const pendingDir = this.getPendingDir()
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
      const updaterSession = await this.getUpdaterSession()
      const manifestUrl = `https://github.com/${this.repoConfig.owner}/${this.repoConfig.repo}/releases/latest/download/latest-mac.yml`
      const manifestRes = await updaterSession.fetch(manifestUrl, { cache: 'no-store' })
      if (!manifestRes.ok) {
        throw new Error(`HTTP ${manifestRes.status} fetching latest-mac.yml`)
      }
      const manifest = parseLatestMacYml(await manifestRes.text())
      if (!manifest) {
        throw new Error('Invalid latest-mac.yml metadata')
      }

      const currentVersion = app.getVersion()
      // Ignore pre-releases unless the running build itself is a pre-release
      const isRemotePrerelease = manifest.version.includes('-')
      const isCurrentPrerelease = currentVersion.includes('-')
      if ((isRemotePrerelease && !isCurrentPrerelease) || compareSemver(manifest.version, currentVersion) <= 0) {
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
    asset: MacUpdateFile
  ): Promise<void> {
    const fileName = path.basename(asset.url)
    const primaryUrl = asset.url.startsWith('https://')
      ? asset.url
      : `https://github.com/${this.repoConfig.owner}/${this.repoConfig.repo}/releases/download/v${version}/${encodeURIComponent(fileName)}`
    const fallbackUrl = `https://github.com/${this.repoConfig.owner}/${this.repoConfig.repo}/releases/latest/download/${encodeURIComponent(fileName)}`

    if (!isTrustedGitHubDownloadUrl(primaryUrl)) {
      throw new Error('Untrusted update download host')
    }

    let res = await updaterSession.fetch(primaryUrl, { cache: 'no-store' })
    if (res.status === 404 && !asset.url.startsWith('https://')) {
      res = await updaterSession.fetch(fallbackUrl, { cache: 'no-store' })
    }
    if (!res.ok || !res.body) {
      throw new Error(`Failed to download update (HTTP ${res.status})`)
    }
    if (res.url && !isTrustedGitHubDownloadUrl(res.url)) {
      throw new Error('Untrusted update redirect host')
    }

    const pendingDir = this.getPendingDir()
    fs.rmSync(pendingDir, { recursive: true, force: true })
    fs.mkdirSync(pendingDir, { recursive: true })

    const dmgTmpPath = path.join(pendingDir, `${fileName}.part`)
    const dmgPath = path.join(pendingDir, fileName)
    const totalBytes = asset.size || Number(res.headers.get('content-length') || 0)
    const hash = crypto.createHash('sha512')
    let receivedBytes = 0
    let lastPercent = -1

    const writeStream = fs.createWriteStream(dmgTmpPath)
    const reader = res.body.getReader()
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (!value || value.byteLength === 0) continue
        hash.update(value)
        receivedBytes += value.byteLength
        if (!writeStream.write(value)) {
          await new Promise<void>((resolve) => writeStream.once('drain', resolve))
        }
        if (totalBytes > 0) {
          const pct = Math.min(99, Math.round((receivedBytes / totalBytes) * 100))
          if (pct !== lastPercent) {
            lastPercent = pct
            this.callbacks.onDownloadProgress(pct)
          }
        }
      }
      await new Promise<void>((resolve, reject) => {
        writeStream.on('error', reject)
        writeStream.end(resolve)
      })
    } catch (err) {
      writeStream.destroy()
      fs.rmSync(dmgTmpPath, { force: true })
      throw err
    }

    if (asset.size && receivedBytes !== asset.size) {
      fs.rmSync(dmgTmpPath, { force: true })
      throw new Error('Downloaded update size mismatch')
    }
    const digest = hash.digest('base64')
    if (digest !== asset.sha512.trim()) {
      fs.rmSync(dmgTmpPath, { force: true })
      throw new Error('Update SHA-512 verification failed')
    }
    this.callbacks.onDownloadProgress(100)
    fs.renameSync(dmgTmpPath, dmgPath)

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
    const pendingDir = this.getPendingDir()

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
