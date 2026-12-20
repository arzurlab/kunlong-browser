import { session } from 'electron'
import { SHARED_TAB_PARTITION } from './sessions'

/**
 * Search-as-you-type suggestions from the user's search engine (the same public endpoints
 * browsers use). Fetched here because the UI's CSP/CORS can't reach them directly. Requests go
 * through the browsing session, so proxy/Tor settings apply. Never called for private tabs.
 */

const ddgEndpoint = (q: string) =>
  `https://duckduckgo.com/ac/?q=${encodeURIComponent(q)}&type=list`

const ENDPOINTS: Record<string, (q: string) => string> = {
  duckduckgo: ddgEndpoint,
  google: (q) =>
    `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(q)}`,
  // Bing's OpenSearch endpoint returns nothing anymore; qsonhs has its own JSON shape
  bing: (q) => `https://api.bing.com/qsonhs.aspx?q=${encodeURIComponent(q)}`,
  brave: (q) => `https://search.brave.com/api/suggest?q=${encodeURIComponent(q)}`,
  ecosia: (q) => `https://ac.ecosia.org/autocomplete?q=${encodeURIComponent(q)}&type=list`,
  // Startpage has no open public autocomplete API; cleanly fall back to DuckDuckGo OpenSearch
  startpage: ddgEndpoint
}

function extractSuggestionItems(data: unknown): unknown[] {
  if (!data) return []
  // OpenSearch format: [query, [suggestion, ...], ...]
  if (Array.isArray(data)) {
    if (Array.isArray(data[1])) return data[1]
    return data
  }
  if (typeof data === 'object') {
    const obj = data as Record<string, any>
    // Bing format: { AS: { Results: [{ Suggests: [{ Txt }] }] } }
    if (Array.isArray(obj.AS?.Results)) {
      return obj.AS.Results.flatMap((r: any) =>
        Array.isArray(r?.Suggests) ? r.Suggests.map((x: any) => x?.Txt) : []
      )
    }
    // Ecosia / generic object format: { suggestions: [...] } or { results: [...] }
    if (Array.isArray(obj.suggestions)) return obj.suggestions
    if (Array.isArray(obj.results)) return obj.results
  }
  return []
}

function normalizeSuggestionList(rawItems: unknown[], query: string): string[] {
  const seen = new Set<string>([query.toLowerCase()])
  const out: string[] = []
  for (const item of rawItems) {
    let text: string | null = null
    if (typeof item === 'string') {
      text = item
    } else if (item && typeof item === 'object') {
      const candidate =
        (item as any).phrase ??
        (item as any).Txt ??
        (item as any).q ??
        (item as any).text ??
        (item as any).value
      if (typeof candidate === 'string') text = candidate
    }
    if (!text) continue
    const s = text.trim().slice(0, 200)
    if (!s || seen.has(s.toLowerCase())) continue
    seen.add(s.toLowerCase())
    out.push(s)
    if (out.length >= 6) break
  }
  return out
}

async function fetchFromUrl(url: string, query: string): Promise<string[] | null> {
  try {
    const res = await session.fromPartition(SHARED_TAB_PARTITION).fetch(url, {
      signal: AbortSignal.timeout(2500),
      credentials: 'omit',
      cache: 'no-store'
    } as RequestInit)
    if (!res.ok) return null
    const data: unknown = await res.json()
    return normalizeSuggestionList(extractSuggestionItems(data), query)
  } catch {
    return null
  }
}

export async function fetchSearchSuggestions(query: string, engine: string): Promise<string[]> {
  const q = query.trim()
  if (!q || q.length > 200) return []
  const endpoint = ENDPOINTS[engine] || ddgEndpoint
  const primaryUrl = endpoint(q)
  const primary = await fetchFromUrl(primaryUrl, q)
  if (primary !== null) return primary

  // Clean fallback to DuckDuckGo if a specialized suggest endpoint fails or times out
  const fallbackUrl = ddgEndpoint(q)
  if (fallbackUrl !== primaryUrl) {
    const fallback = await fetchFromUrl(fallbackUrl, q)
    if (fallback !== null) return fallback
  }
  return []
}
