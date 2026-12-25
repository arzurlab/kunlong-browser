import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import fs from 'fs'
import os from 'os'
import path from 'path'
import {
  clearSelectedStorageData,
  getPathSizeBytes,
  listPartitionDirs,
  measureLocalStorageUsage
} from '../electron/privacy/storageData'

function createMockSession(opts: { cacheSize?: number; cookiesCount?: number } = {}) {
  return {
    getCacheSize: vi.fn(async () => opts.cacheSize ?? 0),
    clearCache: vi.fn(async () => {}),
    clearAuthCache: vi.fn(async () => {}),
    clearHostResolverCache: vi.fn(async () => {}),
    clearStorageData: vi.fn(async () => {}),
    cookies: {
      get: vi.fn(async () => Array.from({ length: opts.cookiesCount ?? 0 }, (_, i) => ({ name: `c${i}` })))
    }
  } as any
}

function writeSizedFile(filePath: string, bytes: number): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, Buffer.alloc(bytes, 'a'))
}

describe('storageData', () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kunlong-storage-test-'))
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it('computes file and nested directory sizes accurately and returns 0 for missing paths', () => {
    expect(getPathSizeBytes(path.join(tmpDir, 'does-not-exist'))).toBe(0)
    writeSizedFile(path.join(tmpDir, 'a.bin'), 120)
    writeSizedFile(path.join(tmpDir, 'sub', 'b.bin'), 380)
    expect(getPathSizeBytes(path.join(tmpDir, 'a.bin'))).toBe(120)
    expect(getPathSizeBytes(tmpDir)).toBe(500)
  })

  it('lists only directories under Partitions', () => {
    const partitionsDir = path.join(tmpDir, 'Partitions')
    fs.mkdirSync(path.join(partitionsDir, 'main'), { recursive: true })
    fs.mkdirSync(path.join(partitionsDir, 'space-work'), { recursive: true })
    fs.writeFileSync(path.join(partitionsDir, 'ignore.txt'), 'x')

    const found = listPartitionDirs(tmpDir).map((p) => path.basename(p)).sort()
    expect(found).toEqual(['main', 'space-work'])
  })

  it('measures usage per category and excludes defaultSession Local Storage', async () => {
    // UI defaultSession Local Storage (must NOT be counted as clearable site session data)
    writeSizedFile(path.join(tmpDir, 'Local Storage', 'leveldb', 'ui.ldb'), 9999)
    // UI defaultSession cache (counted)
    writeSizedFile(path.join(tmpDir, 'Cache', 'ui-cache.bin'), 100)
    // Tab partition data
    writeSizedFile(path.join(tmpDir, 'Partitions', 'main', 'Cache', 'site.bin'), 200)
    writeSizedFile(path.join(tmpDir, 'Partitions', 'main', 'Local Storage', 'leveldb', 'site.ldb'), 400)
    writeSizedFile(path.join(tmpDir, 'Partitions', 'main', 'IndexedDB', 'db.bin'), 100)
    writeSizedFile(path.join(tmpDir, 'Partitions', 'main', 'Network', 'Cookies'), 250)
    // Privacy report
    const reportPath = path.join(tmpDir, 'privacy-report.json')
    writeSizedFile(reportPath, 50)

    const defaultSession = createMockSession({ cacheSize: 50 })
    const tabSession = createMockSession({ cacheSize: 100, cookiesCount: 7 })

    const usage = await measureLocalStorageUsage({
      userDataDir: tmpDir,
      reportPath,
      reportSiteCount: 3,
      reportTotalEvents: 42,
      defaultSession,
      tabSessions: [tabSession]
    })

    expect(usage.cache.bytes).toBe(300) // disk 100+200 > api 150
    expect(usage.report).toEqual({ bytes: 50, count: 42, sites: 3 })
    expect(usage.session.bytes).toBe(500) // 400+100 (UI 9999 excluded!)
    expect(usage.session.count).toBe(1)
    expect(usage.cookies).toEqual({ bytes: 250, count: 7 })
    expect(usage.totalBytes).toBe(1100)
  })

  it('clears only cache when targets=["cache"]', async () => {
    const defaultSession = createMockSession()
    const tabSession = createMockSession()
    const resetReport = vi.fn()

    const res = await clearSelectedStorageData({
      targets: ['cache'],
      defaultSession,
      sessions: [defaultSession, tabSession],
      resetReport
    })

    expect(res.success).toBe(true)
    expect(res.cleared).toEqual(['cache'])
    expect(resetReport).not.toHaveBeenCalled()
    expect(defaultSession.clearCache).toHaveBeenCalledTimes(1)
    expect(defaultSession.clearStorageData).not.toHaveBeenCalled()
    expect(tabSession.clearCache).toHaveBeenCalledTimes(1)
    expect(tabSession.clearStorageData).toHaveBeenCalledWith({ storages: ['shadercache', 'cachestorage'] })
    expect(tabSession.clearAuthCache).not.toHaveBeenCalled()
  })

  it('clears only report when targets=["report"]', async () => {
    const defaultSession = createMockSession()
    const tabSession = createMockSession()
    const resetReport = vi.fn()

    const res = await clearSelectedStorageData({
      targets: ['report'],
      defaultSession,
      sessions: [defaultSession, tabSession],
      resetReport
    })

    expect(res.success).toBe(true)
    expect(res.cleared).toEqual(['report'])
    expect(resetReport).toHaveBeenCalledTimes(1)
    expect(tabSession.clearCache).not.toHaveBeenCalled()
    expect(tabSession.clearStorageData).not.toHaveBeenCalled()
  })

  it('clears only tab sessions without wiping defaultSession Local Storage', async () => {
    const defaultSession = createMockSession()
    const tabSession = createMockSession()
    const resetReport = vi.fn()

    const res = await clearSelectedStorageData({
      targets: ['session'],
      defaultSession,
      sessions: [defaultSession, tabSession],
      resetReport
    })

    expect(res.success).toBe(true)
    expect(res.cleared).toEqual(['session'])
    expect(defaultSession.clearStorageData).not.toHaveBeenCalled()
    expect(defaultSession.clearAuthCache).toHaveBeenCalledTimes(1)
    expect(tabSession.clearStorageData).toHaveBeenCalledWith({
      storages: ['filesystem', 'indexdb', 'localstorage', 'serviceworkers']
    })
    expect(tabSession.clearAuthCache).toHaveBeenCalledTimes(1)
    expect(resetReport).not.toHaveBeenCalled()
  })

  it('clears only tab cookies when targets=["cookies"]', async () => {
    const defaultSession = createMockSession()
    const tabSession = createMockSession()
    const resetReport = vi.fn()

    const res = await clearSelectedStorageData({
      targets: ['cookies'],
      defaultSession,
      sessions: [defaultSession, tabSession],
      resetReport
    })

    expect(res.success).toBe(true)
    expect(res.cleared).toEqual(['cookies'])
    expect(defaultSession.clearStorageData).not.toHaveBeenCalled()
    expect(tabSession.clearStorageData).toHaveBeenCalledWith({ storages: ['cookies'] })
    expect(tabSession.clearCache).not.toHaveBeenCalled()
    expect(resetReport).not.toHaveBeenCalled()
  })

  it('deduplicates targets and reports partial failure errors', async () => {
    const defaultSession = createMockSession()
    const tabSession = createMockSession()
    tabSession.clearStorageData.mockRejectedValueOnce(new Error('cookie store locked'))
    const resetReport = vi.fn()

    const res = await clearSelectedStorageData({
      targets: ['report', 'cookies', 'report'],
      defaultSession,
      sessions: [defaultSession, tabSession],
      resetReport
    })

    expect(resetReport).toHaveBeenCalledTimes(1)
    expect(res.success).toBe(false)
    expect(res.cleared).toEqual(['report'])
    expect(res.errors).toHaveLength(1)
    expect(res.errors[0]).toContain('cookie store locked')
  })
})
