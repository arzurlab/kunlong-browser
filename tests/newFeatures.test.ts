import { describe, expect, it } from 'vitest'
import { generatePassword, estimatePasswordStrength } from '../src/lib/passwordGenerator'
import { sanitizePeekUrl, peekHostLabel } from '../src/lib/peekUrl'
import { buildCrossTabContext, sanitizeSkillInput, MAX_TOTAL_CONTEXT_CHARS, MAX_SKILL_LABEL, MAX_SKILL_PROMPT } from '../src/lib/aiSkills'
import { COMMAND_ACTIONS, filterCommandActions, isActionQuery } from '../src/lib/commandActions'
import { generateLocalQrDataUrl } from '../src/lib/qrCode'
import { validateAiBaseUrl } from '../src/lib/aiProvider'

describe('passwordGenerator (CSPRNG + security)', () => {
  it('generates passwords with requested length and clamps bounds', () => {
    expect(generatePassword({ length: 24 })).toHaveLength(24)
    expect(generatePassword({ length: 2 })).toHaveLength(8)
    expect(generatePassword({ length: 200 })).toHaveLength(64)
  })

  it('includes every enabled character class', () => {
    const pw = generatePassword({ length: 20, uppercase: true, lowercase: true, numbers: true, symbols: true })
    expect(pw).toMatch(/[A-Z]/)
    expect(pw).toMatch(/[a-z]/)
    expect(pw).toMatch(/[0-9]/)
    expect(pw).toMatch(/[^a-zA-Z0-9]/)
  })

  it('excludes ambiguous characters when requested', () => {
    for (let i = 0; i < 15; i++) {
      const pw = generatePassword({ length: 32, excludeAmbiguous: true })
      expect(pw).not.toMatch(/[Il1O0]/)
    }
  })

  it('falls back to lowercase if all classes are disabled', () => {
    const pw = generatePassword({ length: 16, uppercase: false, lowercase: false, numbers: false, symbols: false })
    expect(pw).toMatch(/^[a-z]{16}$/)
  })

  it('produces unique outputs across runs', () => {
    const set = new Set(Array.from({ length: 25 }, () => generatePassword({ length: 20 })))
    expect(set.size).toBe(25)
  })

  it('estimates strength accurately', () => {
    expect(estimatePasswordStrength('').score).toBe(1)
    expect(estimatePasswordStrength('abc').label).toBe('Weak')
    expect(estimatePasswordStrength(generatePassword({ length: 24 })).score).toBe(4)
  })
})

describe('peekUrl (security guard)', () => {
  it('allows valid http and https URLs', () => {
    expect(sanitizePeekUrl('https://example.com/page')).toBe('https://example.com/page')
    expect(sanitizePeekUrl('http://localhost:3000/test')).toBe('http://localhost:3000/test')
  })

  it('blocks dangerous and non-web protocols', () => {
    expect(sanitizePeekUrl('javascript:alert(1)')).toBeNull()
    expect(sanitizePeekUrl('vbscript:msgbox(1)')).toBeNull()
    expect(sanitizePeekUrl('data:text/html,<script>alert(1)</script>')).toBeNull()
    expect(sanitizePeekUrl('file:///etc/passwd')).toBeNull()
    expect(sanitizePeekUrl('ms-msdt:/id PCWDiagnostic')).toBeNull()
    expect(sanitizePeekUrl('ftp://example.com/file')).toBeNull()
    expect(sanitizePeekUrl('about:blank')).toBeNull()
  })

  it('rejects empty, non-string, and oversized URLs', () => {
    expect(sanitizePeekUrl('')).toBeNull()
    expect(sanitizePeekUrl(null)).toBeNull()
    expect(sanitizePeekUrl(123)).toBeNull()
    expect(sanitizePeekUrl(`https://example.com/${'a'.repeat(9000)}`)).toBeNull()
  })

  it('extracts clean host label without www', () => {
    expect(peekHostLabel('https://www.github.com/arzurlab')).toBe('github.com')
  })
})

describe('aiSkills & cross-tab context', () => {
  it('validates and trims skill inputs with strict length caps', () => {
    expect(sanitizeSkillInput('', 'prompt')).toBeNull()
    expect(sanitizeSkillInput('Label', '   ')).toBeNull()
    const long = sanitizeSkillInput('A'.repeat(100), 'B'.repeat(2000))
    expect(long?.label).toHaveLength(MAX_SKILL_LABEL)
    expect(long?.prompt).toHaveLength(MAX_SKILL_PROMPT)
  })

  it('packs multiple tabs while staying within context budget', () => {
    const big = 'x'.repeat(20_000)
    const packed = buildCrossTabContext([
      { title: 'Tab 1', url: 'https://a.example', text: big },
      { title: 'Tab 2', url: 'https://b.example', text: big },
      { title: 'Tab 3', url: 'https://c.example', text: big }
    ])
    expect(packed.length).toBeLessThanOrEqual(MAX_TOTAL_CONTEXT_CHARS)
    expect(packed).toContain('Active tab: Tab 1')
    expect(packed).toContain('Referenced tab 1: Tab 2')
    expect(packed).toContain('Referenced tab 2: Tab 3')
  })

  it('returns empty string when no source has text', () => {
    expect(buildCrossTabContext([{ title: 'Empty', url: 'https://example.com', text: '   ' }])).toBe('')
  })
})

describe('commandActions (> smart actions)', () => {
  it('detects > action queries without affecting normal queries', () => {
    expect(isActionQuery('> dark')).toBe(true)
    expect(isActionQuery('  >')).toBe(true)
    expect(isActionQuery('https://example.com')).toBe(false)
    expect(isActionQuery('!g hello')).toBe(false)
  })

  it('returns all actions for bare > and filters by keyword', () => {
    expect(filterCommandActions('>')).toHaveLength(COMMAND_ACTIONS.length)
    expect(filterCommandActions('> tts').some((a) => a.id === 'read-aloud')).toBe(true)
    expect(filterCommandActions('> ollama').some((a) => a.id === 'ask-page')).toBe(true)
    expect(filterCommandActions('> non-existent-xyz')).toHaveLength(0)
  })
})

describe('qrCode (local privacy-preserving generation)', () => {
  it('generates a local PNG data URL with no external server', async () => {
    const dataUrl = await generateLocalQrDataUrl('https://example.com/secret?token=123', 256)
    expect(dataUrl.startsWith('data:image/png;base64,')).toBe(true)
    expect(dataUrl.length).toBeGreaterThan(200)
  })

  it('rejects empty or oversized input', async () => {
    await expect(generateLocalQrDataUrl('   ')).rejects.toThrow()
    await expect(generateLocalQrDataUrl('a'.repeat(5000))).rejects.toThrow()
  })
})

describe('aiProvider (SSRF & TLS security)', () => {
  it('allows https remote endpoints and http loopback endpoints', () => {
    expect(validateAiBaseUrl('https://api.openai.com/v1')).toEqual({ ok: true, url: 'https://api.openai.com/v1' })
    expect(validateAiBaseUrl('http://127.0.0.1:1234/v1/')).toEqual({ ok: true, url: 'http://127.0.0.1:1234/v1' })
    expect(validateAiBaseUrl('http://localhost:11434/v1')).toEqual({ ok: true, url: 'http://localhost:11434/v1' })
  })

  it('blocks insecure remote http, private LAN IPs, and non-http schemes', () => {
    expect(validateAiBaseUrl('http://api.openai.com/v1').ok).toBe(false)
    expect(validateAiBaseUrl('https://192.168.1.1/v1').ok).toBe(false)
    expect(validateAiBaseUrl('https://10.0.0.1/v1').ok).toBe(false)
    expect(validateAiBaseUrl('https://169.254.169.254/latest/meta-data').ok).toBe(false)
    expect(validateAiBaseUrl('file:///etc/passwd').ok).toBe(false)
    expect(validateAiBaseUrl('javascript:alert(1)').ok).toBe(false)
  })
})
