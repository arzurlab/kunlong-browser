/**
 * Shared sidebar sizing constants and responsive width helpers.
 * Used across main-process validation and renderer layout so bounds stay consistent.
 */

export const SIDEBAR_COLLAPSED_WIDTH = 60
export const SIDEBAR_MIN_WIDTH = 190
export const SIDEBAR_MAX_WIDTH = 440
export const SIDEBAR_DEFAULT_MIN_WIDTH = 200
export const SIDEBAR_DEFAULT_MAX_WIDTH = 300
export const SIDEBAR_FALLBACK_WIDTH = 240

/**
 * Maximum expanded sidebar width allowed for a given window/viewport width
 * so the web content area always keeps usable room.
 */
export function getMaxSidebarWidth(viewportWidth: number): number {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) return SIDEBAR_MAX_WIDTH
  return Math.max(SIDEBAR_MIN_WIDTH, Math.min(SIDEBAR_MAX_WIDTH, Math.floor(viewportWidth * 0.38)))
}

/**
 * Computes a balanced default sidebar width tailored to the current screen/window width:
 * ~200-230px on compact laptops, ~240-266px on 1440p-1080p screens, up to 300px on ultrawide displays.
 */
export function getDefaultSidebarWidth(viewportWidth: number): number {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) return SIDEBAR_FALLBACK_WIDTH
  const scaled = Math.round(160 + viewportWidth * 0.055)
  const bounded = Math.min(SIDEBAR_DEFAULT_MAX_WIDTH, Math.max(SIDEBAR_DEFAULT_MIN_WIDTH, scaled))
  return Math.min(bounded, getMaxSidebarWidth(viewportWidth))
}

/**
 * Clamps a sidebar width into valid bounds, optionally constrained by the current viewport width.
 */
export function clampSidebarWidth(width: number, viewportWidth?: number): number {
  if (!Number.isFinite(width)) return getDefaultSidebarWidth(viewportWidth ?? 0)
  const max = viewportWidth !== undefined ? getMaxSidebarWidth(viewportWidth) : SIDEBAR_MAX_WIDTH
  return Math.round(Math.min(max, Math.max(SIDEBAR_MIN_WIDTH, width)))
}
