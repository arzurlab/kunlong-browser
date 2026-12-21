import { app } from 'electron'
import {
  DEFAULT_WEB_PARTITION,
  extractChromeVersion,
  computeChromiumBrands,
  buildAcceptLanguageHeader,
  buildChromeIdentity,
  getChromeIdentity as getSharedChromeIdentity,
  initChromeUserAgent as initSharedChromeUserAgent,
  recordAcceptChResponse,
  clearAcceptChCache,
  applyClientHintHeaders,
  applyIdentityToSession,
  applyIdentityToWebContents,
  alignNavigatorUserAgentData,
  isSignInHostname,
  isSignInUrl,
  type ChromeBrand,
  type ChromeIdentity,
  type BuildChromeIdentityOptions
} from '../src/chrome-identity'

export {
  DEFAULT_WEB_PARTITION,
  extractChromeVersion,
  computeChromiumBrands,
  buildAcceptLanguageHeader,
  buildChromeIdentity,
  recordAcceptChResponse,
  clearAcceptChCache,
  applyClientHintHeaders,
  applyIdentityToSession,
  applyIdentityToWebContents,
  alignNavigatorUserAgentData,
  isSignInHostname,
  isSignInUrl,
  type ChromeBrand,
  type ChromeIdentity,
  type BuildChromeIdentityOptions
}

export function getChromeIdentity(): ChromeIdentity {
  return getSharedChromeIdentity(app)
}

export function initChromeUserAgent(): string {
  return initSharedChromeUserAgent(app)
}
