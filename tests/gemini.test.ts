import { describe, expect, it } from 'vitest'
import { isGeminiConnectivityCheck } from '../electron/privacy/gemini'

const origin = 'https://gemini.google.com'
const probe = new URL('/generate_204?9yW29w', origin)

describe('Gemini compatibility', () => {
  it('allows the first-party image probe only', () => {
    expect(isGeminiConnectivityCheck(probe, origin, 'GET', 'image')).toBe(true)
    expect(isGeminiConnectivityCheck(probe, origin, 'POST', 'image')).toBe(false)
    expect(isGeminiConnectivityCheck(probe, origin, 'GET', 'ping')).toBe(false)
    expect(isGeminiConnectivityCheck(probe, 'https://example.org', 'GET', 'image')).toBe(false)
    for (const path of ['/generate_204?event=click', '/log?9yW29w', 'https://example.org/generate_204?9yW29w']) {
      expect(isGeminiConnectivityCheck(new URL(path, origin), origin, 'GET', 'image')).toBe(false)
    }
  })
})
