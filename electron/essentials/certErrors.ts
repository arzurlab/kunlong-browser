import { app, type Session, type WebContents } from 'electron'

/**
 * Sites with a certificate the computer does not trust (routers, firewalls, printers and company
 * servers often use their own). Like Chrome and Edge, the user may continue after a warning:
 * for that one site and that exact certificate, until the browser restarts. If the site later shows
 * a different certificate, the warning comes back.
 */

interface Failure {
  host: string
  fingerprint: string
  error: string
}

/** Errors no browser lets you skip */
const NEVER_ALLOWED = new Set(['net::ERR_CERT_REVOKED', 'net::ERR_SSL_PINNED_KEY_NOT_IN_CERT_CHAIN', 'net::ERR_CERT_VALIDITY_TOO_LONG'])

const lastFailure = new WeakMap<WebContents, Failure>()
const allowed = new WeakMap<Session, Set<string>>()

const hostOf = (url: string): string => {
  try {
    return new URL(url).host
  } catch {
    return ''
  }
}

export function initCertificateErrors(): void {
  app.on('certificate-error', (event, contents, url, error, certificate, callback, isMainFrame) => {
    const host = hostOf(url)
    if (host && allowed.get(contents.session)?.has(`${host}|${certificate.fingerprint}`)) {
      event.preventDefault()
      callback(true)
      return
    }
    // Remembered so the error page can offer "Continue" for exactly this certificate
    if (isMainFrame && host) lastFailure.set(contents, { host, fingerprint: certificate.fingerprint, error })
    callback(false)
  })
}

/** The user chose "Continue to <site> (unsafe)" on the error page of this tab */
export function allowCertificate(contents: WebContents, url: string): boolean {
  const failure = lastFailure.get(contents)
  const host = hostOf(url)
  if (!failure || !host || failure.host !== host || NEVER_ALLOWED.has(failure.error)) return false
  let set = allowed.get(contents.session)
  if (!set) allowed.set(contents.session, (set = new Set()))
  set.add(`${host}|${failure.fingerprint}`)
  return true
}

/** The user skipped a certificate warning for this site (shown as "Not secure") */
export function isCertificateOverridden(ses: Session, url: string): boolean {
  const host = hostOf(url)
  return !!host && [...(allowed.get(ses) ?? [])].some((key) => key.startsWith(`${host}|`))
}
