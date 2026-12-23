import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_PRIVACY_SHIELD_PREFS } from '../electron/privacy/types'
import { DEFAULT_PRIVACY_PRESET, MAX_PRIVACY_PREFS, privacyPreset } from '../src/hooks/usePrivacyShield'

vi.mock('@/lib/ipc', () => ({ api: {} }))

describe('Maximum Privacy', () => {
  it('restores the browser defaults after Apply without changing routing or site exceptions', () => {
    const original = {
      ...DEFAULT_PRIVACY_SHIELD_PREFS,
      proxyMode: 'custom' as const,
      proxyUrl: 'https://proxy.example:8080',
      dohProvider: 'quad9' as const,
      whitelistedOrigins: ['https://example.org']
    }
    const maximum = { ...original, ...MAX_PRIVACY_PREFS }
    expect(privacyPreset(maximum)).toBe('maximum')
    expect(maximum.clearCacheOnExit).toBe(true)
    const reset = { ...maximum, ...DEFAULT_PRIVACY_PRESET }
    expect(reset).toEqual(original)
    expect(privacyPreset(reset)).toBe('default')
  })

  it('allows reset for manually customized protections too', () => {
    const custom = { ...DEFAULT_PRIVACY_SHIELD_PREFS, trackerProtection: false, strictReferrer: true }
    expect(privacyPreset(custom)).toBe('custom')
    expect({ ...custom, ...DEFAULT_PRIVACY_PRESET }).toEqual(DEFAULT_PRIVACY_SHIELD_PREFS)
  })
})
