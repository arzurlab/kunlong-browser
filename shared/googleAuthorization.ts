// Keep the original request byte-for-byte, including PKCE, state and redirect_uri.
export function googleAuthorizationRequest(raw?: string, previous?: string): string | undefined {
  if (!raw || raw.length > 16384 || !raw.startsWith('https://accounts.google.com/') ||
      /[\s\\#"]/.test(raw)) return
  try {
    const { pathname, searchParams } = new URL(raw)
    if (/^\/o\/oauth2\/(?:v2\/)?auth\/?$/.test(pathname)) {
      const required = ['client_id', 'redirect_uri', 'response_type', 'scope']
      if (required.every(key => searchParams.getAll(key).length === 1 && searchParams.get(key))) return raw
      return
    }
    // Google may redirect before the first document commits. Never extract a
    // request from an untrusted "continue" query or forward a rejection page.
    if (/^\/(?:v\d+\/)?(?:signin|ServiceLogin|AccountChooser|o\/oauth2|unsupportedbrowser)(?:\/|$)/i.test(pathname)) {
      return previous
    }
  } catch {
    return
  }
}
