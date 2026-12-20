import { create } from 'zustand'

export interface MiniPlayerRect {
  x: number
  y: number
  width: number
  height: number
}

const STORAGE_KEY = 'kunlong:mini-player-rect'
const DEFAULT_WIDTH = 384
const DEFAULT_HEIGHT = 216
const MIN_WIDTH = 200
const MIN_HEIGHT = 112
const MARGIN = 16

function getViewport(): { w: number; h: number } {
  if (typeof window === 'undefined') return { w: 1280, h: 720 }
  return {
    w: Math.max(320, window.innerWidth),
    h: Math.max(240, window.innerHeight)
  }
}

export function clampMiniPlayerRect(rect: MiniPlayerRect, vw?: number, vh?: number): MiniPlayerRect {
  const viewport = vw && vh ? { w: vw, h: vh } : getViewport()
  const maxW = Math.max(MIN_WIDTH, viewport.w - 16)
  const maxH = Math.max(MIN_HEIGHT, viewport.h - 16)
  const width = Math.round(Math.min(maxW, Math.max(MIN_WIDTH, rect.width)))
  const height = Math.round(Math.min(maxH, Math.max(MIN_HEIGHT, rect.height)))
  const maxX = Math.max(0, viewport.w - width)
  const maxY = Math.max(0, viewport.h - height)
  const x = Math.round(Math.min(maxX, Math.max(0, rect.x)))
  const y = Math.round(Math.min(maxY, Math.max(0, rect.y)))
  return { x, y, width, height }
}

function getDefaultRect(): MiniPlayerRect {
  const { w, h } = getViewport()
  return clampMiniPlayerRect(
    {
      x: w - DEFAULT_WIDTH - MARGIN,
      y: h - DEFAULT_HEIGHT - MARGIN,
      width: DEFAULT_WIDTH,
      height: DEFAULT_HEIGHT
    },
    w,
    h
  )
}

function loadSavedRect(): MiniPlayerRect {
  try {
    if (typeof localStorage === 'undefined') return getDefaultRect()
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return getDefaultRect()
    const parsed = JSON.parse(raw)
    if (
      typeof parsed?.x === 'number' &&
      typeof parsed?.y === 'number' &&
      typeof parsed?.width === 'number' &&
      typeof parsed?.height === 'number'
    ) {
      return clampMiniPlayerRect(parsed)
    }
  } catch {}
  return getDefaultRect()
}

function saveRect(rect: MiniPlayerRect): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rect))
    }
  } catch {}
}

interface MiniPlayerState {
  /** Tab id currently shown in the floating mini-player, or null if closed */
  tabId: string | null
  /** Floating window position & size in viewport pixels */
  rect: MiniPlayerRect
  /** Whether the video inside the mini-player is currently paused */
  isPaused: boolean
  /** Whether the video inside the mini-player is currently muted */
  isMuted: boolean
  /** True while the user is dragging or resizing the mini-player */
  isInteracting: boolean
  /** Natural video aspect ratio (width / height) used to lock resizing with zero black bars */
  aspectRatio: number
  /** Tabs dismissed with X while inactive; cleared when the user returns to that tab */
  dismissedTabIds: Record<string, boolean>
  /** Open the mini-player for a background tab */
  openMiniPlayer: (
    tabId: string,
    opts?: { paused?: boolean; muted?: boolean; videoWidth?: number; videoHeight?: number }
  ) => void
  /** Close the mini-player without marking the tab as dismissed (e.g. returning to tab) */
  closeMiniPlayer: (tabId?: string) => void
  /** Dismiss the mini-player with X (won't auto-reopen until user visits that tab again) */
  dismissMiniPlayer: (tabId?: string) => void
  /** Clear dismissed state for a tab when user visits it again */
  clearDismissed: (tabId: string) => void
  /** Update position/size (clamped to viewport, optionally persisted) */
  setRect: (rect: MiniPlayerRect, persist?: boolean) => void
  /** Sync playback state from the guest <video> */
  setMediaState: (state: { isPaused?: boolean; isMuted?: boolean }) => void
  /** Toggle drag/resize interaction shield */
  setInteracting: (interacting: boolean) => void
  /** Re-clamp rect when browser window resizes */
  clampToViewport: () => void
}

export const MINI_PLAYER_MIN_WIDTH = MIN_WIDTH
export const MINI_PLAYER_MIN_HEIGHT = MIN_HEIGHT

export const useMiniPlayerStore = create<MiniPlayerState>((set, get) => ({
  tabId: null,
  rect: loadSavedRect(),
  isPaused: false,
  isMuted: false,
  isInteracting: false,
  aspectRatio: 16 / 9,
  dismissedTabIds: {},

  openMiniPlayer: (tabId, opts) => {
    const current = get()
    const base = { ...current.rect }
    let ratio = current.aspectRatio || 16 / 9
    // Match the video's natural aspect ratio so the full frame fills edge-to-edge without black bars or cropping
    if (opts?.videoWidth && opts?.videoHeight && opts.videoWidth > 0 && opts.videoHeight > 0) {
      ratio = opts.videoWidth / opts.videoHeight
      const bottomEdge = base.y + base.height
      const targetHeight = Math.round(base.width / ratio)
      base.height = targetHeight
      base.y = bottomEdge - targetHeight
    }
    const nextRect = clampMiniPlayerRect(base)
    set({
      tabId,
      rect: nextRect,
      aspectRatio: ratio,
      isPaused: opts?.paused ?? false,
      isMuted: opts?.muted ?? false
    })
  },

  closeMiniPlayer: (tabId) => {
    const current = get()
    if (!current.tabId) return
    if (tabId && current.tabId !== tabId) return
    set({ tabId: null, isInteracting: false })
  },

  dismissMiniPlayer: (tabId) => {
    const current = get()
    const target = tabId ?? current.tabId
    if (!target) return
    set({
      tabId: current.tabId === target ? null : current.tabId,
      isInteracting: false,
      dismissedTabIds: { ...current.dismissedTabIds, [target]: true }
    })
  },

  clearDismissed: (tabId) => {
    const current = get()
    if (!current.dismissedTabIds[tabId]) return
    const next = { ...current.dismissedTabIds }
    delete next[tabId]
    set({ dismissedTabIds: next })
  },

  setRect: (rect, persist = true) => {
    const clamped = clampMiniPlayerRect(rect)
    if (persist) saveRect(clamped)
    set({ rect: clamped })
  },

  setMediaState: (state) => {
    const updates: Partial<MiniPlayerState> = {}
    if (typeof state.isPaused === 'boolean') updates.isPaused = state.isPaused
    if (typeof state.isMuted === 'boolean') updates.isMuted = state.isMuted
    if (Object.keys(updates).length > 0) set(updates)
  },

  setInteracting: (interacting) => set({ isInteracting: interacting }),

  clampToViewport: () => {
    const current = get()
    const clamped = clampMiniPlayerRect(current.rect)
    if (
      clamped.x !== current.rect.x ||
      clamped.y !== current.rect.y ||
      clamped.width !== current.rect.width ||
      clamped.height !== current.rect.height
    ) {
      set({ rect: clamped })
    }
  }
}))
