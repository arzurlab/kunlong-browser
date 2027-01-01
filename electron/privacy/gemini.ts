const GEMINI_ORIGIN = 'https://gemini.google.com'

/** Gemini loads a same-origin connectivity check with a random six-character cache key. */
export function isGeminiConnectivityCheck(
  url: URL,
  pageOrigin: string,
  method: string,
  resourceType: string
): boolean {
  return (
    pageOrigin === GEMINI_ORIGIN &&
    url.origin === GEMINI_ORIGIN &&
    url.pathname === '/generate_204' &&
    method === 'GET' &&
    resourceType === 'image' &&
    /^\?[\w-]{6}$/.test(url.search)
  )
}
