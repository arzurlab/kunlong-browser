import crypto from 'crypto'
import fs from 'fs'
import http from 'http'
import path from 'path'
import { safeStorage, shell } from 'electron'
import { getAppPaths } from '../storage/paths'

export interface GoogleAccountUser {
  id: string
  email: string
  name: string
  picture?: string
}

export interface GoogleAuthStatus {
  configured: boolean
  user: GoogleAccountUser | null
}

export interface GoogleOAuthConfig {
  clientId: string
  clientSecret?: string
}

export interface PkcePair {
  codeVerifier: string
  codeChallenge: string
  codeChallengeMethod: 'S256'
}

interface StoredGoogleAccount {
  user: GoogleAccountUser
  encryptedTokens?: string
  updatedAt: string
}

interface TokenResponse {
  access_token: string
  refresh_token?: string
  id_token?: string
  expires_in?: number
  scope?: string
  token_type?: string
}

export interface StoredGoogleTokens {
  access_token: string
  refresh_token?: string
  id_token?: string
  expires_in?: number
  scope?: string
  token_type?: string
  saved_at: number
}

declare const __BUNDLED_GOOGLE_CLIENT_ID__: string | undefined

const GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth'
const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token'
const GOOGLE_REVOKE_ENDPOINT = 'https://oauth2.googleapis.com/revoke'
const GOOGLE_USERINFO_ENDPOINT = 'https://openidconnect.googleapis.com/v1/userinfo'
const DEFAULT_SCOPE = 'openid email profile'
const DEFAULT_TIMEOUT_MS = 3 * 60 * 1000
const ACCOUNT_FILE_NAME = 'google-account.json'
const OAUTH_CONFIG_FILE_NAME = 'google-oauth.json'

let activeServer: http.Server | null = null

export function getGoogleOAuthConfig(): GoogleOAuthConfig | null {
  const envClientId = process.env.GOOGLE_CLIENT_ID?.trim()
  if (envClientId) {
    const envClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim()
    return envClientSecret ? { clientId: envClientId, clientSecret: envClientSecret } : { clientId: envClientId }
  }

  try {
    const configPath = path.join(getAppPaths().userDataDir, OAUTH_CONFIG_FILE_NAME)
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as Partial<GoogleOAuthConfig>
      const fileClientId = typeof parsed?.clientId === 'string' ? parsed.clientId.trim() : ''
      if (fileClientId) {
        const fileClientSecret = typeof parsed?.clientSecret === 'string' ? parsed.clientSecret.trim() : ''
        return fileClientSecret ? { clientId: fileClientId, clientSecret: fileClientSecret } : { clientId: fileClientId }
      }
    }
  } catch {
    // Ignore malformed optional config file
  }

  // Build-time public Desktop App Client ID (never includes a client secret)
  const bundledClientId =
    typeof __BUNDLED_GOOGLE_CLIENT_ID__ === 'string' ? __BUNDLED_GOOGLE_CLIENT_ID__.trim() : ''
  if (bundledClientId) {
    return { clientId: bundledClientId }
  }

  return null
}

export function isGoogleOAuthConfigured(): boolean {
  return getGoogleOAuthConfig() !== null
}

export function buildPkcePair(): PkcePair {
  const codeVerifier = crypto.randomBytes(32).toString('base64url')
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url')
  return {
    codeVerifier,
    codeChallenge,
    codeChallengeMethod: 'S256'
  }
}

export function buildAuthUrl(params: {
  clientId: string
  redirectUri: string
  state: string
  codeChallenge: string
  scope?: string
}): string {
  const url = new URL(GOOGLE_AUTH_ENDPOINT)
  url.searchParams.set('client_id', params.clientId)
  url.searchParams.set('redirect_uri', params.redirectUri)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', params.scope || DEFAULT_SCOPE)
  url.searchParams.set('state', params.state)
  url.searchParams.set('code_challenge', params.codeChallenge)
  url.searchParams.set('code_challenge_method', 'S256')
  url.searchParams.set('access_type', 'offline')
  url.searchParams.set('prompt', 'select_account')
  return url.toString()
}

function getAccountFilePath(): string {
  return path.join(getAppPaths().userDataDir, ACCOUNT_FILE_NAME)
}

function isSafeStorageAvailable(): boolean {
  try {
    return safeStorage.isEncryptionAvailable()
  } catch {
    return false
  }
}

function encryptTokens(tokens: TokenResponse): string {
  if (!isSafeStorageAvailable()) {
    throw new Error('OS credential encryption (safeStorage) is unavailable; refusing to store OAuth tokens in plain text.')
  }
  const serialized = JSON.stringify({
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    id_token: tokens.id_token,
    expires_in: tokens.expires_in,
    scope: tokens.scope,
    token_type: tokens.token_type,
    saved_at: Date.now()
  })
  return `enc:${safeStorage.encryptString(serialized).toString('base64')}`
}

export function getStoredGoogleTokens(): StoredGoogleTokens | null {
  if (!isSafeStorageAvailable()) return null
  const stored = readStoredAccount()
  if (!stored?.encryptedTokens || !stored.encryptedTokens.startsWith('enc:')) return null
  try {
    const cipher = Buffer.from(stored.encryptedTokens.slice(4), 'base64')
    const json = safeStorage.decryptString(cipher)
    const parsed = JSON.parse(json) as Partial<StoredGoogleTokens>
    if (!parsed || typeof parsed.access_token !== 'string' || !parsed.access_token) return null
    return {
      access_token: parsed.access_token,
      ...(typeof parsed.refresh_token === 'string' ? { refresh_token: parsed.refresh_token } : {}),
      ...(typeof parsed.id_token === 'string' ? { id_token: parsed.id_token } : {}),
      ...(typeof parsed.expires_in === 'number' ? { expires_in: parsed.expires_in } : {}),
      ...(typeof parsed.scope === 'string' ? { scope: parsed.scope } : {}),
      ...(typeof parsed.token_type === 'string' ? { token_type: parsed.token_type } : {}),
      saved_at: typeof parsed.saved_at === 'number' ? parsed.saved_at : 0
    }
  } catch {
    return null
  }
}

function readStoredAccount(): StoredGoogleAccount | null {
  try {
    const filePath = getAccountFilePath()
    if (!fs.existsSync(filePath)) return null
    const raw = fs.readFileSync(filePath, 'utf-8')
    const parsed = JSON.parse(raw) as Partial<StoredGoogleAccount>
    const user = parsed?.user
    if (
      !user ||
      typeof user.id !== 'string' ||
      typeof user.email !== 'string' ||
      typeof user.name !== 'string'
    ) {
      return null
    }
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        ...(typeof user.picture === 'string' && user.picture ? { picture: user.picture } : {})
      },
      ...(typeof parsed.encryptedTokens === 'string' && parsed.encryptedTokens.startsWith('enc:')
        ? { encryptedTokens: parsed.encryptedTokens }
        : {}),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString()
    }
  } catch {
    return null
  }
}

function saveStoredAccount(user: GoogleAccountUser, tokens: TokenResponse): void {
  const encryptedTokens = encryptTokens(tokens)
  const filePath = getAccountFilePath()
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  const record: StoredGoogleAccount = {
    user,
    encryptedTokens,
    updatedAt: new Date().toISOString()
  }
  const tmpPath = `${filePath}.tmp`
  fs.writeFileSync(tmpPath, JSON.stringify(record, null, 2), { encoding: 'utf-8', mode: 0o600 })
  fs.renameSync(tmpPath, filePath)
}

export function getGoogleAuthStatus(): GoogleAuthStatus {
  const stored = readStoredAccount()
  return {
    configured: isGoogleOAuthConfigured(),
    user: stored ? stored.user : null
  }
}

async function revokeTokenBestEffort(token: string | undefined): Promise<void> {
  if (!token) return
  try {
    await fetch(GOOGLE_REVOKE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ token }).toString(),
      signal: AbortSignal.timeout(5000)
    })
  } catch {
    // Best-effort revocation; local account file is always deleted regardless of network state
  }
}

export function signOutGoogle(): { ok: true } {
  const storedTokens = getStoredGoogleTokens()
  if (storedTokens) {
    void revokeTokenBestEffort(storedTokens.refresh_token || storedTokens.access_token)
  }
  try {
    const filePath = getAccountFilePath()
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }
  } catch {
    // Ignore cleanup errors during sign-out
  }
  return { ok: true }
}

function statesMatch(received: string | null, expected: string): boolean {
  if (!received) return false
  const a = Buffer.from(received, 'utf-8')
  const b = Buffer.from(expected, 'utf-8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

function renderCallbackHtml(title: string, message: string): string {
  const escape = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escape(title)}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      background: #0f1115;
      color: #f3f4f6;
    }
    .card {
      max-width: 420px;
      padding: 28px 32px;
      border-radius: 14px;
      background: #171a21;
      border: 1px solid #2a2f3a;
      text-align: center;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
    }
    h1 { font-size: 18px; margin: 0 0 10px; font-weight: 600; }
    p { font-size: 14px; margin: 0; color: #b4bcc8; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${escape(title)}</h1>
    <p>${escape(message)}</p>
  </div>
</body>
</html>`
}

async function exchangeCodeForTokens(params: {
  code: string
  codeVerifier: string
  redirectUri: string
  config: GoogleOAuthConfig
}): Promise<TokenResponse> {
  const body = new URLSearchParams({
    client_id: params.config.clientId,
    code: params.code,
    code_verifier: params.codeVerifier,
    grant_type: 'authorization_code',
    redirect_uri: params.redirectUri
  })
  if (params.config.clientSecret) {
    body.set('client_secret', params.config.clientSecret)
  }

  const res = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString()
  })

  if (!res.ok) {
    throw new Error(`Google token exchange failed (${res.status})`)
  }

  const data = (await res.json()) as Partial<TokenResponse>
  if (!data || typeof data.access_token !== 'string' || !data.access_token) {
    throw new Error('Google token response did not include an access token')
  }
  return data as TokenResponse
}

async function fetchUserProfile(accessToken: string): Promise<GoogleAccountUser> {
  const res = await fetch(GOOGLE_USERINFO_ENDPOINT, {
    headers: { Authorization: `Bearer ${accessToken}` }
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch Google user profile (${res.status})`)
  }

  const data = (await res.json()) as Record<string, unknown>
  const id = typeof data.sub === 'string' ? data.sub : ''
  const email = typeof data.email === 'string' ? data.email : ''
  const name = typeof data.name === 'string' && data.name.trim() ? data.name.trim() : email
  const picture = typeof data.picture === 'string' && data.picture ? data.picture : undefined

  if (!id || !email) {
    throw new Error('Google user profile response is missing required fields')
  }

  return {
    id,
    email,
    name,
    ...(picture ? { picture } : {})
  }
}

export async function signInWithGoogle(timeoutMs = DEFAULT_TIMEOUT_MS): Promise<GoogleAuthStatus> {
  const config = getGoogleOAuthConfig()
  if (!config) {
    throw new Error(
      'Google OAuth is not configured. Set GOOGLE_CLIENT_ID in .env (development) or google-oauth.json in your Kunlong user data folder.'
    )
  }

  if (activeServer) {
    try {
      activeServer.close()
    } catch {
      // Ignore close errors
    }
    activeServer = null
  }

  const state = crypto.randomBytes(24).toString('base64url')
  const pkce = buildPkcePair()

  const { code, redirectUri, response } = await new Promise<{
    code: string
    redirectUri: string
    response: http.ServerResponse
  }>((resolve, reject) => {
    let settled = false
    let port = 0
    let timer: ReturnType<typeof setTimeout> | null = null

    const cleanup = () => {
      if (timer) {
        clearTimeout(timer)
        timer = null
      }
      if (activeServer === server) {
        activeServer = null
      }
      try {
        server.close()
      } catch {
        // Ignore close errors
      }
    }

    const finishError = (err: Error) => {
      if (settled) return
      settled = true
      cleanup()
      reject(err)
    }

    const finishOk = (authCode: string, response: http.ServerResponse) => {
      if (settled) return
      settled = true
      cleanup()
      resolve({ code: authCode, redirectUri: `http://127.0.0.1:${port}/callback`, response })
    }

    const server = http.createServer((req, res) => {
      res.setHeader('Cache-Control', 'no-store')
      if (settled) {
        res.writeHead(410).end()
        return
      }
      const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${port}`)
      if (reqUrl.pathname !== '/callback') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('Not found')
        return
      }

      const errorParam = reqUrl.searchParams.get('error')
      const stateParam = reqUrl.searchParams.get('state')
      const codeParam = reqUrl.searchParams.get('code')

      if (!statesMatch(stateParam, state)) {
        res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(
          renderCallbackHtml(
            'Sign-in failed',
            'State verification failed. Please close this tab and try again in Kunlong.'
          )
        )
        finishError(new Error('OAuth state mismatch'))
        return
      }

      if (errorParam) {
        res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(
          renderCallbackHtml(
            'Sign-in cancelled',
            'Google did not complete sign-in. You can close this tab and return to Kunlong.'
          )
        )
        finishError(new Error(`Google sign-in returned error: ${errorParam}`))
        return
      }

      if (!codeParam) {
        res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(
          renderCallbackHtml(
            'Sign-in failed',
            'No authorization code was received. You can close this tab and return to Kunlong.'
          )
        )
        finishError(new Error('Google OAuth callback did not include an authorization code'))
        return
      }

      finishOk(codeParam, res)
    })

    activeServer = server

    server.on('error', (err) => {
      finishError(err instanceof Error ? err : new Error(String(err)))
    })

    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      if (!address || typeof address === 'string') {
        finishError(new Error('Failed to bind local OAuth callback server'))
        return
      }
      port = address.port
      const authUrl = buildAuthUrl({
        clientId: config.clientId,
        redirectUri: `http://127.0.0.1:${port}/callback`,
        state,
        codeChallenge: pkce.codeChallenge
      })

      timer = setTimeout(() => {
        finishError(new Error('Google sign-in timed out'))
      }, timeoutMs)

      Promise.resolve(shell.openExternal(authUrl)).catch((err) => {
        finishError(err instanceof Error ? err : new Error('Failed to open default browser'))
      })
    })
  })

  response.setHeader('Content-Type', 'text/html; charset=utf-8')
  try {
    const tokens = await exchangeCodeForTokens({
      code,
      codeVerifier: pkce.codeVerifier,
      redirectUri,
      config
    })
    const user = await fetchUserProfile(tokens.access_token)
    saveStoredAccount(user, tokens)
    response.end(renderCallbackHtml('Signed in to Kunlong', 'Return to Kunlong. Gmail and other websites use separate sign-ins.'))
    return { configured: true, user }
  } catch (error) {
    response.writeHead(500).end(renderCallbackHtml('Sign-in failed', 'Return to Kunlong for details and try again.'))
    throw error
  }
}
