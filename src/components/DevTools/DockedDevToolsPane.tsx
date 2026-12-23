import { useEffect, useLayoutEffect, useRef, useState, type PropsWithChildren, type ReactElement } from 'react'
import { ExternalLink, MonitorSmartphone, PanelBottom, PanelLeft, PanelRight, RotateCw, SquareMousePointer, X } from 'lucide-react'
import { modKey } from '@/lib/platform'
import { api } from '@/lib/ipc'
import { useBrowserStore } from '@/store/useBrowserStore'

const sides = { left: PanelLeft, bottom: PanelBottom, right: PanelRight }
type Side = keyof typeof sides

function initialSide(): Side {
  const side = localStorage.getItem('devtools.dockSide')
  return side === 'left' || side === 'bottom' ? side : 'right'
}

const button = 'grid place-items-center rounded size-6 hover:bg-muted-foreground/15 aria-pressed:bg-primary/15 aria-pressed:text-primary'

export function DockedDevToolsPane({ children }: PropsWithChildren): ReactElement {
  const open = useBrowserStore((s) => s.devtoolsOpen)
  const detached = useBrowserStore((s) => s.devtoolsDetached)
  const deviceToolbar = useBrowserStore((s) => s.deviceToolbar)
  const toggleDeviceToolbar = useBrowserStore((s) => s.toggleDeviceToolbar)
  const visible = open && !detached
  const [side, setSide] = useState(initialSide)
  const [width, setWidth] = useState(480)
  const [height, setHeight] = useState(320)
  const frame = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const drag = useRef<number | null>(null)
  const bottom = side === 'bottom'

  useEffect(() => api.devtools.onStateChanged(({ isOpen, isDetached }) => {
    useBrowserStore.setState((s) => ({
      devtoolsOpen: isOpen, devtoolsDetached: isDetached, deviceToolbar: isOpen && s.deviceToolbar
    }))
  }), [])

  useLayoutEffect(() => {
    const area = content.current
    if (!visible || !area || !frame.current) return
    const sync = (): void => {
      const rect = area.getBoundingClientRect()
      void api.devtools.updateBounds({
        x: Math.round(rect.left), y: Math.round(rect.top),
        width: Math.round(rect.width), height: Math.round(rect.height)
      })
    }
    const observer = new ResizeObserver(sync)
    observer.observe(area)
    // A sidebar resize moves the left dock without changing its width.
    observer.observe(frame.current)
    window.addEventListener('resize', sync)
    sync()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', sync)
    }
  }, [visible, side])

  return (
    <div ref={frame} className={`flex min-w-0 min-h-0 flex-1 ${bottom || detached ? 'flex-col' : ''}`}>
      {children}
      {open && (
        <aside
          className={`relative flex flex-col shrink-0 bg-background select-none ${visible && side === 'left' ? 'order-first' : ''}`}
          style={detached ? undefined : bottom ? { height, maxHeight: '75%' } : { width, maxWidth: '75%' }}
        >
          <div
            hidden={detached}
            role="separator"
            aria-label="Resize Developer Tools"
            aria-orientation={bottom ? 'horizontal' : 'vertical'}
            className={`absolute z-40 touch-none hover:bg-primary/50 active:bg-primary/60 ${
              bottom ? 'inset-x-0 top-0 h-1 cursor-row-resize' :
              'inset-y-0 w-1 cursor-col-resize ' + (side === 'left' ? 'right-0' : 'left-0')
            }`}
            onPointerDown={(e) => {
              if (e.button !== 0) return
              e.currentTarget.setPointerCapture(e.pointerId)
              drag.current = e.pointerId
            }}
            onLostPointerCapture={() => { drag.current = null }}
            onPointerMove={(e) => {
              if (drag.current !== e.pointerId || !frame.current) return
              const r = frame.current.getBoundingClientRect()
              if (bottom) setHeight(Math.min(r.height * 0.75, Math.max(180, r.bottom - e.clientY)))
              else setWidth(Math.min(r.width * 0.75, Math.max(280, side === 'left' ? e.clientX - r.left : r.right - e.clientX)))
            }}
          />
          <div className="h-8 px-2 flex items-center gap-1 shrink-0 bg-muted/40 text-xs border-b border-border">
            <button className={button} aria-label="Select an element"
              title={`Select an element in the page (${modKey}+Shift+C)`}
              onClick={() => void api.devtools.togglePicker()}>
              <SquareMousePointer size={16} />
            </button>
            <button className={button} aria-pressed={deviceToolbar} aria-label="Toggle device toolbar"
              title={`Toggle device toolbar (${modKey}+Shift+M)`} onClick={toggleDeviceToolbar}>
              <MonitorSmartphone size={16} />
            </button>
            <button className={button} aria-label="Reload inspected page"
              title={`Reload inspected page (${modKey}+R)`} onClick={() => void api.devtools.reload()}>
              <RotateCw size={15} />
            </button>
            <span className="flex-1 truncate font-medium">
              {detached ? 'Developer Tools in separate window' : 'Developer Tools'}
            </span>
            <div role="group" aria-label="Dock side" className="flex shrink-0">
              {detached ? (
                <button className="px-2 rounded h-6 text-primary hover:bg-primary/10"
                  onClick={() => void api.devtools.dock()}>
                  Dock back
                </button>
              ) : (
                <button className={button} title="Undock into separate window" aria-label="Undock into separate window"
                  onClick={() => void api.devtools.detach()}>
                  <ExternalLink size={15} />
                </button>
              )}
              {(Object.keys(sides) as Side[]).map((position) => {
                const Icon = sides[position]
                const label = 'Dock to ' + position
                return (
                  <button key={position} className={button} aria-pressed={visible && side === position}
                    title={label} aria-label={label} onClick={() => {
                      setSide(position)
                      if (detached) void api.devtools.dock()
                      localStorage.setItem('devtools.dockSide', position)
                    }}>
                    <Icon size={16} />
                  </button>
                )
              })}
            </div>
            <button className={button} title="Close Developer Tools" aria-label="Close Developer Tools"
              onClick={() => void api.devtools.close()}>
              <X size={16} />
            </button>
          </div>
          {visible && (
            <div ref={content} className={`flex-1 min-h-0 ${bottom ? '' : side === 'left' ? 'mr-1' : 'ml-1'}`} />
          )}
        </aside>
      )}
    </div>
  )
}
