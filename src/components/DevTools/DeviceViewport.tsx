import { useLayoutEffect, useRef, useState, type PropsWithChildren, type ReactElement } from 'react'
import { RotateCw, X } from 'lucide-react'
import { useBrowserStore } from '@/store/useBrowserStore'

const presets = [
  { name: 'Small phone', width: 360, height: 800 },
  { name: 'Phone', width: 390, height: 844 },
  { name: 'Large phone', width: 430, height: 932 },
  { name: 'Tablet', width: 768, height: 1024 },
  { name: 'Laptop', width: 1366, height: 768 },
  { name: 'Desktop', width: 1920, height: 1080 }
]

const control = 'h-6 rounded border border-border bg-background px-1 text-xs text-foreground'

type Dimension = 'width' | 'height'
type Size = Record<Dimension, number>

function dimension(value: number): number {
  return Math.min(4096, Math.max(100, Math.round(value)))
}

/** Keep the same webview mounted while changing its CSS viewport and display scale. */
export function DeviceViewport({ focused, children }: PropsWithChildren<{ focused: boolean }>): ReactElement {
  const active = useBrowserStore((s) => focused && s.deviceToolbar)
  const toggle = useBrowserStore((s) => s.toggleDeviceToolbar)
  const [size, setSize] = useState<Size>(presets[1])
  const [fit, setFit] = useState(true)
  const [scale, setScale] = useState(1)
  const stage = useRef<HTMLDivElement>(null)
  const preset = presets.find((p) => p.width === size.width && p.height === size.height)

  useLayoutEffect(() => {
    const el = stage.current
    if (!el || !active) return
    const resize = (): void => {
      const available = Math.min((el.clientWidth - 24) / size.width, (el.clientHeight - 24) / size.height)
      setScale(fit ? Math.max(0.01, Math.min(1, available)) : 1)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [active, fit, size])

  const field = (axis: Dimension): ReactElement => (
    <input
      key={axis + size[axis]}
      aria-label={'Viewport ' + axis}
      className={control + ' w-16 text-center tabular-nums'}
      type="number" min={100} max={4096} defaultValue={size[axis]}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') e.currentTarget.value = String(size[axis])
        if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur()
      }}
      onBlur={(e) => {
        const value = e.currentTarget.valueAsNumber
        const next = Number.isFinite(value) ? dimension(value) : size[axis]
        e.currentTarget.value = String(next)
        setSize((s) => ({ ...s, [axis]: next }))
      }}
    />
  )

  return (
    <>
      {active && (
        <div role="toolbar" aria-label="Device toolbar"
          className="flex flex-wrap items-center justify-center gap-1 py-1 px-2 shrink-0 border-b border-border bg-muted text-xs">
          <select className={control} aria-label="Viewport preset" value={preset?.name ?? ''}
            onChange={(e) => {
              const next = presets.find((p) => p.name === e.target.value)
              if (next) setSize(next)
            }}>
            <option value="" disabled>Custom</option>
            {presets.map((p) => <option key={p.name}>{p.name}</option>)}
          </select>
          {field('width')} × {field('height')}
          <button className={control} aria-label="Rotate viewport" title="Rotate viewport"
            onClick={() => setSize(({ width, height }) => ({ width: height, height: width }))}>
            <RotateCw size={14} />
          </button>
          <select className={control} aria-label="Viewport scale" value={fit ? 'fit' : 'actual'}
            onChange={(e) => setFit(e.target.value === 'fit')}>
            <option value="fit">Fit{fit ? ' ' + Math.round(scale * 100) + '%' : ''}</option>
            <option value="actual">100%</option>
          </select>
          <button className="p-1 rounded hover:bg-background" aria-label="Close device toolbar"
            title="Close device toolbar" onClick={toggle}>
            <X size={15} />
          </button>
        </div>
      )}
      <div ref={stage} className={active ? 'flex flex-1 min-h-0 min-w-0 overflow-auto bg-muted/60 p-3' : 'contents'}>
        <div className={active ? 'm-auto shrink-0 overflow-hidden shadow-md ring-1 ring-border' : 'contents'}
          style={active ? { width: size.width * scale, height: size.height * scale } : undefined}>
          <div className={active ? 'flex flex-col origin-top-left' : 'contents'}
            style={active ? { width: size.width, height: size.height, transform: 'scale(' + scale + ')' } : undefined}>
            {children}
          </div>
        </div>
      </div>
    </>
  )
}
