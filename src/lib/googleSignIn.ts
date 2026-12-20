const GOOGLE_ACCOUNTS_HOST_RE = /(?:^|\.)accounts\.google\.(?:com|[a-z]{2}|(?:com|co)\.[a-z]{2})$/i
const GOOGLE_SIGNIN_REJECTED_PATH_RE = /\/(?:v\d+\/)?signin\/rejected(?:\/|$)/i
const MAX_EXTERNAL_URL_LENGTH = 1800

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
 * Converts a Google /signin/rejected URL (which is often >2000 chars and exceeds
 * Windows ShellExecute limits, or re-opens the error screen) into a clean, short
 * Google Sign-In URL suitable for opening in the system default browser.
 */
export function buildExternalGoogleSignInUrl(rawUrl: string | null | undefined): string {
  const fallback = 'https://accounts.google.com/'
  if (!rawUrl || typeof rawUrl !== 'string') return fallback
  try {
    const parsed = new URL(rawUrl)
    const target = new URL('https://accounts.google.com/ServiceLogin')
    const continueParam = parsed.searchParams.get('continue')
    if (continueParam) {
      try {
        const cont = new URL(continueParam)
        if (cont.protocol === 'https:' || cont.protocol === 'http:') {
          target.searchParams.set('continue', cont.toString())
        }
      } catch {
        // Ignore malformed continue URL
      }
    }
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
