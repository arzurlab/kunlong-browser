const GOOGLE_ACCOUNTS_HOST_RE = /(?:^|\.)accounts\.google\.(?:com|[a-z]{2}|(?:com|co)\.[a-z]{2})$/i
const GOOGLE_SIGNIN_REJECTED_PATH_RE = /\/(?:v\d+\/)?signin\/rejected(?:\/|$)/i
const MAX_EXTERNAL_URL_LENGTH = 1800
export const GMAIL_URL = 'https://mail.google.com/mail/'
export const GOOGLE_ACCOUNT_URL = 'https://accounts.google.com/'

// Read only the service hint from nested Accounts URLs. Never replay a
// rejected flow, a browser-specific account index or its request parameters.
function isGmailRequest(url: URL): boolean {
  for (let depth = 0; depth < 6; depth++) {
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false
    if (url.hostname === 'mail.google.com') return true
    if (url.hostname !== 'accounts.google.com') return false
    if (url.searchParams.get('service') === 'mail') return true
    const next = url.searchParams.get('continue')
    if (!next) return false
    url = new URL(next)
  }
  return false
}

function googleDestination(value: string): URL | undefined {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return
    if (!/(^|\.)google\.com$|^(www\.)?youtube\.com$/.test(url.hostname)) return
    if (url.hostname === 'accounts.google.com') return
    return url
  } catch {
    return
  }
}

/**
 * Returns true when the URL is a Google sign-in rejection page
 * (e.g. "Couldn't sign you in — This browser or app may not be secure").
 */
export function isGoogleSignInRejectedUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false
    return GOOGLE_ACCOUNTS_HOST_RE.test(parsed.hostname) && GOOGLE_SIGNIN_REJECTED_PATH_RE.test(parsed.pathname)
  } catch {
    return false
  }
}

/**
 * Converts a Google sign-in URL (which is often >2000 chars and exceeds
 * Windows ShellExecute limits, or re-opens the error screen) into a clean, short
 * Google Sign-In URL suitable for opening in the system default browser.
 */
export function buildExternalGoogleSignInUrl(rawUrl: string | null | undefined): string {
  const fallback = GOOGLE_ACCOUNT_URL
  if (!rawUrl || typeof rawUrl !== 'string') return fallback
  try {
    const parsed = new URL(rawUrl)
    if (isGmailRequest(parsed)) return GMAIL_URL
    const target = new URL('https://accounts.google.com/ServiceLogin')
    const continueParam = parsed.searchParams.get('continue')
    const cont = continueParam && googleDestination(continueParam)
    if (cont) target.searchParams.set('continue', cont.toString())
    const serviceParam = parsed.searchParams.get('service')
    if (serviceParam && /^[a-z0-9_-]{1,64}$/i.test(serviceParam)) {
      target.searchParams.set('service', serviceParam)
    }
    const result = target.searchParams.toString() ? target.toString() : fallback
    return result.length <= MAX_EXTERNAL_URL_LENGTH ? result : fallback
  } catch {
    return fallback
  }
}
