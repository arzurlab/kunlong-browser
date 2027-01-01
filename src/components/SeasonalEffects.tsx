import { memo, useEffect, useRef } from 'react'
import { useThemeStore } from '@/store/useThemeStore'
import { useBrowserStore } from '@/store/useBrowserStore'
import crystalUrl from '@/assets/snow-crystals.svg'
import particlesUrl from '@/assets/seasonal-particles.svg'
import envelopeUrl from '@/assets/red-envelope.svg'

type Surface = 'page' | 'sidebar' | 'toolbar'
type Effect = { row: number | null; size: number; speed: number; spin: number }

const snow = { row: null, size: 36, speed: 1, spin: 0.4 }
const fireflies = { row: null, size: 19, speed: -0.34, spin: 0 }
const envelopes = { row: null, size: 51, speed: 1, spin: 0.32 }
const effects = new Map<string, Effect>([
  ['ide-chinese-new-year', envelopes],
  ['ide-khmer-new-year', { row: 4, size: 24, speed: 0.55, spin: 0.72 }],
  ['ide-golden-lotus', fireflies],
  ['ide-founder', fireflies],
  ['ide-krongdev', fireflies],
  ['ide-christmas', snow],
  ['ide-winter', snow],
  ['ide-new-year', { row: 0, size: 19, speed: 1.35, spin: 2.4 }],
  ['ide-spring', { row: 1, size: 22, speed: 0.8, spin: 1.1 }],
  ['ide-summer', { row: 2, size: 24, speed: -0.75, spin: 0 }],
  ['ide-autumn', { row: 3, size: 26, speed: 1, spin: 1.6 }]
])

export const SeasonalEffects = memo(function SeasonalEffects({ surface }: { surface: Surface }) {
  const effect = useThemeStore((s) => effects.get(s.accent))
  const motionEnabled = useBrowserStore((s) => !!s.settings && s.settings.themeAnimations !== false)
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !effect || !motionEnabled) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const glowing = effect === fireflies
    const dropping = effect === envelopes
    // Reuse the same two sprites across particles and frames, including mode changes.
    const makeGlow = (dark: boolean) => {
      const sprite = document.createElement('canvas')
      sprite.width = sprite.height = 32
      const brush = sprite.getContext('2d')!
      const light = brush.createRadialGradient(16, 16, 0, 16, 16, 16)
      light.addColorStop(0, dark ? '#ffffda' : '#a85b04')
      light.addColorStop(.15, dark ? '#ffdf67' : '#dd8810')
      light.addColorStop(.24, '#ffc33366')
      light.addColorStop(1, '#ffc33300')
      brush.fillStyle = light
      brush.fillRect(0, 0, 32, 32)
      return sprite
    }
    const glow = glowing ? { dark: makeGlow(true), light: makeGlow(false) } : null
    const image = new Image()
    if (!glowing) image.src = dropping ? envelopeUrl : effect === snow ? crystalUrl : particlesUrl
    const page = surface === 'page'
    const maxSize = page ? effect.size : dropping ? 18 : effect.size * 0.5
    const count = dropping
      ? (page ? 18 : 6)
      : page ? (effect === snow ? 72 : glowing ? 32 : 48) : surface === 'sidebar' ? 12 : 18
    const particles = Array.from({ length: count }, (_, i) => {
      const depth = Math.random()
      const detailed = effect !== snow || i % 4 === 0
      return {
        detailed,
        column: dropping ? i % 4 : Math.floor(Math.random() * 4),
        size: detailed ? maxSize * (0.45 + depth * 0.55) : 1.5 + depth * 2.5,
        alpha: dropping && page ? 0.42 + depth * 0.45 : 0.18 + depth * 0.26,
        speed: (18 + 30 * depth) * Math.abs(effect.speed),
        spin: (Math.random() - 0.5) * 2 * effect.spin,
        sway: dropping && page ? 16 + Math.random() * 28 : (page ? 24 : 7) * Math.random(),
        phase: Math.random() * Math.PI * 2,
        x: dropping ? (i + Math.random()) / count : Math.random(),
        progress: dropping ? (i * 0.618 + Math.random() / count) % 1 : Math.random()
      }
    })

    // Batch every particle on the same canvas, with no React updates per frame.
    let timer: number | undefined
    let last = 0
    const draw = () => {
      const now = performance.now()
      const dt = Math.min((now - last) / 1000, 0.2)
      last = now
      const { width, height } = canvas
      ctx.clearRect(0, 0, width, height)
      const dark = document.documentElement.classList.contains('dark')
      ctx.fillStyle = dark ? '#f3ffff' : '#438a89'
      for (const f of particles) {
        const path = height + f.size * 2
        f.progress += dt * f.speed / path
        if (f.progress >= 1) {
          f.progress -= 1
          if (!dropping) {
            f.x = Math.random()
            f.column = Math.floor(Math.random() * 4)
          }
        }
        f.phase += dt * 0.65
        const x = f.x * width + Math.sin(f.phase) * f.sway
        const y = (effect.speed < 0 ? 1 - f.progress : f.progress) * path - f.size
        ctx.globalAlpha = f.alpha
        if (dropping) {
          if (!image.naturalWidth) continue
          const coin = f.column === 3
          const flutter = f.phase * 2.4
          ctx.save()
          ctx.translate(x, y + Math.sin(flutter) * f.sway * 0.18)
          ctx.rotate(f.spin + Math.cos(f.phase) * 0.38 + Math.sin(flutter) * 0.12)
          // Let coins turn edge-on while the paper envelopes gently flex.
          ctx.scale(coin ? 0.12 + Math.abs(Math.cos(flutter)) * 0.88 : 0.87 + 0.13 * Math.sin(flutter), 1)
          const tile = image.naturalHeight
          ctx.drawImage(image, f.column * tile, 0, tile, tile, -f.size / 2, -f.size / 2, f.size, f.size)
          const shine = Math.max(0, Math.cos(flutter)) ** 10
          if (page && shine > 0.02) {
            ctx.translate(f.size * (coin ? 0.13 : 0.25), f.size * (coin ? -0.13 : -0.29))
            ctx.scale(shine * f.size / 42, shine * f.size / 42)
            ctx.fillStyle = '#fff7bd'
            ctx.beginPath()
            ctx.moveTo(0, -9)
            ctx.quadraticCurveTo(1, -1, 7, 0)
            ctx.quadraticCurveTo(1, 1, 0, 9)
            ctx.quadraticCurveTo(-1, 1, -7, 0)
            ctx.quadraticCurveTo(-1, -1, 0, -9)
            ctx.fill()
          }
          ctx.restore()
        } else if (glow) {
          const pulse = .5 + .5 * Math.sin(f.phase * 2.6)
          const cy = y + Math.cos(f.phase * 1.7) * f.sway * .36
          const radius = f.size * .5
          ctx.globalAlpha = f.alpha * (.35 + 1.75 * pulse)
          ctx.drawImage(dark ? glow.dark : glow.light, x - radius, cy - radius, f.size, f.size)
        } else if (f.detailed && image.naturalWidth) {
          ctx.save()
          ctx.translate(x, y)
          ctx.rotate(f.phase * f.spin)
          if (effect.row === null) {
            ctx.drawImage(image, -f.size / 2, -f.size / 2, f.size, f.size)
          } else {
            ctx.drawImage(
              image, f.column * 32, effect.row * 32, 32, 32,
              -f.size / 2, -f.size / 2, f.size, f.size
            )
          }
          ctx.restore()
        } else {
          ctx.beginPath()
          ctx.arc(x, y, f.size / 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    let visible = false
    const sync = () => {
      window.clearInterval(timer)
      if (motion.matches || document.hidden || !visible) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        return
      }
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
      last = performance.now()
      draw()
      timer = window.setInterval(draw, 1000 / 15)
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    visibility.observe(canvas)
    const observer = new ResizeObserver(sync)
    observer.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    return () => {
      visibility.disconnect()
      observer.disconnect()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
    }
  }, [surface, effect, motionEnabled])

  if (!motionEnabled || !effect) return null
  return (
    <div aria-hidden="true" className={surface === 'page' ? 'seasonal-effects' : 'holiday-chrome'}>
      <canvas ref={ref} className="block h-full w-full" />
    </div>
  )
})
