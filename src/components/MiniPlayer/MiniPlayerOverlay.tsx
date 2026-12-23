import React, { useEffect, useRef, useState, useCallback } from 'react'
import { X, Play, Pause, Volume2, VolumeX, ArrowUpRight } from 'lucide-react'
import {
  useMiniPlayerStore,
  clampMiniPlayerRect,
  MINI_PLAYER_MIN_WIDTH,
  MINI_PLAYER_MIN_HEIGHT
} from '@/store/useMiniPlayerStore'
import { useBrowserStore } from '@/store/useBrowserStore'
import { webviewRegistry } from '@/lib/webviewRegistry'
import { isVideoFeed } from '@shared/pictureInPicture'
import {
  stepMiniPlayerScript,
  ENTER_NATIVE_PIP_SCRIPT,
  EXIT_NATIVE_PIP_SCRIPT,
  GET_MINI_VIDEO_STATE_SCRIPT,
  TOGGLE_MINI_VIDEO_MUTE_SCRIPT,
  TOGGLE_MINI_VIDEO_PLAY_SCRIPT
} from '@/lib/miniPlayerScripts'
import { api } from '@/lib/ipc'

type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

interface MiniPlayerOverlayProps {
  /** Called when the user wants to jump back to the playing tab */
  onReturnToTab?: (tabId: string) => void
}

const RESIZE_CURSORS: Record<ResizeDir, string> = {
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
  nw: 'nwse-resize',
  se: 'nwse-resize'
}

export const MiniPlayerOverlay: React.FC<MiniPlayerOverlayProps> = ({ onReturnToTab }) => {
  const tabId = useMiniPlayerStore((s) => s.tabId)
  const rect = useMiniPlayerStore((s) => s.rect)
  const isPaused = useMiniPlayerStore((s) => s.isPaused)
  const isMuted = useMiniPlayerStore((s) => s.isMuted)
  const isInteracting = useMiniPlayerStore((s) => s.isInteracting)
  const aspectRatio = useMiniPlayerStore((s) => s.aspectRatio)
  const setRect = useMiniPlayerStore((s) => s.setRect)
  const setMediaState = useMiniPlayerStore((s) => s.setMediaState)
  const setInteracting = useMiniPlayerStore((s) => s.setInteracting)
  const dismissMiniPlayer = useMiniPlayerStore((s) => s.dismissMiniPlayer)
  const closeMiniPlayer = useMiniPlayerStore((s) => s.closeMiniPlayer)
  const clampToViewport = useMiniPlayerStore((s) => s.clampToViewport)

  const [hovered, setHovered] = useState(false)
  const lastStep = useRef(-Infinity)
  const [activeCursor, setActiveCursor] = useState<string | null>(null)
  const dragStateRef = useRef<{
    type: 'move' | 'resize'
    dir?: ResizeDir
    startX: number
    startY: number
    startRect: { x: number; y: number; width: number; height: number }
    moved: boolean
  } | null>(null)

  // Keep mini-player inside viewport when window resizes
  useEffect(() => {
    const onResize = () => clampToViewport()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [clampToViewport])

  // Hand off to OS always-on-top Picture-in-Picture when the browser window is minimized,
  // and return seamlessly to the rounded in-app mini-player when the window is restored.
  useEffect(() => {
    const onMin = api.window?.onMinimized
    const onRes = api.window?.onRestored
    if (!onMin || !onRes) return

    let autoPipTabId: string | null = null

    const unsubMin = onMin(() => {
      if (!useBrowserStore.getState().settings?.autoMiniPlayer) return
      const miniTabId = useMiniPlayerStore.getState().tabId
      const targetTabId = miniTabId ?? useBrowserStore.getState().activeTabId
      if (!targetTabId) return
      const el = webviewRegistry.get(targetTabId)
      if (!el) return
      try {
        el.executeJavaScript(ENTER_NATIVE_PIP_SCRIPT, true)
          .then((res: { active?: boolean } | null) => {
            if (res?.active) autoPipTabId = targetTabId
          })
          .catch(() => {})
      } catch {}
    })

    const unsubRes = onRes(() => {
      const targetTabId = autoPipTabId ?? useMiniPlayerStore.getState().tabId
      autoPipTabId = null
      if (!targetTabId) return
      const el = webviewRegistry.get(targetTabId)
      if (!el) return
      try {
        el.executeJavaScript(EXIT_NATIVE_PIP_SCRIPT).catch(() => {})
      } catch {}
    })

    return () => {
      unsubMin?.()
      unsubRes?.()
    }
  }, [])

  // Periodically sync paused/muted/ended state from the popped-out <video>
  useEffect(() => {
    if (!tabId) return
    const sync = async () => {
      const el = webviewRegistry.get(tabId)
      if (!el) return
      try {
        const res = (await el.executeJavaScript(GET_MINI_VIDEO_STATE_SCRIPT)) as {
          paused?: boolean
          muted?: boolean
          ended?: boolean
        } | null
        if (res) {
          setMediaState({ isPaused: res.paused, isMuted: res.muted })
        }
      } catch {}
    }
    const id = window.setInterval(sync, 1000)
    return () => window.clearInterval(id)
  }, [tabId, setMediaState])

  const handleTogglePlay = useCallback(async () => {
    if (!tabId) return
    const el = webviewRegistry.get(tabId)
    if (!el) return
    try {
      const res = (await el.executeJavaScript(TOGGLE_MINI_VIDEO_PLAY_SCRIPT, true)) as {
        paused?: boolean
        muted?: boolean
      } | null
      if (res) {
        setMediaState({ isPaused: res.paused, isMuted: res.muted })
      }
    } catch {}
  }, [tabId, setMediaState])

  const handleToggleMute = useCallback(async () => {
    if (!tabId) return
    const el = webviewRegistry.get(tabId)
    if (!el) return
    try {
      const res = (await el.executeJavaScript(TOGGLE_MINI_VIDEO_MUTE_SCRIPT, true)) as {
        paused?: boolean
        muted?: boolean
      } | null
      if (res) {
        setMediaState({ isPaused: res.paused, isMuted: res.muted })
      }
    } catch {}
  }, [tabId, setMediaState])

  const handleClose = useCallback(() => {
    if (!tabId) return
    dismissMiniPlayer(tabId)
  }, [tabId, dismissMiniPlayer])

  const handleReturnToTab = useCallback(() => {
    if (!tabId) return
    const targetId = tabId
    closeMiniPlayer(targetId)
    if (onReturnToTab) {
      onReturnToTab(targetId)
      return
    }
    // Fallback: switch space if needed and activate the tab
    const store = useBrowserStore.getState()
    for (const [spaceId, tabs] of Object.entries(store.tabsBySpace)) {
      if (tabs.some((t) => t.id === targetId)) {
        if (store.activeSpaceId !== spaceId) {
          store.setActiveSpaceId(spaceId)
        }
        store.setActiveTabId(targetId)
        break
      }
    }
  }, [tabId, closeMiniPlayer, onReturnToTab])

  // Pointer drag / resize lifecycle
  useEffect(() => {
    if (!tabId) return

    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current
      if (!drag) return

      const dx = e.clientX - drag.startX
      const dy = e.clientY - drag.startY

      if (!drag.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) {
        return
      }
      drag.moved = true

      if (drag.type === 'move') {
        const next = clampMiniPlayerRect({
          x: drag.startRect.x + dx,
          y: drag.startRect.y + dy,
          width: drag.startRect.width,
          height: drag.startRect.height
        })
        setRect(next, false)
        return
      }

      // Aspect-ratio-locked resize so the video always fills the frame edge-to-edge (no black bars, no cropping)
      const dir = drag.dir || 'se'
      const ratio = aspectRatio > 0 ? aspectRatio : 16 / 9
      const sr = drag.startRect
      const vw = window.innerWidth
      const vh = window.innerHeight

      // Compute available bounds based on the anchored opposite edge/corner
      const anchorRight = dir.includes('w')
      const anchorBottom = dir.includes('n')
      const fixedX = anchorRight ? sr.x + sr.width : sr.x
      const fixedY = anchorBottom ? sr.y + sr.height : sr.y

      const availW = anchorRight ? fixedX : vw - fixedX
      const availH = anchorBottom ? fixedY : vh - fixedY

      // Minimum size preserving aspect ratio
      const minW = Math.max(MINI_PLAYER_MIN_WIDTH, Math.round(MINI_PLAYER_MIN_HEIGHT * ratio))
      // Maximum size preserving aspect ratio within viewport bounds
      const maxW = Math.max(minW, Math.min(availW, Math.floor(availH * ratio)))

      let nextW = sr.width
      if (dir === 'e') {
        nextW = sr.width + dx
      } else if (dir === 'w') {
        nextW = sr.width - dx
      } else if (dir === 's') {
        nextW = (sr.height + dy) * ratio
      } else if (dir === 'n') {
        nextW = (sr.height - dy) * ratio
      } else {
        // Corner handles: choose dominant drag axis for natural feel
        const dw = dir.includes('w') ? -dx : dx
        const dh = dir.includes('n') ? -dy : dy
        nextW = Math.abs(dw) >= Math.abs(dh * ratio) ? sr.width + dw : (sr.height + dh) * ratio
      }

      const width = Math.round(Math.min(maxW, Math.max(minW, nextW)))
      const height = Math.round(width / ratio)

      let x = anchorRight ? fixedX - width : fixedX
      let y = anchorBottom ? fixedY - height : fixedY

      // If dragging pure e/w edge and bottom overflows viewport, keep it inside viewport
      if (!anchorBottom && y + height > vh) {
        y = Math.max(0, vh - height)
      }
      if (!anchorRight && x + width > vw) {
        x = Math.max(0, vw - width)
      }

      setRect({ x, y, width, height }, false)
    }

    const handlePointerUp = () => {
      const drag = dragStateRef.current
      if (!drag) return
      dragStateRef.current = null
      setInteracting(false)
      setActiveCursor(null)

      if (drag.moved) {
        // Persist final position/size
        setRect(useMiniPlayerStore.getState().rect, true)
      } else if (drag.type === 'move') {
        // Simple click without dragging toggles play/pause
        void handleTogglePlay()
      }
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [tabId, aspectRatio, setRect, setInteracting, handleTogglePlay])

  const startMove = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    dragStateRef.current = {
      type: 'move',
      startX: e.clientX,
      startY: e.clientY,
      startRect: { ...rect },
      moved: false
    }
    setInteracting(true)
    setActiveCursor('grabbing')
  }

  const startResize = (dir: ResizeDir) => (e: React.PointerEvent) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    dragStateRef.current = {
      type: 'resize',
      dir,
      startX: e.clientX,
      startY: e.clientY,
      startRect: { ...rect },
      moved: true
    }
    setInteracting(true)
    setActiveCursor(RESIZE_CURSORS[dir])
  }

  if (!tabId) return null

  return (
    <>
      {/* Invisible full-screen shield during drag/resize so webviews never swallow pointer events */}
      {isInteracting && (
        <div
          className="fixed inset-0 z-[48] bg-transparent select-none"
          style={{ cursor: activeCursor || 'grabbing' }}
        />
      )}

      {/* Floating frame overlaid on top of the minimized <webview> */}
      <div
        role="region"
        aria-label="Floating video mini-player"
        onWheel={(e) => {
          if (e.ctrlKey || !e.deltaY || performance.now() - lastStep.current < 500) return
          const el = webviewRegistry.get(tabId)
          if (!el || !isVideoFeed(el.getURL())) return
          lastStep.current = performance.now()
          void el.executeJavaScript(stepMiniPlayerScript(e.deltaY), true).catch(() => {})
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: 'fixed',
          left: rect.x,
          top: rect.y,
          width: rect.width,
          height: rect.height,
          zIndex: 46,
          borderRadius: 12
        }}
        className="select-none pointer-events-none"
      >
        {/* Subtle outer border ring matching the rounded mini-player */}
        <div className="absolute inset-0 rounded-[12px] ring-1 ring-white/15 pointer-events-none" />

        {/* Central drag & click-to-toggle-play surface */}
        <div
          onPointerDown={startMove}
          onDoubleClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            handleReturnToTab()
          }}
          className="absolute inset-2 pointer-events-auto cursor-grab active:cursor-grabbing rounded-[8px]"
          title="Drag to move · Click to play/pause · Double-click to return to tab"
        />

        {/* Always-visible crisp close button in the top-right corner (matches reference image) */}
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation()
            void handleClose()
          }}
          aria-label="Close mini-player"
          title="Close mini-player"
          className="absolute top-2.5 right-2.5 z-20 pointer-events-auto flex items-center justify-center w-7 h-7 rounded-full text-white/95 hover:text-white bg-black/25 hover:bg-black/60 backdrop-blur-sm transition-all duration-150"
        >
          <X className="w-4 h-4 stroke-[2]" />
        </button>

        {/* Subtle hover-only controls (hidden at rest for a clean borderless video look) */}
        <div
          className={`absolute bottom-2.5 left-2.5 z-20 flex items-center gap-1 px-1.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/10 transition-opacity duration-150 ${
            hovered || isPaused ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            aria-label={isPaused ? 'Play' : 'Pause'}
            title={isPaused ? 'Play' : 'Pause'}
            className="flex items-center justify-center w-6 h-6 rounded-full text-white/90 hover:text-white hover:bg-white/15 transition-colors"
          >
            {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
          </button>
          <button
            type="button"
            onClick={() => void handleToggleMute()}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            title={isMuted ? 'Unmute' : 'Mute'}
            className="flex items-center justify-center w-6 h-6 rounded-full text-white/90 hover:text-white hover:bg-white/15 transition-colors"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleReturnToTab}
            aria-label="Back to tab"
            title="Back to tab"
            className="flex items-center justify-center w-6 h-6 rounded-full text-white/90 hover:text-white hover:bg-white/15 transition-colors"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4 edge resize handles */}
        <div
          onPointerDown={startResize('n')}
          className="absolute -top-1 left-3 right-3 h-2.5 pointer-events-auto cursor-ns-resize"
        />
        <div
          onPointerDown={startResize('s')}
          className="absolute -bottom-1 left-3 right-3 h-2.5 pointer-events-auto cursor-ns-resize"
        />
        <div
          onPointerDown={startResize('w')}
          className="absolute top-3 bottom-3 -left-1 w-2.5 pointer-events-auto cursor-ew-resize"
        />
        <div
          onPointerDown={startResize('e')}
          className="absolute top-3 bottom-3 -right-1 w-2.5 pointer-events-auto cursor-ew-resize"
        />

        {/* 4 corner resize handles */}
        <div
          onPointerDown={startResize('nw')}
          className="absolute -top-1 -left-1 w-3.5 h-3.5 pointer-events-auto cursor-nwse-resize"
        />
        <div
          onPointerDown={startResize('ne')}
          className="absolute -top-1 -right-1 w-3.5 h-3.5 pointer-events-auto cursor-nesw-resize"
        />
        <div
          onPointerDown={startResize('sw')}
          className="absolute -bottom-1 -left-1 w-3.5 h-3.5 pointer-events-auto cursor-nesw-resize"
        />
        <div
          onPointerDown={startResize('se')}
          className="absolute -bottom-1 -right-1 w-3.5 h-3.5 pointer-events-auto cursor-nwse-resize"
        />
      </div>
    </>
  )
}
