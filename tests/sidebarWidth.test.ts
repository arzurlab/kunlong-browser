import { describe, expect, it } from 'vitest'
import {
  SIDEBAR_DEFAULT_MAX_WIDTH,
  SIDEBAR_DEFAULT_MIN_WIDTH,
  SIDEBAR_FALLBACK_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  clampSidebarWidth,
  getDefaultSidebarWidth,
  getMaxSidebarWidth
} from '@shared/sidebar'

describe('sidebar responsive sizing', () => {
  it('scales default sidebar width smoothly with screen/window width', () => {
    const compact = getDefaultSidebarWidth(900)
    const laptop13 = getDefaultSidebarWidth(1280)
    const laptop14 = getDefaultSidebarWidth(1440)
    const desktop1080 = getDefaultSidebarWidth(1920)
    const ultrawide = getDefaultSidebarWidth(2560)

    expect(compact).toBeGreaterThanOrEqual(SIDEBAR_DEFAULT_MIN_WIDTH)
    expect(compact).toBeLessThan(laptop13)
    expect(laptop13).toBeLessThan(laptop14)
    expect(laptop14).toBeLessThan(desktop1080)
    expect(desktop1080).toBeLessThanOrEqual(ultrawide)
    expect(ultrawide).toBe(SIDEBAR_DEFAULT_MAX_WIDTH)
    expect(getDefaultSidebarWidth(3840)).toBe(SIDEBAR_DEFAULT_MAX_WIDTH)
  })

  it('returns fallback width when viewport width is missing or invalid', () => {
    expect(getDefaultSidebarWidth(0)).toBe(SIDEBAR_FALLBACK_WIDTH)
    expect(getDefaultSidebarWidth(-100)).toBe(SIDEBAR_FALLBACK_WIDTH)
    expect(getDefaultSidebarWidth(Number.NaN)).toBe(SIDEBAR_FALLBACK_WIDTH)
  })

  it('clamps manual sidebar widths to safe min/max and viewport constraints', () => {
    expect(clampSidebarWidth(100, 1440)).toBe(SIDEBAR_MIN_WIDTH)
    expect(clampSidebarWidth(600, 1920)).toBe(SIDEBAR_MAX_WIDTH)
    expect(clampSidebarWidth(305.6, 1440)).toBe(306)
    // Narrow 800px window limits sidebar to 38% (304px) so web content stays readable
    expect(getMaxSidebarWidth(800)).toBe(304)
    expect(clampSidebarWidth(400, 800)).toBe(304)
  })
})
