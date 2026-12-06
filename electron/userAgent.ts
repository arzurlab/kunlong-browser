import { app } from 'electron'

export interface ChromeBrand {
  brand: string
  version: string
}

export interface ChromeIdentity {
  userAgent: string
  chromeMajor: string
  chromeFull: string
  platform: 'Windows' | 'macOS' | 'Linux'
  secChUa: string
  secChUaFullVersionList: string
  secChUaMobile: '?0'
  secChUaPlatform: string
  brands: ChromeBrand[]
  fullVersionList: ChromeBrand[]
}

const DEFAULT_CHROME_FULL = '130.0.0.0'
const NOT_A_BRAND = 'Not_A Brand'
const NOT_A_BRAND_MAJOR = '24'
const NOT_A_BRAND_FULL = '24.0.0.0'

export function extractChromeVersion(chromeVersion?: string, fallbackUa?: string): { full: string; major: string } {
  const fromProcess = (chromeVersion || '').trim()
  if (/^\d+\.\d+\.\d+\.\d+$/.test(fromProcess)) {
    return { full: fromProcess, major: fromProcess.split('.')[0] }
  }
  const match = (fallbackUa || '').match(/Chrome\/(\d+(?:\.\d+)*)/i)
  if (match && match[1]) {
    const full = match[1]
    return { full, major: full.split('.')[0] }
  }
  return { full: DEFAULT_CHROME_FULL, major: DEFAULT_CHROME_FULL.split('.')[0] }
}

/**
 * Builds a consistent desktop Chrome User-Agent and matching Client Hints (Sec-CH-UA + navigator.userAgentData).
 * Electron drops Sec-CH-UA headers when setUserAgent() is called and omits "Google Chrome" from
 * navigator.userAgentData.brands, which causes Google Sign-In ("This browser or app may not be secure")
 * to flag the mismatch.
 */
export function buildChromeIdentity(
  platform: NodeJS.Platform = process.platform,
  chromeVersion: string | undefined = process.versions.chrome,
  fallbackUa = ''
): ChromeIdentity {
  const { full, major } = extractChromeVersion(chromeVersion, fallbackUa)

  const uaPlatform =
    platform === 'win32'
      ? 'Windows NT 10.0; Win64; x64'
      : platform === 'darwin'
        ? 'Macintosh; Intel Mac OS X 10_15_7'
        : 'X11; Linux x86_64'

  const chPlatform: 'Windows' | 'macOS' | 'Linux' =
    platform === 'win32' ? 'Windows' : platform === 'darwin' ? 'macOS' : 'Linux'

  // Standard Chrome reduced User-Agent string (major.0.0.0)
  const userAgent = `Mozilla/5.0 (${uaPlatform}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`

  const brands: ChromeBrand[] = [
    { brand: 'Chromium', version: major },
    { brand: 'Google Chrome', version: major },
    { brand: NOT_A_BRAND, version: NOT_A_BRAND_MAJOR }
  ]

  const fullVersionList: ChromeBrand[] = [
    { brand: 'Chromium', version: full },
    { brand: 'Google Chrome', version: full },
    { brand: NOT_A_BRAND, version: NOT_A_BRAND_FULL }
  ]

  const formatBrands = (list: ChromeBrand[]): string => list.map((b) => `"${b.brand}";v="${b.version}"`).join(', ')

  return {
    userAgent,
    chromeMajor: major,
    chromeFull: full,
    platform: chPlatform,
    secChUa: formatBrands(brands),
    secChUaFullVersionList: formatBrands(fullVersionList),
    secChUaMobile: '?0',
    secChUaPlatform: `"${chPlatform}"`,
    brands,
    fullVersionList
  }
}

let cachedIdentity: ChromeIdentity | null = null

export function getChromeIdentity(): ChromeIdentity {
  if (!cachedIdentity) {
    cachedIdentity = buildChromeIdentity(process.platform, process.versions.chrome, app?.userAgentFallback || '')
  }
  return cachedIdentity
}

export function initChromeUserAgent(): string {
  const identity = getChromeIdentity()
  app.userAgentFallback = identity.userAgent
  return identity.userAgent
}

/**
 * Apply matching Sec-CH-UA headers on secure origins (https or localhost) so Client Hints
 * align with the custom desktop Chrome User-Agent.
 */
export function applyClientHintHeaders(requestHeaders: Record<string, string>, url: URL, identity: ChromeIdentity = getChromeIdentity()): void {
  const isSecure =
    url.protocol === 'https:' ||
    (url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]'))
  if (!isSecure) return

  const setHeader = (canonical: string, value: string): void => {
    const lower = canonical.toLowerCase()
    for (const key of Object.keys(requestHeaders)) {
      if (key.toLowerCase() === lower) {
        delete requestHeaders[key]
      }
    }
    requestHeaders[canonical] = value
  }

  setHeader('sec-ch-ua', identity.secChUa)
  setHeader('sec-ch-ua-mobile', identity.secChUaMobile)
  setHeader('sec-ch-ua-platform', identity.secChUaPlatform)

  // Only populate full-version-list if Chromium was already sending it on this request
  const hasFullVersionList = Object.keys(requestHeaders).some((k) => k.toLowerCase() === 'sec-ch-ua-full-version-list')
  if (hasFullVersionList) {
    setHeader('sec-ch-ua-full-version-list', identity.secChUaFullVersionList)
  }
}
