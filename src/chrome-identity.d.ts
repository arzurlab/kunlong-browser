export interface ChromeBrand {
  brand: string
  version: string
}

export interface ChromeIdentity {
  userAgent: string
  chromeMajor: string
  chromeFull: string
  platform: 'Windows' | 'macOS' | 'Linux'
  platformVersion: string
  architecture: 'x86' | 'arm'
  bitness: '32' | '64'
  model: string
  wow64: boolean
  mobile: false
  formFactors: string[]
  acceptLanguages: string
  secChUa: string
  secChUaFullVersionList: string
  secChUaFullVersion: string
  secChUaMobile: '?0'
  secChUaPlatform: string
  secChUaPlatformVersion: string
  secChUaArch: string
  secChUaBitness: string
  secChUaModel: string
  secChUaWow64: '?0'
  secChUaFormFactors: string
  brands: ChromeBrand[]
  fullVersionList: ChromeBrand[]
}

export interface BuildChromeIdentityOptions {
  arch?: string
  systemVersion?: string
  languages?: string[]
}

export const DEFAULT_WEB_PARTITION: 'persist:main'

export function isSignInHostname(hostname: string | null | undefined): boolean
export function isSignInUrl(rawUrl: string | null | undefined): boolean

export function extractChromeVersion(chromeVersion?: string, fallbackUa?: string): { full: string; major: string }
export function computeChromiumBrands(
  major: string | number,
  full: string
): { brands: ChromeBrand[]; fullVersionList: ChromeBrand[] }
export function resolvePlatformVersion(platform: string, systemVersion?: string): string
export function resolveArchitecture(arch?: string): { architecture: 'x86' | 'arm'; bitness: '32' | '64' }
export function buildAcceptLanguageList(languages?: string[]): string
export function buildAcceptLanguageHeader(languages?: string[]): string
export function formatBrandHeaderList(list: ReadonlyArray<ChromeBrand>): string

export function buildChromeIdentity(
  platform?: NodeJS.Platform,
  chromeVersion?: string,
  fallbackUa?: string,
  options?: BuildChromeIdentityOptions
): ChromeIdentity

export function getChromeIdentity(electronApp?: {
  userAgentFallback?: string
  getPreferredSystemLanguages?: () => string[]
}): ChromeIdentity

export function initChromeUserAgent(electronApp?: {
  userAgentFallback: string
  getPreferredSystemLanguages?: () => string[]
}): string

export function recordAcceptChResponse(
  rawUrl: string | URL,
  responseHeaders: Record<string, string | string[]> | undefined
): void
export function clearAcceptChCache(): void

export function applyClientHintHeaders(
  requestHeaders: Record<string, string>,
  url: URL | string,
  identity?: ChromeIdentity
): void

export function applyIdentityToSession(
  ses: {
    setUserAgent: (userAgent: string, acceptLanguages?: string) => void
    webRequest?: {
      onHeadersReceived: (
        filter: { urls: string[] },
        listener: (
          details: { url: string; responseHeaders?: Record<string, string | string[]> },
          callback: (res: Record<string, unknown>) => void
        ) => void
      ) => void
      onBeforeSendHeaders: (
        filter: { urls: string[] },
        listener: (
          details: { url: string; requestHeaders: Record<string, string> },
          callback: (res: { requestHeaders: Record<string, string> }) => void
        ) => void
      ) => void
    }
  },
  options?: {
    identity?: ChromeIdentity
    app?: { userAgentFallback?: string; getPreferredSystemLanguages?: () => string[] }
    attachWebRequest?: boolean
  }
): void

export function applyIdentityToWebContents(
  contents: { isDestroyed?: () => boolean; setUserAgent: (userAgent: string) => void } | null | undefined,
  identity?: ChromeIdentity
): void

export function alignNavigatorUserAgentData(
  brandsInput: ReadonlyArray<ChromeBrand>,
  fullVersionListInput: ReadonlyArray<ChromeBrand>,
  fullVersionInput: string
): void
