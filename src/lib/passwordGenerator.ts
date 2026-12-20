/**
 * Cryptographically strong password generator using Web Crypto CSPRNG.
 * Never uses Math.random().
 */

export interface PasswordOptions {
  length: number
  uppercase: boolean
  lowercase: boolean
  numbers: boolean
  symbols: boolean
  excludeAmbiguous: boolean
}

export const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 20,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LOWER = 'abcdefghijklmnopqrstuvwxyz'
const DIGITS = '0123456789'
const SYMBOLS = '!@#$%^&*()-_=+[]{}<>?'
const AMBIGUOUS = /[Il1O0]/g

function secureRandomIndex(max: number): number {
  if (max <= 0) return 0
  // Rejection sampling avoids modulo bias
  const range = 0x100000000
  const limit = range - (range % max)
  const buf = new Uint32Array(1)
  do {
    crypto.getRandomValues(buf)
  } while (buf[0] >= limit)
  return buf[0] % max
}

function cleanSet(chars: string, excludeAmbiguous: boolean): string {
  return excludeAmbiguous ? chars.replace(AMBIGUOUS, '') : chars
}

export function generatePassword(partial: Partial<PasswordOptions> = {}): string {
  const opts: PasswordOptions = { ...DEFAULT_PASSWORD_OPTIONS, ...partial }
  const length = Math.max(8, Math.min(64, Math.floor(opts.length || DEFAULT_PASSWORD_OPTIONS.length)))

  const groups: string[] = []
  if (opts.uppercase) groups.push(cleanSet(UPPER, opts.excludeAmbiguous))
  if (opts.lowercase) groups.push(cleanSet(LOWER, opts.excludeAmbiguous))
  if (opts.numbers) groups.push(cleanSet(DIGITS, opts.excludeAmbiguous))
  if (opts.symbols) groups.push(SYMBOLS)

  const usableGroups = groups.filter((g) => g.length > 0)
  if (usableGroups.length === 0) usableGroups.push(cleanSet(LOWER, opts.excludeAmbiguous))

  const pool = usableGroups.join('')
  const chars: string[] = []

  // Guarantee at least one character from each enabled class
  for (const g of usableGroups) {
    if (chars.length < length) chars.push(g[secureRandomIndex(g.length)])
  }
  while (chars.length < length) {
    chars.push(pool[secureRandomIndex(pool.length)])
  }

  // Fisher-Yates shuffle with CSPRNG
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1)
    const tmp = chars[i]
    chars[i] = chars[j]
    chars[j] = tmp
  }

  return chars.join('')
}

export interface PasswordStrength {
  bits: number
  label: 'Weak' | 'Fair' | 'Strong' | 'Very strong'
  score: 1 | 2 | 3 | 4
}

export function estimatePasswordStrength(password: string): PasswordStrength {
  if (!password) return { bits: 0, label: 'Weak', score: 1 }
  let pool = 0
  if (/[a-z]/.test(password)) pool += 26
  if (/[A-Z]/.test(password)) pool += 26
  if (/[0-9]/.test(password)) pool += 10
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32
  const bits = Math.round(password.length * Math.log2(Math.max(pool, 1)))
  if (bits >= 90) return { bits, label: 'Very strong', score: 4 }
  if (bits >= 65) return { bits, label: 'Strong', score: 3 }
  if (bits >= 45) return { bits, label: 'Fair', score: 2 }
  return { bits, label: 'Weak', score: 1 }
}
