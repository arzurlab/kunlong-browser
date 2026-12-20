import { beforeEach, describe, expect, it, vi } from 'vitest'

if (typeof globalThis.localStorage === 'undefined') {
  const mem = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, String(v))
      },
      removeItem: (k: string) => {
        mem.delete(k)
      },
      clear: () => mem.clear()
    },
    configurable: true
  })
}

describe('readingProgress', () => {
  beforeEach(() => {
    vi.resetModules()
    localStorage.clear()
  })

  it('rejects video, social, search, shopping, and bare homepage URLs', async () => {
    const { isLikelyReadingUrl } = await import('../src/lib/readingProgress')

    expect(isLikelyReadingUrl('https://www.youtube.com/')).toBe(false)
    expect(isLikelyReadingUrl('https://www.youtube.com/watch?v=abc123')).toBe(false)
    expect(isLikelyReadingUrl('https://music.youtube.com/explore')).toBe(false)
    expect(isLikelyReadingUrl('https://www.facebook.com/')).toBe(false)
    expect(isLikelyReadingUrl('https://x.com/home')).toBe(false)
    expect(isLikelyReadingUrl('https://www.google.com/search?q=orbit')).toBe(false)
    expect(isLikelyReadingUrl('https://github.com/')).toBe(false)
    expect(isLikelyReadingUrl('https://example.com/')).toBe(false)
    expect(isLikelyReadingUrl('https://example.com/feed')).toBe(false)
    expect(isLikelyReadingUrl('https://example.com/settings/profile')).toBe(false)
    expect(isLikelyReadingUrl('about:blank')).toBe(false)
  })

  it('allows article, blog, wiki, and documentation URLs', async () => {
    const { isLikelyReadingUrl } = await import('../src/lib/readingProgress')

    expect(isLikelyReadingUrl('https://en.wikipedia.org/wiki/Electron_(software_framework)')).toBe(true)
    expect(isLikelyReadingUrl('https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API')).toBe(true)
    expect(isLikelyReadingUrl('https://blog.example.com/2026/05/how-browsers-work')).toBe(true)
    expect(isLikelyReadingUrl('https://www.theguardian.com/technology/2026/article')).toBe(true)
  })

  it('does not save or return reading progress for non-reading URLs and ignores stale entries', async () => {
    const ytUrl = 'https://www.youtube.com/'
    const articleUrl = 'https://en.wikipedia.org/wiki/Browser'

    // Seed a stale saved entry for YouTube like an older version might have created
    localStorage.setItem(
      'tct_reading_progress_v1',
      JSON.stringify({
        [ytUrl]: { r: 0.76, t: Date.now() }
      })
    )

    const { saveReadingPosition, getReadingPosition } = await import('../src/lib/readingProgress')

    expect(getReadingPosition(ytUrl)).toBeNull()
    saveReadingPosition(ytUrl, 0.5)
    expect(getReadingPosition(ytUrl)).toBeNull()

    saveReadingPosition(articleUrl, 0.45)
    expect(getReadingPosition(articleUrl)).toBe(0.45)
  })
})
