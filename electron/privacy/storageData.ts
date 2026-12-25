import fs from 'fs'
import path from 'path'
import type { Session } from 'electron'
import type { StorageClearTarget, StorageUsageInfo } from './types'

export const ALL_STORAGE_CLEAR_TARGETS: readonly StorageClearTarget[] = [
  'cache',
  'report',
  'session',
  'cookies'
] as const

const CACHE_SUBDIRS = [
  'Cache',
  'Code Cache',
  'GPUCache',
  'DawnCache',
  'DawnGraphiteCache',
  'DawnWebGPUCache',
  path.join('Service Worker', 'CacheStorage')
]

const SESSION_STORAGE_SUBDIRS = [
  'Local Storage',
  'Session Storage',
  'IndexedDB',
  'File System',
  'WebStorage',
  path.join('Service Worker', 'ScriptCache'),
  path.join('Service Worker', 'Database')
]

const COOKIE_SUBFILES = [
  'Cookies',
  'Cookies-journal',
  path.join('Network', 'Cookies'),
  path.join('Network', 'Cookies-journal')
]

const MAX_WALK_DEPTH = 12

/** Recursively sums file sizes inside a directory or single file without following symlinks. */
export function getPathSizeBytes(targetPath: string, depth = 0): number {
  if (depth > MAX_WALK_DEPTH) return 0
  try {
    const stat = fs.lstatSync(targetPath)
    if (stat.isSymbolicLink()) return 0
    if (stat.isFile()) return stat.size
    if (!stat.isDirectory()) return 0

    let total = 0
    const entries = fs.readdirSync(targetPath)
    for (const entry of entries) {
      total += getPathSizeBytes(path.join(targetPath, entry), depth + 1)
    }
    return total
  } catch {
    return 0
  }
}

/** Lists existing partition directories under <userData>/Partitions (e.g. main, space-*). */
export function listPartitionDirs(userDataDir: string): string[] {
  const partitionsRoot = path.join(userDataDir, 'Partitions')
  try {
    const entries = fs.readdirSync(partitionsRoot, { withFileTypes: true })
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => path.join(partitionsRoot, entry.name))
  } catch {
    return []
  }
}

export interface MeasureStorageOptions {
  userDataDir: string
  reportPath: string
  reportSiteCount: number
  reportTotalEvents: number
  defaultSession: Session
  tabSessions: Session[]
}

export async function measureLocalStorageUsage(opts: MeasureStorageOptions): Promise<StorageUsageInfo> {
  const partitionDirs = listPartitionDirs(opts.userDataDir)

  // 1. Cache (HTTP cache via Electron API + on-disk cache folders for partitions & UI shell)
  let apiCacheBytes = 0
  const allSessions = [opts.defaultSession, ...opts.tabSessions]
  for (const ses of allSessions) {
    try {
      if (typeof ses.getCacheSize === 'function') {
        const size = await ses.getCacheSize()
        if (Number.isFinite(size) && size > 0) apiCacheBytes += size
      }
    } catch {
      // Ignore sessions that don't report cache size
    }
  }

  let diskCacheBytes = 0
  for (const sub of CACHE_SUBDIRS) {
    diskCacheBytes += getPathSizeBytes(path.join(opts.userDataDir, sub))
    for (const pDir of partitionDirs) {
      diskCacheBytes += getPathSizeBytes(path.join(pDir, sub))
    }
  }
  const cacheBytes = Math.max(apiCacheBytes, diskCacheBytes)

  // 2. Privacy report
  const reportBytes = opts.reportPath ? getPathSizeBytes(opts.reportPath) : 0

  // 3. Sessions & site storage (tab partitions only — never UI defaultSession Local Storage)
  let sessionBytes = 0
  for (const pDir of partitionDirs) {
    for (const sub of SESSION_STORAGE_SUBDIRS) {
      sessionBytes += getPathSizeBytes(path.join(pDir, sub))
    }
  }

  // 4. Cookies (tab sessions only)
  let cookieCount = 0
  for (const ses of opts.tabSessions) {
    try {
      const cookies = await ses.cookies.get({})
      if (Array.isArray(cookies)) cookieCount += cookies.length
    } catch {
      // Ignore unavailable cookie stores
    }
  }
  let cookieBytes = 0
  for (const pDir of partitionDirs) {
    for (const sub of COOKIE_SUBFILES) {
      cookieBytes += getPathSizeBytes(path.join(pDir, sub))
    }
  }

  const totalBytes = cacheBytes + reportBytes + sessionBytes + cookieBytes

  return {
    cache: { bytes: cacheBytes },
    report: {
      bytes: reportBytes,
      count: opts.reportTotalEvents,
      sites: opts.reportSiteCount
    },
    session: {
      bytes: sessionBytes,
      count: partitionDirs.length
    },
    cookies: {
      bytes: cookieBytes,
      count: cookieCount
    },
    totalBytes,
    measuredAt: Date.now()
  }
}

export interface ClearStorageOptions {
  targets: StorageClearTarget[]
  defaultSession: Session
  sessions: Session[]
  resetReport: () => void
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

export async function clearSelectedStorageData(
  opts: ClearStorageOptions
): Promise<{ success: boolean; cleared: StorageClearTarget[]; errors: string[] }> {
  const uniqueTargets = Array.from(new Set(opts.targets))
  const cleared: StorageClearTarget[] = []
  const errors: string[] = []

  const wantCache = uniqueTargets.includes('cache')
  const wantReport = uniqueTargets.includes('report')
  const wantSession = uniqueTargets.includes('session')
  const wantCookies = uniqueTargets.includes('cookies')

  // Privacy report (local JSON counters)
  if (wantReport) {
    try {
      opts.resetReport()
      cleared.push('report')
    } catch (err) {
      errors.push(`report: ${errorMessage(err)}`)
    }
  }

  let cacheFailed = false
  let sessionFailed = false
  let cookiesFailed = false

  for (const ses of opts.sessions) {
    const isDefault = ses === opts.defaultSession

    if (wantCache) {
      try {
        await ses.clearCache()
        await ses.clearHostResolverCache()
        if (!isDefault) {
          await ses.clearStorageData({ storages: ['shadercache', 'cachestorage'] })
        }
      } catch (err) {
        cacheFailed = true
        errors.push(`cache: ${errorMessage(err)}`)
      }
    }

    // Never wipe defaultSession site storage: it hosts the browser UI's own settings, theme and zoom.
    if (!isDefault && wantSession) {
      try {
        await ses.clearStorageData({
          storages: ['filesystem', 'indexdb', 'localstorage', 'serviceworkers']
        })
        await ses.clearAuthCache()
        await ses.clearHostResolverCache()
      } catch (err) {
        sessionFailed = true
        errors.push(`session: ${errorMessage(err)}`)
      }
    } else if (isDefault && wantSession) {
      try {
        await ses.clearAuthCache()
      } catch (err) {
        sessionFailed = true
        errors.push(`session-auth: ${errorMessage(err)}`)
      }
    }

    if (!isDefault && wantCookies) {
      try {
        await ses.clearStorageData({ storages: ['cookies'] })
      } catch (err) {
        cookiesFailed = true
        errors.push(`cookies: ${errorMessage(err)}`)
      }
    }
  }

  if (wantCache && !cacheFailed) cleared.push('cache')
  if (wantSession && !sessionFailed) cleared.push('session')
  if (wantCookies && !cookiesFailed) cleared.push('cookies')

  return {
    success: errors.length === 0,
    cleared,
    errors
  }
}
