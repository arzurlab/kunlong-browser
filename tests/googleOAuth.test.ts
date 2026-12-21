import crypto from 'crypto'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

let encryptionAvailable = true
let mockUserDataDir = ''
const openExternalMock = vi.fn(async (_url: string) => undefined)

vi.mock('electron', () => ({
  app: {
    getPath: () => mockUserDataDir,
    getVersion: () => '0.0.0-test'
  },
  safeStorage: {
    isEncryptionAvailable: () => encryptionAvailable,
    encryptString: (s: string) => Buffer.from(`cipher:${s}`, 'utf-8'),
    decryptString: (b: Buffer) => {
      const str = b.toString('utf-8')
      if (!str.startsWith('cipher:')) throw new Error('Invalid ciphertext')
      return str.slice('cipher:'.length)
    }
  },
  shell: {
    openExternal: (url: string) => openExternalMock(url)
  }
}))

vi.mock('../electron/storage/paths', () => ({
  getAppPaths: () => ({
    userDataDir: mockUserDataDir,
    channelMeta: { channel: 'stable', displayName: 'Kunlong' }
  })
}))

import {
  buildAuthUrl,
  buildPkcePair,
  getGoogleAuthStatus,
  getStoredGoogleTokens,
  isGoogleOAuthConfigured,
  signInWithGoogle,
  signOutGoogle
} from '../electron/auth/googleOAuth'

describe('googleOAuth', () => {
  const originalClientId = process.env.GOOGLE_CLIENT_ID
  const originalClientSecret = process.env.GOOGLE_CLIENT_SECRET
  const originalFetch = globalThis.fetch

  beforeEach(() => {
    mockUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kunlong-oauth-test-'))
    encryptionAvailable = true
    openExternalMock.mockReset()
    openExternalMock.mockResolvedValue(undefined)
    delete process.env.GOOGLE_CLIENT_ID
    delete process.env.GOOGLE_CLIENT_SECRET
  })

  afterEach(() => {
    globalThis.fetch = originalFetch
    if (originalClientId === undefined) delete process.env.GOOGLE_CLIENT_ID
    else process.env.GOOGLE_CLIENT_ID = originalClientId
    if (originalClientSecret === undefined) delete process.env.GOOGLE_CLIENT_SECRET
    else process.env.GOOGLE_CLIENT_SECRET = originalClientSecret
    try {
      fs.rmSync(mockUserDataDir, { recursive: true, force: true })
    } catch {}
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

  it('reports unconfigured when missing, and supports both GOOGLE_CLIENT_ID and google-oauth.json', async () => {
    expect(isGoogleOAuthConfigured()).toBe(false)
    await expect(signInWithGoogle()).rejects.toThrow(/GOOGLE_CLIENT_ID/)

    process.env.GOOGLE_CLIENT_ID = '   '
    expect(isGoogleOAuthConfigured()).toBe(false)

    fs.writeFileSync(
      path.join(mockUserDataDir, 'google-oauth.json'),
      JSON.stringify({ clientId: 'desktop-file-client-id.apps.googleusercontent.com' }),
      'utf-8'
    )
    expect(isGoogleOAuthConfigured()).toBe(true)
  })

  it('completes loopback OAuth via shell.openExternal, closes server, and encrypts tokens with safeStorage (never plain text)', async () => {
    process.env.GOOGLE_CLIENT_ID = 'desktop-client.apps.googleusercontent.com'

    openExternalMock.mockImplementation(async (authUrlStr: string) => {
      const authUrl = new URL(authUrlStr)
      const redirectUri = authUrl.searchParams.get('redirect_uri')!
      const state = authUrl.searchParams.get('state')!
      expect(redirectUri).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/callback$/)
      // Simulate Google redirecting the user's system browser back to the temporary loopback server
      const callbackUrl = `${redirectUri}?code=test-auth-code-789&state=${encodeURIComponent(state)}`
      const cbRes = await originalFetch(callbackUrl)
      expect(cbRes.status).toBe(200)
    })

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const u = String(input)
      if (u === 'https://oauth2.googleapis.com/token') {
        return new Response(
          JSON.stringify({
            access_token: 'ya29.super-secret-access-token',
            refresh_token: '1//super-secret-refresh-token',
            expires_in: 3600,
            token_type: 'Bearer'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        )
      }
      if (u === 'https://openidconnect.googleapis.com/v1/userinfo') {
        return new Response(
          JSON.stringify({
            sub: '1234567890',
            email: 'alice@example.com',
            name: 'Alice Example'
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        )
      }
      if (u === 'https://oauth2.googleapis.com/revoke') {
        return new Response('', { status: 200 })
      }
      throw new Error(`Unexpected fetch URL: ${u}`)
    }) as any

    const status = await signInWithGoogle(5000)
    expect(status.configured).toBe(true)
    expect(status.user).toEqual({ id: '1234567890', email: 'alice@example.com', name: 'Alice Example' })
    expect(openExternalMock).toHaveBeenCalledTimes(1)

    // Verify plain-text tokens NEVER appear anywhere in google-account.json
    const rawDisk = fs.readFileSync(path.join(mockUserDataDir, 'google-account.json'), 'utf-8')
    expect(rawDisk).not.toContain('ya29.super-secret-access-token')
    expect(rawDisk).not.toContain('1//super-secret-refresh-token')
    expect(JSON.parse(rawDisk).encryptedTokens).toMatch(/^enc:/)

    // Verify encrypted tokens decrypt cleanly via safeStorage
    const decrypted = getStoredGoogleTokens()
    expect(decrypted?.access_token).toBe('ya29.super-secret-access-token')
    expect(decrypted?.refresh_token).toBe('1//super-secret-refresh-token')

    // Verify temporary loopback server is closed and no longer listening
    const usedRedirect = new URL(openExternalMock.mock.calls[0][0]).searchParams.get('redirect_uri')!
    await expect(originalFetch(usedRedirect)).rejects.toThrow()

    signOutGoogle()
    expect(getGoogleAuthStatus().user).toBeNull()
    expect(fs.existsSync(path.join(mockUserDataDir, 'google-account.json'))).toBe(false)
    // Verify best-effort token revocation request was sent to Google on sign-out
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'https://oauth2.googleapis.com/revoke',
      expect.objectContaining({ method: 'POST' })
    )
  })

  it('refuses to store plain-text tokens if safeStorage encryption is unavailable', async () => {
    let callback!: Promise<Response>
    process.env.GOOGLE_CLIENT_ID = 'desktop-client.apps.googleusercontent.com'
    encryptionAvailable = false

    openExternalMock.mockImplementation(async (authUrlStr: string) => {
      const authUrl = new URL(authUrlStr)
      const redirectUri = authUrl.searchParams.get('redirect_uri')!
      const state = authUrl.searchParams.get('state')!
      callback = originalFetch(`${redirectUri}?code=code-123&state=${encodeURIComponent(state)}`)
      await callback
    })

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const u = String(input)
      if (u === 'https://oauth2.googleapis.com/token') {
        return new Response(JSON.stringify({ access_token: 'secret-token-plain' }), { status: 200 })
      }
      return new Response(JSON.stringify({ sub: '1', email: 'a@b.com', name: 'A' }), { status: 200 })
    }) as any

    await expect(signInWithGoogle(5000)).rejects.toThrow(/safeStorage/)
    const response = await callback
    expect(response.status).toBe(500)
    expect(await response.text()).toContain('Sign-in failed')
    expect(fs.existsSync(path.join(mockUserDataDir, 'google-account.json'))).toBe(false)
  })
})
