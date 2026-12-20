import crypto from 'crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  app: {
    getPath: () => '/tmp/kunlong-test',
    getVersion: () => '0.0.0-test'
  },
  safeStorage: {
    isEncryptionAvailable: () => false,
    encryptString: (s: string) => Buffer.from(s, 'utf-8'),
    decryptString: (b: Buffer) => b.toString('utf-8')
  },
  shell: {
    openExternal: vi.fn(async () => undefined)
  }
}))

vi.mock('../electron/storage/paths', () => ({
  getAppPaths: () => ({
    userDataDir: '/tmp/kunlong-google-oauth-test-nonexistent',
    channelMeta: { channel: 'stable', displayName: 'Kunlong' }
  })
}))

import {
  buildAuthUrl,
  buildPkcePair,
  isGoogleOAuthConfigured,
  signInWithGoogle
} from '../electron/auth/googleOAuth'

describe('googleOAuth', () => {
  const originalClientId = process.env.GOOGLE_CLIENT_ID
  const originalClientSecret = process.env.GOOGLE_CLIENT_SECRET

  beforeEach(() => {
    delete process.env.GOOGLE_CLIENT_ID
    delete process.env.GOOGLE_CLIENT_SECRET
  })

  afterEach(() => {
    if (originalClientId === undefined) delete process.env.GOOGLE_CLIENT_ID
    else process.env.GOOGLE_CLIENT_ID = originalClientId
    if (originalClientSecret === undefined) delete process.env.GOOGLE_CLIENT_SECRET
    else process.env.GOOGLE_CLIENT_SECRET = originalClientSecret
  })

  it('generates a valid RFC 7636 PKCE S256 pair', () => {
    const pair = buildPkcePair()
    expect(pair.codeChallengeMethod).toBe('S256')
    expect(pair.codeVerifier.length).toBeGreaterThanOrEqual(43)
    expect(pair.codeVerifier).toMatch(/^[A-Za-z0-9\-._~]+$/)
    const expectedChallenge = crypto
      .createHash('sha256')
      .update(pair.codeVerifier)
      .digest('base64url')
    expect(pair.codeChallenge).toBe(expectedChallenge)

    const other = buildPkcePair()
    expect(other.codeVerifier).not.toBe(pair.codeVerifier)
  })

  it('builds a Google OAuth v2 authorization URL with required PKCE params', () => {
    const url = new URL(
      buildAuthUrl({
        clientId: 'test-client-id.apps.googleusercontent.com',
        redirectUri: 'http://127.0.0.1:43210/callback',
        state: 'state-123',
        codeChallenge: 'challenge-abc'
      })
    )

    expect(url.origin).toBe('https://accounts.google.com')
    expect(url.pathname).toBe('/o/oauth2/v2/auth')
    expect(url.searchParams.get('client_id')).toBe('test-client-id.apps.googleusercontent.com')
    expect(url.searchParams.get('redirect_uri')).toBe('http://127.0.0.1:43210/callback')
    expect(url.searchParams.get('response_type')).toBe('code')
    expect(url.searchParams.get('scope')).toBe('openid email profile')
    expect(url.searchParams.get('state')).toBe('state-123')
    expect(url.searchParams.get('code_challenge')).toBe('challenge-abc')
    expect(url.searchParams.get('code_challenge_method')).toBe('S256')
  })

  it('reports unconfigured and rejects sign-in when GOOGLE_CLIENT_ID is missing', async () => {
    expect(isGoogleOAuthConfigured()).toBe(false)
    await expect(signInWithGoogle()).rejects.toThrow(/GOOGLE_CLIENT_ID/)

    process.env.GOOGLE_CLIENT_ID = '   '
    expect(isGoogleOAuthConfigured()).toBe(false)

    process.env.GOOGLE_CLIENT_ID = 'example-client-id'
    expect(isGoogleOAuthConfigured()).toBe(true)
  })
})
