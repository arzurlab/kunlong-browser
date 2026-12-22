import crypto from 'crypto'
import { localStorageService } from '../storage/localStorage'

const SECRET_KEY = 'privacy-blur-pin'
const MIN_PIN_LENGTH = 4
const MAX_PIN_LENGTH = 16
const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 30_000

interface StoredPinRecord {
  salt: string
  hash: string
  enabled: boolean
}

export interface PrivacyPinStatus {
  hasPin: boolean
  enabled: boolean
  lockedUntil: number
  remainingAttempts: number
}

export interface PrivacyPinActionResult {
  ok: boolean
  status: PrivacyPinStatus
  error?: string
}

function hashPin(pin: string, salt: string): string {
  return crypto.scryptSync(pin, salt, 64).toString('hex')
}

function constantTimeMatch(expectedHex: string, candidateHex: string): boolean {
  const a = Buffer.from(expectedHex, 'hex')
  const b = Buffer.from(candidateHex, 'hex')
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b)
}

function validatePinFormat(pin: unknown): string | null {
  if (typeof pin !== 'string' || pin.length < MIN_PIN_LENGTH || pin.length > MAX_PIN_LENGTH || /\s/.test(pin)) {
    return `PIN must be ${MIN_PIN_LENGTH}-${MAX_PIN_LENGTH} characters without spaces.`
  }
  return null
}

class PrivacyPinService {
  private failedAttempts = 0
  private lockedUntil = 0

  private readRecord(): StoredPinRecord | null {
    const raw = localStorageService.getDecryptedSecret(SECRET_KEY)
    if (!raw) return null
    try {
      const parsed = JSON.parse(raw) as Partial<StoredPinRecord>
      if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string' && parsed.salt && parsed.hash) {
        return { salt: parsed.salt, hash: parsed.hash, enabled: Boolean(parsed.enabled) }
      }
    } catch {
      /* ignore malformed record */
    }
    return null
  }

  private writeRecord(record: StoredPinRecord): void {
    localStorageService.setEncryptedSecret(SECRET_KEY, JSON.stringify(record))
  }

  private activeLockout(): number {
    if (this.lockedUntil > Date.now()) return this.lockedUntil
    if (this.lockedUntil !== 0) {
      this.lockedUntil = 0
      this.failedAttempts = 0
    }
    return 0
  }

  public getStatus(): PrivacyPinStatus {
    const rec = this.readRecord()
    const lockedUntil = this.activeLockout()
    return {
      hasPin: Boolean(rec),
      enabled: Boolean(rec?.enabled),
      lockedUntil,
      remainingAttempts: lockedUntil ? 0 : Math.max(0, MAX_ATTEMPTS - this.failedAttempts)
    }
  }

  private verifyAgainst(rec: StoredPinRecord, pin: string): PrivacyPinActionResult {
    const activeLockout = this.activeLockout()
    if (activeLockout) {
      const seconds = Math.max(1, Math.ceil((activeLockout - Date.now()) / 1000))
      return {
        ok: false,
        status: this.getStatus(),
        error: `Too many incorrect attempts. Try again in ${seconds}s.`
      }
    }

    if (typeof pin !== 'string' || !pin) {
      return { ok: false, status: this.getStatus(), error: 'Please enter your PIN code.' }
    }

    const candidateHash = hashPin(pin, rec.salt)
    if (constantTimeMatch(rec.hash, candidateHash)) {
      this.failedAttempts = 0
      this.lockedUntil = 0
      return { ok: true, status: this.getStatus() }
    }

    this.failedAttempts += 1
    if (this.failedAttempts >= MAX_ATTEMPTS) {
      this.lockedUntil = Date.now() + LOCKOUT_MS
      return {
        ok: false,
        status: this.getStatus(),
        error: `Too many incorrect attempts. Locked for ${LOCKOUT_MS / 1000}s.`
      }
    }

    const status = this.getStatus()
    return {
      ok: false,
      status,
      error: `Incorrect PIN (${status.remainingAttempts} ${status.remainingAttempts === 1 ? 'attempt' : 'attempts'} left).`
    }
  }

  public setInitialPin(pin: string): PrivacyPinActionResult {
    const existing = this.readRecord()
    if (existing) {
      return { ok: false, status: this.getStatus(), error: 'A PIN is already configured. Use Reset PIN instead.' }
    }
    const formatError = validatePinFormat(pin)
    if (formatError) {
      return { ok: false, status: this.getStatus(), error: formatError }
    }
    const salt = crypto.randomBytes(16).toString('hex')
    this.writeRecord({ salt, hash: hashPin(pin, salt), enabled: true })
    this.failedAttempts = 0
    this.lockedUntil = 0
    return { ok: true, status: this.getStatus() }
  }

  public verifyPin(pin: string): PrivacyPinActionResult {
    const rec = this.readRecord()
    if (!rec) {
      return { ok: false, status: this.getStatus(), error: 'No PIN code is configured.' }
    }
    return this.verifyAgainst(rec, pin)
  }

  public setEnabled(enabled: boolean, pin?: string): PrivacyPinActionResult {
    const rec = this.readRecord()
    if (!rec) {
      if (!enabled) {
        return { ok: true, status: this.getStatus() }
      }
      if (!pin) {
        return { ok: false, status: this.getStatus(), error: 'Please enter a new PIN code to enable protection.' }
      }
      return this.setInitialPin(pin)
    }

    const check = this.verifyAgainst(rec, pin ?? '')
    if (!check.ok) return check

    if (rec.enabled !== enabled) {
      this.writeRecord({ ...rec, enabled })
    }
    return { ok: true, status: this.getStatus() }
  }

  public changePin(oldPin: string, newPin: string): PrivacyPinActionResult {
    const rec = this.readRecord()
    if (!rec) {
      return { ok: false, status: this.getStatus(), error: 'No PIN code is configured yet.' }
    }
    const check = this.verifyAgainst(rec, oldPin)
    if (!check.ok) return check

    const formatError = validatePinFormat(newPin)
    if (formatError) {
      return { ok: false, status: this.getStatus(), error: formatError }
    }

    const salt = crypto.randomBytes(16).toString('hex')
    this.writeRecord({ salt, hash: hashPin(newPin, salt), enabled: rec.enabled })
    this.failedAttempts = 0
    this.lockedUntil = 0
    return { ok: true, status: this.getStatus() }
  }

  public removePin(currentPin: string): PrivacyPinActionResult {
    const rec = this.readRecord()
    if (!rec) {
      return { ok: true, status: this.getStatus() }
    }
    const check = this.verifyAgainst(rec, currentPin)
    if (!check.ok) return check

    localStorageService.deleteEncryptedSecret(SECRET_KEY)
    this.failedAttempts = 0
    this.lockedUntil = 0
    return { ok: true, status: this.getStatus() }
  }

  /** Test-only helper to clear in-memory lockout state across independent test cases */
  public resetLockoutForTesting(): void {
    this.failedAttempts = 0
    this.lockedUntil = 0
  }
}

export const privacyPinService = new PrivacyPinService()
