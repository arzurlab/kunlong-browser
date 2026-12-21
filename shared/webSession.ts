// Shared by the browser process, tab preloads and the renderer.
export const DEFAULT_WEB_PARTITION = 'persist:main'

const SIGN_IN_HOST_SUFFIXES = [
  'accounts.google.com',
  'accounts.youtube.com',
  'myaccount.google.com',
  'gds.google.com',
  'accounts.googleapis.com',
  'oauth2.googleapis.com',
  'consent.google.com',
  'consent.youtube.com',
  'login.microsoftonline.com',
  'login.microsoft.com',
  'login.live.com',
  'appleid.apple.com',
  'idmsa.apple.com'
]

const GOOGLE_ACCOUNTS_CCTLD_RE = /(?:^|\.)accounts\.google\.(?:com|[a-z]{2}|(?:com|co)\.[a-z]{2})$/i

export function isSignInHostname(hostname: string | null | undefined): boolean {
  if (!hostname || typeof hostname !== 'string') return false
  const h = hostname.toLowerCase().trim()
  if (!h) return false
  return (
    GOOGLE_ACCOUNTS_CCTLD_RE.test(h) ||
    SIGN_IN_HOST_SUFFIXES.some((domain) => h === domain || h.endsWith(`.${domain}`))
  )
}

export function isSignInUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false
  try {
    return isSignInHostname(new URL(rawUrl).hostname)
  } catch {
    return false
  }
}
