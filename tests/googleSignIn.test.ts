import { describe, expect, it } from 'vitest'
import { buildExternalGoogleSignInUrl, isGoogleSignInRejectedUrl } from '../src/lib/googleSignIn'

describe('isGoogleSignInRejectedUrl', () => {
  it('matches Google sign-in rejected URLs across .com and ccTLDs', () => {
    expect(isGoogleSignInRejectedUrl('https://accounts.google.com/v3/signin/rejected?continue=https://mail.google.com')).toBe(true)
    expect(isGoogleSignInRejectedUrl('https://accounts.google.com/signin/rejected')).toBe(true)
    expect(isGoogleSignInRejectedUrl('https://accounts.google.co.uk/v3/signin/rejected?hl=en')).toBe(true)
    expect(isGoogleSignInRejectedUrl('https://accounts.google.com.vn/v3/signin/rejected')).toBe(true)
    expect(isGoogleSignInRejectedUrl('https://accounts.google.de/signin/rejected/')).toBe(true)
    expect(isGoogleSignInRejectedUrl('https://sub.accounts.google.co.jp/v3/signin/rejected')).toBe(true)
  })

  it('rejects normal sign-in, spoofed hosts, non-http(s) schemes, and invalid input', () => {
    expect(isGoogleSignInRejectedUrl('https://accounts.google.com/v3/signin/identifier')).toBe(false)
    expect(isGoogleSignInRejectedUrl('https://accounts.google.com/o/oauth2/v2/auth')).toBe(false)
    expect(isGoogleSignInRejectedUrl('https://accounts.google.evil.com/v3/signin/rejected')).toBe(false)
    expect(isGoogleSignInRejectedUrl('https://myaccounts.google.com/v3/signin/rejected')).toBe(false)
    expect(isGoogleSignInRejectedUrl('https://example.com/v3/signin/rejected')).toBe(false)
    expect(isGoogleSignInRejectedUrl('file:///signin/rejected')).toBe(false)
    expect(isGoogleSignInRejectedUrl('javascript:alert(1)')).toBe(false)
    expect(isGoogleSignInRejectedUrl('')).toBe(false)
    expect(isGoogleSignInRejectedUrl(null)).toBe(false)
    expect(isGoogleSignInRejectedUrl(undefined)).toBe(false)
    expect(isGoogleSignInRejectedUrl('not-a-url')).toBe(false)
  })
})

describe('buildExternalGoogleSignInUrl', () => {
  it('replaces /signin/rejected with a clean ServiceLogin URL preserving continue & service', () => {
    const out = buildExternalGoogleSignInUrl(
      'https://accounts.google.com/v3/signin/rejected?continue=https%3A%2F%2Fmail.google.com%2Fmail%2F&service=mail&dsh=S-123456&ifkv=huge-token'
    )
    const parsed = new URL(out)
    expect(parsed.origin).toBe('https://accounts.google.com')
    expect(parsed.pathname).toBe('/ServiceLogin')
    expect(parsed.searchParams.get('continue')).toBe('https://mail.google.com/mail/')
    expect(parsed.searchParams.get('service')).toBe('mail')
    expect(parsed.searchParams.has('dsh')).toBe(false)
    expect(parsed.searchParams.has('ifkv')).toBe(false)
  })

  it('falls back to https://accounts.google.com/ when continue is missing, invalid, or oversized', () => {
    expect(buildExternalGoogleSignInUrl('https://accounts.google.com/v3/signin/rejected')).toBe('https://accounts.google.com/')
    expect(buildExternalGoogleSignInUrl('https://accounts.google.com/v3/signin/rejected?continue=javascript:alert(1)')).toBe(
      'https://accounts.google.com/'
    )
    const hugeContinue = 'https://mail.google.com/?x=' + 'a'.repeat(2500)
    expect(
      buildExternalGoogleSignInUrl(`https://accounts.google.com/v3/signin/rejected?continue=${encodeURIComponent(hugeContinue)}`)
    ).toBe('https://accounts.google.com/')
  })
})
