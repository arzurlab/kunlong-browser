import { app, session, type ProxyConfig } from 'electron'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

export interface UpdateAsset {
  url: string
  sha512: string
  size?: number
}

export interface ReleaseManifest {
  version: string
  files: UpdateAsset[]
  releaseDate?: string
}

export interface AppUpdateRepoConfig {
  owner: string
  repo: string
}

export interface UpdaterCallbacks {
  onChecking: () => void
  onUpdateAvailable: (version: string) => void
  onUpdateNotAvailable: () => void
  onDownloadProgress: (percent: number) => void
  onUpdateDownloaded: (version: string) => void
  onError: (err: Error) => void
}

const DEFAULT_REPO: AppUpdateRepoConfig = { owner: 'arzurlab', repo: 'kunlong-browser' }
const ALLOWED_DOWNLOAD_HOSTS = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com'
])

export function parseAppUpdateConfig(yml: string): AppUpdateRepoConfig {
  const owner = /^\s*owner:\s*['"]?([A-Za-z0-9_.-]+)['"]?\s*$/m.exec(yml)?.[1]
  const repo = /^\s*repo:\s*['"]?([A-Za-z0-9_.-]+)['"]?\s*$/m.exec(yml)?.[1]
  return {
    owner: owner || DEFAULT_REPO.owner,
    repo: repo || DEFAULT_REPO.repo
  }
}

export function loadAppUpdateRepoConfig(resourcesPath: string): AppUpdateRepoConfig {
  try {
    const ymlPath = path.join(resourcesPath, 'app-update.yml')
    if (fs.existsSync(ymlPath)) {
      return parseAppUpdateConfig(fs.readFileSync(ymlPath, 'utf8'))
    }
  } catch {}
  return DEFAULT_REPO
}

function unquoteYaml(raw: string): string {
  const trimmed = raw.trim()
  if ((trimmed.startsWith("'") && trimmed.endsWith("'")) || (trimmed.startsWith('"') && trimmed.endsWith('"'))) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

/** Parses electron-builder's `latest-mac.yml` or `latest-linux.yml` without adding a YAML dependency. */
export function parseReleaseManifest(yml: string): ReleaseManifest | null {
  const versionRaw = /^\s*version:\s*(.+)$/m.exec(yml)?.[1]
  if (!versionRaw) return null
  const version = unquoteYaml(versionRaw)
  if (!version) return null

  const releaseDateRaw = /^\s*releaseDate:\s*(.+)$/m.exec(yml)?.[1]
  const releaseDate = releaseDateRaw ? unquoteYaml(releaseDateRaw) : undefined

  const files: UpdateAsset[] = []
  let inFiles = false
  let current: Partial<UpdateAsset> | null = null

  for (const line of yml.split(/\r?\n/)) {
    if (/^\s*files:\s*$/.test(line)) {
      inFiles = true
      continue
    }
    if (inFiles && /^\S/.test(line) && line.trim() !== '') {
      if (current?.url && current?.sha512) files.push(current as UpdateAsset)
      current = null
      inFiles = false
    }
    if (!inFiles) continue

    const urlItem = /^\s*-\s*url:\s*(.+)$/.exec(line)
    if (urlItem) {
      if (current?.url && current?.sha512) files.push(current as UpdateAsset)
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
  if (current?.url && current?.sha512) files.push(current as UpdateAsset)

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

export function isRemoteVersionNewer(remoteVersion: string, currentVersion: string): boolean {
  const isRemotePrerelease = remoteVersion.includes('-')
  const isCurrentPrerelease = currentVersion.includes('-')
  if (isRemotePrerelease && !isCurrentPrerelease) return false
  return compareSemver(remoteVersion, currentVersion) > 0
}

export async function getUpdaterSession(partition: string, proxy: ProxyConfig): Promise<Electron.Session> {
  const s = session.fromPartition(partition)
  await s.setProxy(proxy)
  return s
}

export async function fetchReleaseManifest(
  updaterSession: Electron.Session,
  repoConfig: AppUpdateRepoConfig,
  manifestFile: string
): Promise<ReleaseManifest> {
  const manifestUrl = `https://github.com/${repoConfig.owner}/${repoConfig.repo}/releases/latest/download/${manifestFile}`
  const res = await updaterSession.fetch(manifestUrl, { cache: 'no-store' })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${manifestFile}`)
  }
  const manifest = parseReleaseManifest(await res.text())
  if (!manifest) {
    throw new Error(`Invalid ${manifestFile} metadata`)
  }
  return manifest
}

export async function downloadVerifiedAsset(opts: {
  updaterSession: Electron.Session
  repoConfig: AppUpdateRepoConfig
  version: string
  asset: UpdateAsset
  destPath: string
  onProgress: (percent: number) => void
}): Promise<void> {
  const { updaterSession, repoConfig, version, asset, destPath, onProgress } = opts
  const fileName = path.basename(asset.url)
  const primaryUrl = asset.url.startsWith('https://')
    ? asset.url
    : `https://github.com/${repoConfig.owner}/${repoConfig.repo}/releases/download/v${version}/${encodeURIComponent(fileName)}`
  const fallbackUrl = `https://github.com/${repoConfig.owner}/${repoConfig.repo}/releases/latest/download/${encodeURIComponent(fileName)}`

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

  const tmpPath = `${destPath}.part`
  const totalBytes = asset.size || Number(res.headers.get('content-length') || 0)
  const hash = crypto.createHash('sha512')
  let receivedBytes = 0
  let lastPercent = -1

  const writeStream = fs.createWriteStream(tmpPath)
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
          onProgress(pct)
        }
      }
    }
    await new Promise<void>((resolve, reject) => {
      writeStream.on('error', reject)
      writeStream.end(resolve)
    })
  } catch (err) {
    writeStream.destroy()
    fs.rmSync(tmpPath, { force: true })
    throw err
  }

  if (asset.size && receivedBytes !== asset.size) {
    fs.rmSync(tmpPath, { force: true })
    throw new Error('Downloaded update size mismatch')
  }
  const digest = hash.digest('base64')
  if (digest !== asset.sha512.trim()) {
    fs.rmSync(tmpPath, { force: true })
    throw new Error('Update SHA-512 verification failed')
  }
  onProgress(100)
  fs.renameSync(tmpPath, destPath)
}

export function getPendingUpdateDir(): string {
  return path.join(app.getPath('userData'), 'pending-update')
}
