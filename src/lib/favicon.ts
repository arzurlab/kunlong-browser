/**
 * Helpers for resolving tab favicons consistently across WebView events and tab UI.
 */

export interface TrackedFavicon {
  origin: string
  favicon: string
}

/** Origin for http/https URLs only, or null for about:, file:, data:, start pages, etc. */
export function httpOrigin(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null
  try {
    const u = new URL(rawUrl)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.origin : null
  } catch {
    return null
  }
}

/** Default origin `/favicon.ico` fallback for http/https pages only. */
export function fallbackFaviconUrl(rawUrl: string | null | undefined): string | null {
  const origin = httpOrigin(rawUrl)
  return origin ? `${origin}/favicon.ico` : null
}

/**
 * Resolve the favicon to store on `did-finish-load` without clobbering a real
 * icon reported by `page-favicon-updated` for the same origin.
 */
export function resolveDidFinishLoadFavicon(args: {
  currentUrl: string
  trackedFavicon?: TrackedFavicon | null
  tabUrl?: string | null
  tabFavicon?: string | null
}): string | null {
  const origin = httpOrigin(args.currentUrl)
  if (!origin) return null

  if (args.trackedFavicon?.origin === origin && args.trackedFavicon.favicon) {
    return args.trackedFavicon.favicon
  }

  if (args.tabFavicon && httpOrigin(args.tabUrl) === origin) {
    return args.tabFavicon
  }

  return `${origin}/favicon.ico`
}
