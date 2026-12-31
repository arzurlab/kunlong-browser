import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { GoogleSignInBanner } from '../src/components/AppNotices/GoogleSignInBanner'
import { googleAuthorizationRequest } from '../shared/googleAuthorization'
import { buildExternalGoogleSignInUrl, isGoogleSignInRejectedUrl } from '../src/lib/googleSignIn'

describe('GoogleSignInBanner', () => {
  const render = (url: string): string => renderToStaticMarkup(createElement(GoogleSignInBanner, { url }))

  const request = 'https://accounts.google.com/o/oauth2/auth?client_id=test&response_type=code&scope=test' +
    '&redirect_uri=https%3A%2F%2Fantigravity.google%2Foauth-callback&state=private-state&code_challenge=a_B-1'

  it.each([request, request.replace('/auth?', '/v2/auth?')])('offers the original app request privately', url => {
    expect(googleAuthorizationRequest(url)).toBe(url)
    const markup = render(url)
    expect(markup).toContain('Copy sign-in link')
    expect(markup).toContain('authorize the app')
    expect(markup).not.toContain('private-state')
  })

  it('retains the request through Google redirects only', () => {
    expect(googleAuthorizationRequest('https://accounts.google.com/v3/signin/rejected', request)).toBe(request)
    expect(googleAuthorizationRequest('https://accounts.google.com/o/oauth2/approval', request)).toBe(request)
    expect(googleAuthorizationRequest('https://antigravity.google/oauth-callback', request)).toBeUndefined()
    expect(googleAuthorizationRequest('https://accounts.google.com/', request)).toBeUndefined()
  })

  it.each([request.replace('https:', 'http:'), request.replace('.com/', '.com.evil.test/'),
    request.replace('.com/', '.com@evil.test/'), request + '&redirect_uri=other', request + '#fragment',
    request.replace('client_id=test', 'client_id=')])('does not offer unsafe or ambiguous requests', url => {
    expect(googleAuthorizationRequest(url)).toBeUndefined()
    expect(render(url)).toBe('')
  })

  it.each([
    '/', '/ServiceLogin', '/signin/chooser', '/AccountChooser/signinchooser',
    '/v3/signin/identifier?continue=https://mail.google.com/mail/u/0/',
    '/v3/signin/challenge/pwd', '/v3/signin/challenge/totp', '/o/oauth2/v2/auth',
    '/signin?continue=https://accounts.google.com/v3/signin/rejected'
  ])('stays hidden on %s', path => {
    expect(render('https://accounts.google.com' + path)).toBe('')
  })

  it('shows recovery actions only after rejection and hides them on retry', () => {
    const error = render('https://accounts.google.com/v3/signin/rejected?service=mail')
    expect(error).toContain('Google rejected sign-in')
    expect(error).toContain('Copy Gmail link')
    expect(render('https://accounts.google.com/v3/signin/identifier')).toBe('')
    expect(render('https://mail.google.com/mail/u/0/#inbox')).toBe('')
  })
})

describe('Google destination validation', () => {
  it.each(['http://mail.google.com/', 'https://mail.google.com.evil.test/', 'https://user@mail.google.com/',
    'https://accounts.google.com/signin/rejected', 'https://accounts.google.com/o/oauth2/auth'])(
    'does not forward %s', destination => {
      const url = 'https://accounts.google.com/signin?continue=' + encodeURIComponent(destination)
      expect(buildExternalGoogleSignInUrl(url)).toBe('https://accounts.google.com/')
    }
  )
})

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
  const rejected = 'https://accounts.google.com/v3/signin/rejected?'
  const nested = 'https://accounts.google.com/AccountChooser/signinchooser?continue=' +
    encodeURIComponent('https://mail.google.com/mail/u/1/?authuser=1')

  it.each([
    'service=mail',
    'continue=' + encodeURIComponent(nested),
    'continue=' + encodeURIComponent('https://accounts.google.com/ServiceLogin?service=mail'),
    'continue=' + encodeURIComponent('https://accounts.google.com/AccountChooser?continue=' + encodeURIComponent(nested)),
    'continue=' + encodeURIComponent('https://mail.google.com/mail/?x=' + 'a'.repeat(2500))
  ])('opens Gmail directly without replaying Google sign-in parameters (%#)', query => {
    expect(buildExternalGoogleSignInUrl(rejected + query)).toBe('https://mail.google.com/mail/')
  })

  it('ignores Gmail hints behind a third-party wrapper', () => {
    const fake = 'https://accounts.google.com.example.org/?service=mail'
    expect(buildExternalGoogleSignInUrl(rejected + 'continue=' + encodeURIComponent(fake))).toBe('https://accounts.google.com/')
  })

  it('replaces /signin/rejected with a clean ServiceLogin URL preserving continue & service', () => {
    const out = buildExternalGoogleSignInUrl(
      'https://accounts.google.com/v3/signin/rejected?continue=https%3A%2F%2Fdrive.google.com%2F&service=wise&dsh=S-123456&ifkv=huge-token'
    )
    const parsed = new URL(out)
    expect(parsed.origin).toBe('https://accounts.google.com')
    expect(parsed.pathname).toBe('/ServiceLogin')
    expect(parsed.searchParams.get('continue')).toBe('https://drive.google.com/')
    expect(parsed.searchParams.get('service')).toBe('wise')
    expect(parsed.searchParams.has('dsh')).toBe(false)
    expect(parsed.searchParams.has('ifkv')).toBe(false)
  })

  it('falls back to https://accounts.google.com/ when continue is missing, invalid, or oversized', () => {
    expect(buildExternalGoogleSignInUrl('https://accounts.google.com/v3/signin/rejected')).toBe('https://accounts.google.com/')
    expect(buildExternalGoogleSignInUrl('https://accounts.google.com/v3/signin/rejected?continue=javascript:alert(1)')).toBe(
      'https://accounts.google.com/'
    )
    const hugeContinue = 'https://drive.google.com/?x=' + 'a'.repeat(2500)
    expect(
      buildExternalGoogleSignInUrl(`https://accounts.google.com/v3/signin/rejected?continue=${encodeURIComponent(hugeContinue)}`)
    ).toBe('https://accounts.google.com/')
  })
})
