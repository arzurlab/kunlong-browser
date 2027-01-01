import { describe, expect, it } from 'vitest'
import { faviconCandidates, fallbackFaviconUrl, httpOrigin, resolveDidFinishLoadFavicon } from '../src/lib/favicon'

describe('favicon helpers', () => {
  it('extracts origins only for http and https URLs', () => {
    expect(httpOrigin('https://app.example.com/dashboard?tab=1')).toBe('https://app.example.com')
    expect(httpOrigin('http://localhost:3000/home')).toBe('http://localhost:3000')
    expect(httpOrigin('about:blank')).toBeNull()
    expect(httpOrigin('file:///C:/index.html')).toBeNull()
    expect(httpOrigin('data:text/html,hi')).toBeNull()
    expect(httpOrigin('')).toBeNull()
    expect(httpOrigin(null)).toBeNull()
  })

  it('builds fallback /favicon.ico URLs only for http/https pages', () => {
    expect(fallbackFaviconUrl('https://app.example.com/settings')).toBe('https://app.example.com/favicon.ico')
    expect(fallbackFaviconUrl('about:blank')).toBeNull()
    expect(fallbackFaviconUrl('kunlong://start')).toBeNull()
  })

  it('tries the page icon before the site default, without duplicate or unsafe requests', () => {
    const url = 'https://example.com/page'
    const fallback = 'https://example.com/favicon.ico'
    const icon = 'https://cdn.example.com/icon.png'
    expect(faviconCandidates(url, icon)).toEqual([icon, fallback])
    expect(faviconCandidates(url, fallback)).toEqual([fallback])
    expect(faviconCandidates(url, 'file:///icon.png')).toEqual([fallback])
    expect(faviconCandidates('about:blank', null)).toEqual([])
  })

  it('preserves a tracked page-favicon-updated icon on did-finish-load', () => {
    expect(
      resolveDidFinishLoadFavicon({
        currentUrl: 'https://app.example.com/tasks',
        trackedFavicon: {
          origin: 'https://app.example.com',
          favicon: 'https://cdn.example.com/assets/app-icon.svg'
        },
        tabUrl: 'https://app.example.com/home',
        tabFavicon: 'https://app.example.com/favicon.ico'
      })
    ).toBe('https://cdn.example.com/assets/app-icon.svg')
  })

  it('preserves an existing same-origin tab favicon when tracked ref is empty', () => {
    expect(
      resolveDidFinishLoadFavicon({
        currentUrl: 'https://app.example.com/tasks/123',
        trackedFavicon: null,
        tabUrl: 'https://app.example.com/login',
        tabFavicon: 'data:image/png;base64,AAAA'
      })
    ).toBe('data:image/png;base64,AAAA')
  })

  it('falls back to the new origin /favicon.ico after a cross-origin navigation', () => {
    expect(
      resolveDidFinishLoadFavicon({
        currentUrl: 'https://other.example.org/docs',
        trackedFavicon: {
          origin: 'https://app.example.com',
          favicon: 'https://app.example.com/logo.png'
        },
        tabUrl: 'https://app.example.com/home',
        tabFavicon: 'https://app.example.com/logo.png'
      })
    ).toBe('https://other.example.org/favicon.ico')
  })

  it('returns null for non-http(s) URLs', () => {
    expect(
      resolveDidFinishLoadFavicon({
        currentUrl: 'about:blank',
        trackedFavicon: {
          origin: 'https://app.example.com',
          favicon: 'https://app.example.com/logo.png'
        }
      })
    ).toBeNull()
  })
})
