/* eslint-disable @typescript-eslint/explicit-function-return-type */
/**
 * Single source of truth for desktop Chrome identity:
 * - Dynamic Chromium major/full version from process.versions.chrome (never hardcoded)
 * - Chromium-authentic GREASE brand & permutation order (matches user_agent_utils.cc)
 * - Matching HTTP Client Hints (sec-ch-ua*, including high-entropy hints negotiated via Accept-CH)
 * - Matching JS navigator.userAgentData alignment without nameless V8 Proxy .toString() leaks
 * - Shared persistent web partition name ('persist:main')
 *
 * Kept free of top-level Node-only imports (fs/os/path) so it runs identically in the Electron
 * main process, sandboxed frame preloads (sandbox: true), renderer UI, and Vitest tests.
 */

export const DEFAULT_WEB_PARTITION = 'persist:main'

const GREASY_CHARS = [' ', '(', ':', '-', '.', '/', ')', ';', '=', '?', '_']
const GREASED_VERSIONS = ['8', '99', '24']
const BRAND_ORDERS = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0]
]

const SIGN_IN_HOST_SUFFIXES = [
  'accounts.google.com',
  'accounts.youtube.com',
  'myaccount.google.com',
  'gds.google.com',
  'accounts.googleapis.com',
  'oauth2.googleapis.com',
  'consent.google.com',
  'consent.youtube.com',
  'login.microsoftonline.com',
  'login.microsoft.com',
  'login.live.com',
  'appleid.apple.com',
  'idmsa.apple.com'
]

const GOOGLE_ACCOUNTS_CCTLD_RE = /(?:^|\.)accounts\.google\.(?:com|[a-z]{2}|(?:com|co)\.[a-z]{2})$/i

export function isSignInHostname(hostname) {
  if (!hostname || typeof hostname !== 'string') return false
  const h = hostname.toLowerCase().trim()
  if (!h) return false
  return (
    GOOGLE_ACCOUNTS_CCTLD_RE.test(h) ||
    SIGN_IN_HOST_SUFFIXES.some((domain) => h === domain || h.endsWith(`.${domain}`))
  )
}

export function isSignInUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false
  try {
    return isSignInHostname(new URL(rawUrl).hostname)
  } catch {
    return false
  }
}

/**
 * Extracts full and major Chromium version dynamically from process.versions.chrome or a fallback UA.
 */
export function extractChromeVersion(chromeVersion, fallbackUa = '') {
  const fromArg = typeof chromeVersion === 'string' ? chromeVersion.trim() : ''
  if (/^\d+\.\d+\.\d+\.\d+$/.test(fromArg)) {
    return { full: fromArg, major: fromArg.split('.')[0] }
  }

  const match = String(fallbackUa || '').match(/Chrome\/(\d+(?:\.\d+)*)/i)
  if (match && match[1]) {
    const raw = match[1]
    const parts = raw.split('.')
    while (parts.length < 4) parts.push('0')
    const full = parts.slice(0, 4).join('.')
    return { full, major: parts[0] }
  }

  const runtimeChrome =
    typeof process !== 'undefined' && process?.versions?.chrome ? String(process.versions.chrome).trim() : ''
  if (/^\d+\.\d+\.\d+\.\d+$/.test(runtimeChrome)) {
    return { full: runtimeChrome, major: runtimeChrome.split('.')[0] }
  }

  const navMatch =
    typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string'
      ? navigator.userAgent.match(/Chrome\/(\d+(?:\.\d+)*)/i)
      : null
  if (navMatch && navMatch[1]) {
    const parts = navMatch[1].split('.')
    while (parts.length < 4) parts.push('0')
    return { full: parts.slice(0, 4).join('.'), major: parts[0] }
  }

  throw new Error('Unable to determine Chromium version from process.versions.chrome or User-Agent')
}

/**
 * Computes Chromium's deterministic GREASE brand and 3-brand permutation order for a given major version.
 * Matches Chromium components/embedder_support/user_agent_utils.cc (GenerateBrandVersionList).
 */
export function computeChromiumBrands(major, full) {
  const majorStr = String(major).trim()
  const fullStr = String(full).trim()
  const seed = Math.max(0, parseInt(majorStr, 10) || 0)

  const c1 = GREASY_CHARS[seed % GREASY_CHARS.length]
  const c2 = GREASY_CHARS[(seed + 1) % GREASY_CHARS.length]
  const greaseBrand = `Not${c1}A${c2}Brand`
  const greaseMajor = GREASED_VERSIONS[seed % GREASED_VERSIONS.length]
  const greaseFull = `${greaseMajor}.0.0.0`

  const order = BRAND_ORDERS[seed % BRAND_ORDERS.length]
  const majorTriplet = [
    { brand: greaseBrand, version: greaseMajor },
    { brand: 'Chromium', version: majorStr },
    { brand: 'Google Chrome', version: majorStr }
  ]
  const fullTriplet = [
    { brand: greaseBrand, version: greaseFull },
    { brand: 'Chromium', version: fullStr },
    { brand: 'Google Chrome', version: fullStr }
  ]

  return {
    brands: order.map((idx) => majorTriplet[idx]),
    fullVersionList: order.map((idx) => fullTriplet[idx])
  }
}

/**
 * Maps OS version / Windows build number to Chromium's UA-CH platformVersion string.
 */
export function resolvePlatformVersion(platform, systemVersion = '') {
  const sysVer =
    systemVersion ||
    (typeof process !== 'undefined' && typeof process?.getSystemVersion === 'function'
      ? String(process.getSystemVersion())
      : '')

  if (platform === 'win32') {
    const parts = sysVer.split('.').map((n) => parseInt(n, 10) || 0)
    const build = parts[2] || 0
    if (build >= 26100) return '19.0.0'
    if (build >= 22621) return '15.0.0'
    if (build >= 22000) return '13.0.0'
    if (build >= 19041) return '10.0.0'
    if (build >= 18362) return '8.0.0'
    if (build >= 17763) return '7.0.0'
    return '10.0.0'
  }

  if (platform === 'darwin') {
    return /^\d+\.\d+(?:\.\d+)?$/.test(sysVer) ? sysVer : '14.0.0'
  }

  return /^\d+\.\d+(?:\.\d+)?/.test(sysVer) ? sysVer.split('-')[0] : '6.5.0'
}

export function resolveArchitecture(arch) {
  const a = arch || (typeof process !== 'undefined' ? process.arch : 'x64')
  const architecture = a === 'arm64' || a === 'arm' ? 'arm' : 'x86'
  const bitness = a === 'ia32' || a === 'arm' ? '32' : '64'
  return { architecture, bitness }
}

/**
 * Expands ordered locale tags (e.g. ['en-US', 'km'] -> 'en-US,en,km') as expected by Electron's
 * session.setUserAgent(ua, acceptLanguages), where Chromium adds ';q=' weights automatically.
 */
export function buildAcceptLanguageList(languages) {
  const rawList = Array.isArray(languages) && languages.length > 0 ? languages : ['en-US', 'en']
  const expanded = []
  const seen = new Set()

  for (const entry of rawList) {
    if (typeof entry !== 'string') continue
    const tag = entry.trim()
    if (!tag || !/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(tag)) continue
    const lower = tag.toLowerCase()
    if (!seen.has(lower)) {
      seen.add(lower)
      expanded.push(tag)
    }
    const base = tag.split('-')[0]
    if (base && !seen.has(base.toLowerCase())) {
      seen.add(base.toLowerCase())
      expanded.push(base.toLowerCase())
    }
  }

  return (expanded.length > 0 ? expanded.slice(0, 10) : ['en-US', 'en']).join(',')
}

/**
 * Builds an RFC 9110 Accept-Language header matching Chromium's quality-weighted format for navigator.languages.
 */
export function buildAcceptLanguageHeader(languages) {
  return buildAcceptLanguageList(languages)
    .split(',')
    .map((tag, index) => {
      if (index === 0) return tag
      const q = Math.max(0.1, Number((1 - index * 0.1).toFixed(1)))
      return `${tag};q=${q}`
    })
    .join(',')
}

export function formatBrandHeaderList(list) {
  return list.map((b) => `"${b.brand}";v="${b.version}"`).join(', ')
}

/**
 * Builds a complete, internally consistent desktop Chrome identity for HTTP headers and JS runtime APIs.
 */
export function buildChromeIdentity(
  platform = typeof process !== 'undefined' ? process.platform : 'win32',
  chromeVersion = typeof process !== 'undefined' ? process?.versions?.chrome : undefined,
  fallbackUa = '',
  options = {}
) {
  const { full, major } = extractChromeVersion(chromeVersion, fallbackUa)
  const archInput = options.arch || (typeof process !== 'undefined' ? process.arch : 'x64')
  const { architecture, bitness } = resolveArchitecture(archInput)
  const platformVersion = resolvePlatformVersion(platform, options.systemVersion || '')

  const uaPlatform =
    platform === 'win32'
      ? 'Windows NT 10.0; Win64; x64'
      : platform === 'darwin'
        ? 'Macintosh; Intel Mac OS X 10_15_7'
        : architecture === 'arm'
          ? 'X11; Linux aarch64'
          : 'X11; Linux x86_64'

  const chPlatform = platform === 'win32' ? 'Windows' : platform === 'darwin' ? 'macOS' : 'Linux'

  // Standard Chrome reduced User-Agent string (Chrome/<major>.0.0.0) — no Electron or app tokens
  const userAgent = `Mozilla/5.0 (${uaPlatform}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`

  const { brands, fullVersionList } = computeChromiumBrands(major, full)
  const secChUa = formatBrandHeaderList(brands)
  const secChUaFullVersionList = formatBrandHeaderList(fullVersionList)
  const acceptLanguages = buildAcceptLanguageList(options.languages)

  return {
    userAgent,
    chromeMajor: major,
    chromeFull: full,
    platform: chPlatform,
    platformVersion,
    architecture,
    bitness,
    model: '',
    wow64: false,
    mobile: false,
    formFactors: ['Desktop'],
    acceptLanguages,
    secChUa,
    secChUaFullVersionList,
    secChUaFullVersion: `"${full}"`,
    secChUaMobile: '?0',
    secChUaPlatform: `"${chPlatform}"`,
    secChUaPlatformVersion: `"${platformVersion}"`,
    secChUaArch: `"${architecture}"`,
    secChUaBitness: `"${bitness}"`,
    secChUaModel: '""',
    secChUaWow64: '?0',
    secChUaFormFactors: '"Desktop"',
    brands,
    fullVersionList
  }
}

let cachedIdentity = null

export function getChromeIdentity(electronApp) {
  if (!cachedIdentity) {
    const languages =
      electronApp && typeof electronApp.getPreferredSystemLanguages === 'function'
        ? electronApp.getPreferredSystemLanguages()
        : undefined
    const fallbackUa = electronApp?.userAgentFallback || ''
    cachedIdentity = buildChromeIdentity(
      typeof process !== 'undefined' ? process.platform : 'win32',
      typeof process !== 'undefined' ? process?.versions?.chrome : undefined,
      fallbackUa,
      { languages }
    )
  }
  return cachedIdentity
}

/**
 * Sets app.userAgentFallback before app.whenReady() so every renderer, worker, and subframe inherits
 * the sanitized Chrome User-Agent from startup.
 */
export function initChromeUserAgent(electronApp) {
  const identity = getChromeIdentity(electronApp)
  if (electronApp) {
    electronApp.userAgentFallback = identity.userAgent
  }
  return identity.userAgent
}

// Per-origin Accept-CH cache (origin -> Set of lowercase sec-ch-ua-* header names)
const acceptChByOrigin = new Map()
const MAX_ACCEPT_CH_ORIGINS = 500

const HIGH_ENTROPY_HEADER_MAP = {
  'sec-ch-ua-full-version-list': (id) => id.secChUaFullVersionList,
  'sec-ch-ua-full-version': (id) => id.secChUaFullVersion,
  'sec-ch-ua-platform-version': (id) => id.secChUaPlatformVersion,
  'sec-ch-ua-arch': (id) => id.secChUaArch,
  'sec-ch-ua-bitness': (id) => id.secChUaBitness,
  'sec-ch-ua-model': (id) => id.secChUaModel,
  'sec-ch-ua-wow64': (id) => id.secChUaWow64,
  'sec-ch-ua-form-factors': (id) => id.secChUaFormFactors
}

function isSecureClientHintsUrl(url) {
  return (
    url.protocol === 'https:' ||
    (url.protocol === 'http:' &&
      (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]'))
  )
}

/**
 * Records Accept-CH response headers from HTTPS/localhost origins so subsequent subresource and XHR
 * requests include the exact high-entropy Sec-CH-UA-* headers requested by the server (e.g. Google Sign-In).
 */
export function recordAcceptChResponse(rawUrl, responseHeaders) {
  if (!rawUrl || !responseHeaders || typeof responseHeaders !== 'object') return
  let parsed
  try {
    parsed = rawUrl instanceof URL ? rawUrl : new URL(String(rawUrl))
  } catch {
    return
  }
  if (!isSecureClientHintsUrl(parsed)) return

  const tokens = []
  for (const [key, val] of Object.entries(responseHeaders)) {
    if (key.toLowerCase() === 'accept-ch') {
      const raw = Array.isArray(val) ? val.join(',') : typeof val === 'string' ? val : ''
      for (const part of raw.split(',')) {
        const name = part.trim().toLowerCase()
        if (name && Object.prototype.hasOwnProperty.call(HIGH_ENTROPY_HEADER_MAP, name)) {
          tokens.push(name)
        }
      }
    }
  }

  if (tokens.length === 0) return

  let existing = acceptChByOrigin.get(parsed.origin)
  if (!existing) {
    if (acceptChByOrigin.size >= MAX_ACCEPT_CH_ORIGINS) {
      const oldest = acceptChByOrigin.keys().next().value
      if (oldest !== undefined) acceptChByOrigin.delete(oldest)
    }
    existing = new Set()
    acceptChByOrigin.set(parsed.origin, existing)
  }
  for (const t of tokens) existing.add(t)
}

export function clearAcceptChCache() {
  acceptChByOrigin.clear()
}

/**
 * Applies matching Sec-CH-UA Client Hints headers on secure origins (HTTPS or localhost).
 * Always populates low-entropy hints, and populates high-entropy hints when requested via Accept-CH
 * or when Chromium already included them on the outgoing request.
 */
export function applyClientHintHeaders(requestHeaders, url, identity = getChromeIdentity()) {
  const parsed = url instanceof URL ? url : new URL(String(url))
  if (!isSecureClientHintsUrl(parsed)) return

  const existingLowerKeys = new Set(Object.keys(requestHeaders).map((k) => k.toLowerCase()))

  const setHeader = (canonical, value) => {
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

  const acceptedForOrigin = acceptChByOrigin.get(parsed.origin)
  for (const [headerName, getter] of Object.entries(HIGH_ENTROPY_HEADER_MAP)) {
    if (existingLowerKeys.has(headerName) || (acceptedForOrigin && acceptedForOrigin.has(headerName))) {
      setHeader(headerName, getter(identity))
    }
  }
}

const configuredSessions = new WeakSet()

/**
 * Applies the Chrome User-Agent, Accept-Language, and optional standalone Client Hints webRequest
 * hooks to an Electron Session once. (Sessions managed by PrivacyEngine pass attachWebRequest: false
 * because Electron allows only one onBeforeSendHeaders/onHeadersReceived listener per session.)
 */
export function applyIdentityToSession(ses, options = {}) {
  if (!ses) return
  const identity = options.identity || getChromeIdentity(options.app)

  if (!configuredSessions.has(ses)) {
    configuredSessions.add(ses)
    try {
      ses.setUserAgent(identity.userAgent, identity.acceptLanguages)
    } catch {
      try {
        ses.setUserAgent(identity.userAgent)
      } catch {
        // Session destroyed or mock without setUserAgent
      }
    }

    if (options.attachWebRequest === true && ses.webRequest) {
      ses.webRequest.onHeadersReceived({ urls: ['*://*/*'] }, (details, callback) => {
        recordAcceptChResponse(details.url, details.responseHeaders)
        callback({})
      })
      ses.webRequest.onBeforeSendHeaders({ urls: ['*://*/*'] }, (details, callback) => {
        const requestHeaders = details.requestHeaders
        delete requestHeaders['X-Client-Data']
        delete requestHeaders['x-client-data']
        try {
          applyClientHintHeaders(requestHeaders, new URL(details.url), identity)
        } catch {
          // Non-standard URL
        }
        callback({ requestHeaders })
      })
    }
  }
}

/**
 * Applies the Chrome User-Agent directly to a WebContents (tab, window, or OAuth popup).
 */
export function applyIdentityToWebContents(contents, identity = getChromeIdentity()) {
  if (!contents || (typeof contents.isDestroyed === 'function' && contents.isDestroyed())) return
  try {
    contents.setUserAgent(identity.userAgent)
  } catch {
    // WebContents destroyed
  }
}

/**
 * Self-contained main-world function executed via contextBridge.executeInMainWorld in frame preloads.
 * Aligns navigator.userAgentData (brands, getHighEntropyValues, toJSON) with the exact brand list
 * sent in HTTP Sec-CH-UA headers, preserving proper method/getter names (avoiding V8 Proxy's nameless
 * "function () { [native code] }" fingerprint).
 */
export function alignNavigatorUserAgentData(brandsInput, fullVersionListInput, fullVersionInput) {
  const uad = navigator.userAgentData
  if (!uad || !Array.isArray(uad.brands)) return
  if (
    uad.brands.length === brandsInput.length &&
    uad.brands.every((b, idx) => b && b.brand === brandsInput[idx]?.brand && b.version === brandsInput[idx]?.version)
  ) {
    return
  }

  const proto = Object.getPrototypeOf(uad)
  if (!proto) return

  const frozenBrands = Object.freeze(
    brandsInput.map((b) => Object.freeze({ brand: String(b.brand), version: String(b.version) }))
  )
  const cloneList = (list) => list.map((b) => ({ brand: String(b.brand), version: String(b.version) }))

  const brandsDesc = Object.getOwnPropertyDescriptor(proto, 'brands')
  if (brandsDesc && brandsDesc.configurable && typeof brandsDesc.get === 'function') {
    const origGet = brandsDesc.get
    const holder = {
      get brands() {
        Reflect.apply(origGet, this, [])
        return frozenBrands
      }
    }
    const namedGetter = Object.getOwnPropertyDescriptor(holder, 'brands')?.get
    if (namedGetter) {
      Object.defineProperty(proto, 'brands', {
        get: namedGetter,
        enumerable: brandsDesc.enumerable,
        configurable: true
      })
    }
  }

  const origHev = proto.getHighEntropyValues
  if (typeof origHev === 'function') {
    const hevHolder = {
      getHighEntropyValues(hints) {
        return Promise.resolve(Reflect.apply(origHev, this, [hints])).then((res) => {
          if (!res || typeof res !== 'object') return res
          const out = { ...res }
          if ('brands' in out) out.brands = cloneList(brandsInput)
          if ('fullVersionList' in out) out.fullVersionList = cloneList(fullVersionListInput)
          if ('uaFullVersion' in out) out.uaFullVersion = String(fullVersionInput)
          return out
        })
      }
    }
    Object.defineProperty(proto, 'getHighEntropyValues', {
      value: hevHolder.getHighEntropyValues,
      writable: true,
      enumerable: true,
      configurable: true
    })
  }

  const origToJson = proto.toJSON
  if (typeof origToJson === 'function') {
    const jsonHolder = {
      toJSON() {
        const res = Reflect.apply(origToJson, this, [])
        return res && typeof res === 'object' ? { ...res, brands: cloneList(brandsInput) } : res
      }
    }
    Object.defineProperty(proto, 'toJSON', {
      value: jsonHolder.toJSON,
      writable: true,
      enumerable: true,
      configurable: true
    })
  }
}
