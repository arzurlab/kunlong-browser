import { app, type BrowserWindow, type Session } from 'electron'
import fs from 'fs'
import path from 'path'

export type CookieAccessKind = 'extension' | 'site'
export type CookieAccessDecision = 'allow' | 'block'

export interface CookieAccessRecord {
  key: string
  kind: CookieAccessKind
  /** Extension folder id (for kind='extension') or origin URL (for kind='site') */
  id: string
  name: string
  decision: CookieAccessDecision
  updatedAt: string
}

export interface CookieAccessPromptInfo {
  id: string
  origin: string
  permissions: ['cookies']
  isPrivate: boolean
}

const PROMPT_TIMEOUT_MS = 60_000

export function cookieKey(kind: CookieAccessKind, id: string): string {
  return `${kind}:${id}`
}

function safeOrigin(url: string): string {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.origin : ''
  } catch {
    return ''
  }
}

function normalizeId(kind: CookieAccessKind, rawId: string): string {
  if (kind === 'site') return safeOrigin(rawId)
  return /^[A-Za-z0-9._-]{1,100}$/.test(rawId) ? rawId : ''
}

function hostOf(origin: string): string {
  try {
    return new URL(origin).host
  } catch {
    return origin
  }
}

/**
 * Per-extension and per-site cookie-name access control.
 *
 * Nothing gets cookie access by default. Decisions are stored in <userData>/cookie-access.json
 * and can be inspected or changed in Settings -> Cookie Access.
 * Private-session decisions are never written to disk.
 */
class CookieAccessService {
  private records = new Map<string, CookieAccessRecord>()
  private privateDecisions = new Map<string, CookieAccessDecision>()
  private filePath = ''
  private saveTimer: NodeJS.Timeout | null = null
  private getWindow: () => BrowserWindow | null = () => null
  private pending = new Map<
    string,
    { resolve: (allow: boolean) => void; timer: NodeJS.Timeout; key: string; kind: CookieAccessKind; id: string; name: string; isPrivate: boolean }
  >()
  private inflight = new Map<string, Promise<boolean>>()

  public init(getWindow: () => BrowserWindow | null): void {
    this.getWindow = getWindow
    this.filePath = path.join(app.getPath('userData'), 'cookie-access.json')
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = JSON.parse(fs.readFileSync(this.filePath, 'utf8'))
        if (Array.isArray(raw)) {
          for (const item of raw) {
            if (!item || typeof item !== 'object') continue
            const kind: CookieAccessKind | null = item.kind === 'extension' || item.kind === 'site' ? item.kind : null
            if (!kind || typeof item.id !== 'string') continue
            const id = normalizeId(kind, item.id)
            if (!id) continue
            const decision: CookieAccessDecision | null = item.decision === 'allow' || item.decision === 'block' ? item.decision : null
            if (!decision) continue
            const key = cookieKey(kind, id)
            this.records.set(key, {
              key,
              kind,
              id,
              name: typeof item.name === 'string' && item.name.trim() ? item.name.trim().slice(0, 120) : kind === 'site' ? hostOf(id) : id,
              decision,
              updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString()
            })
          }
        }
      }
    } catch (err) {
      console.warn('[CookieAccess] Could not load saved decisions:', err)
    }
  }

  private scheduleSave(): void {
    if (!this.filePath) return
    if (this.saveTimer) clearTimeout(this.saveTimer)
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null
      try {
        const tmp = `${this.filePath}.tmp`
        fs.writeFileSync(tmp, JSON.stringify(Array.from(this.records.values()), null, 2), 'utf8')
        fs.renameSync(tmp, this.filePath)
      } catch (err) {
        console.error('[CookieAccess] Failed to save decisions:', err)
      }
    }, 250)
  }

  public getDecision(kind: CookieAccessKind, rawId: string, isPrivate = false): CookieAccessDecision | null {
    const id = normalizeId(kind, rawId)
    if (!id) return null
    const key = cookieKey(kind, id)
    if (isPrivate) {
      const priv = this.privateDecisions.get(key)
      if (priv) return priv
    }
    return this.records.get(key)?.decision ?? null
  }

  public setDecision(kind: CookieAccessKind, rawId: string, name: string, decision: CookieAccessDecision | null, isPrivate = false): boolean {
    const id = normalizeId(kind, rawId)
    if (!id) return false
    const key = cookieKey(kind, id)
    if (isPrivate) {
      if (decision) this.privateDecisions.set(key, decision)
      else this.privateDecisions.delete(key)
      return true
    }
    if (!decision) {
      this.records.delete(key)
    } else {
      this.records.set(key, {
        key,
        kind,
        id,
        name: name.trim().slice(0, 120) || (kind === 'site' ? hostOf(id) : id),
        decision,
        updatedAt: new Date().toISOString()
      })
    }
    this.scheduleSave()
    return true
  }

  public remove(key: string): boolean {
    const removed = this.records.delete(key)
    this.privateDecisions.delete(key)
    if (removed) this.scheduleSave()
    return removed
  }

  public clearAll(): void {
    this.records.clear()
    this.privateDecisions.clear()
    this.scheduleSave()
  }

  public clearPrivate(): void {
    this.privateDecisions.clear()
  }

  public listAll(): CookieAccessRecord[] {
    return Array.from(this.records.values()).sort((a, b) => a.name.localeCompare(b.name))
  }

  /**
   * Check whether the caller may read cookie names. If undecided, prompt the user once via the
   * browser's permission bubble (unless no window is available, in which case deny).
   */
  public async requestAccess(kind: CookieAccessKind, rawId: string, name: string, isPrivate = false): Promise<boolean> {
    const id = normalizeId(kind, rawId)
    if (!id) return false
    const existingDecision = this.getDecision(kind, id, isPrivate)
    if (existingDecision) return existingDecision === 'allow'

    const key = `${isPrivate ? 'p:' : ''}${cookieKey(kind, id)}`
    const active = this.inflight.get(key)
    if (active) return active

    const win = this.getWindow()
    if (!win || win.isDestroyed()) return false

    const reqId = `cookie-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const displayOrigin = kind === 'site' ? id : `${name} (Extension)`
    const promise = new Promise<boolean>((resolve) => {
      const timer = setTimeout(() => {
        this.pending.delete(reqId)
        if (!win.isDestroyed()) win.webContents.send('permissions:dismiss', reqId)
        resolve(false)
      }, PROMPT_TIMEOUT_MS)
      this.pending.set(reqId, { resolve, timer, key: cookieKey(kind, id), kind, id, name, isPrivate })
      const payload: CookieAccessPromptInfo = {
        id: reqId,
        origin: displayOrigin,
        permissions: ['cookies'],
        isPrivate
      }
      win.webContents.send('permissions:request', payload)
    })

    this.inflight.set(key, promise)
    try {
      return await promise
    } finally {
      this.inflight.delete(key)
    }
  }

  public respond(id: string, allow: boolean, remember: boolean): boolean {
    const entry = this.pending.get(id)
    if (!entry) return false
    clearTimeout(entry.timer)
    this.pending.delete(id)
    if (remember) {
      this.setDecision(entry.kind, entry.id, entry.name, allow ? 'allow' : 'block', entry.isPrivate)
    }
    entry.resolve(allow)
    return true
  }

  /**
   * Read cookie names (values stripped!) for the given URL or domain filter from an Electron Session.
   */
  public async getCookieNames(ses: Session, filter: { url?: string; domain?: string }): Promise<Array<{ name: string; domain: string; path: string; secure: boolean; httpOnly: boolean }>> {
    const query: Electron.CookiesGetFilter = {}
    if (filter.url) {
      if (!safeOrigin(filter.url)) return []
      query.url = filter.url
    } else if (filter.domain) {
      const d = filter.domain.trim().replace(/^\./, '').toLowerCase()
      if (!d || !/^[a-z0-9.-]+$/.test(d)) return []
      query.domain = d
    } else {
      return []
    }
    try {
      const cookies = await ses.cookies.get(query)
      return cookies.map((c) => ({
        name: c.name,
        domain: c.domain || '',
        path: c.path || '/',
        secure: !!c.secure,
        httpOnly: !!c.httpOnly
      }))
    } catch {
      return []
    }
  }
}

export const cookieAccess = new CookieAccessService()
