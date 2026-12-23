import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

const night = ['#ffc75c', '#ff668f', '#62dfff', '#b48aff', '#64ffbf', '#ffe5a3']
const day = ['#bf6107', '#d12a5a', '#146bca', '#8444ce', '#008871', '#b07805']

function makeBurst(time: number, x: number, y: number, color: number) {
  const sparks = Array.from({ length: 96 }, (_, i) => {
    const angle = Math.random() * 2 * Math.PI
    // Project a spherical shell into the screen plane.
    const speed = Math.sqrt(1 - Math.random() ** 2) * (0.85 + Math.random() * 0.3)
    return {
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      life: 1.25 + Math.random() * 0.95,
      gold: i % 5 === 0
    }
  })
  return { time, x, y, sparks, color }
}

function createShow() {
  const bursts = [makeBurst(0, 0.24, 0.32, 0), makeBurst(0.18, 0.76, 0.28, 2)]
  for (let i = 0; i < 13; i++) {
    const time = i < 9 ? 1.2 + i * 0.83 : 8.6 + (i - 9) * 0.32
    const x = 0.16 + Math.random() * 0.23
    bursts.push(
      makeBurst(time, i % 2 ? 1 - x : x, 0.19 + Math.random() * 0.32, (i + 1) % night.length)
    )
  }
  return bursts
}

export function Fireworks({ onFinish }: { onFinish?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!canvas || !ctx || motion.matches) return

    const resize = () => {
      // Keep the temporary full-window canvas within a 1080p pixel budget.
      const pixels = Math.max(1, window.innerWidth * window.innerHeight)
      const ratio = Math.min(window.devicePixelRatio, 1.5, Math.sqrt((1920 * 1080) / pixels))
      canvas.width = Math.round(window.innerWidth * ratio)
      canvas.height = Math.round(window.innerHeight * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.lineCap = 'round'
    }
    function glow(x: number, y: number, radius: number, color: string) {
      if (!ctx) return
      const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
      light.addColorStop(0, '#fffbe1')
      light.addColorStop(0.22, color)
      light.addColorStop(1, color + '00')
      ctx.fillStyle = light
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    }
    const bursts = createShow()
    const start = performance.now()
    let lastFrame = -1
    let frame: number
    const stop = () => {
      cancelAnimationFrame(frame)
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      onFinish?.()
    }
    const draw = (timestamp: number) => {
      const elapsed = Math.max(0, (timestamp - start) / 1000)
      if (elapsed >= 12) return stop()
      const index = Math.floor(elapsed * 30)
      if (index === lastFrame) {
        frame = requestAnimationFrame(draw)
        return
      }
      lastFrame = index
      const w = window.innerWidth
      const h = window.innerHeight
      const radius = Math.min(w * 0.19, h * 0.26, 260)
      const dark = document.documentElement.classList.contains('dark')
      const palette = dark ? night : day
      ctx.clearRect(0, 0, w, h)
      for (const burst of bursts) {
        const t = elapsed - burst.time
        if (t < -0.85 || t > 2.2) continue
        const x = burst.x * w
        const y = burst.y * h
        if (t < 0) {
          // Slowing ascent, with a short trail of hot embers.
          for (let i = 0; i < 14; i++) {
            const age = (-t + i * 0.009) / 0.85
            ctx.globalAlpha = (1 - i / 14) ** 2
            glow(
              x + (burst.x - 0.5) * radius * age,
              y + (h - y) * age ** 1.6,
              i ? 2.5 : 7,
              dark ? '#ffc45e' : '#bf6107'
            )
          }
          continue
        }
        if (t < 0.35) {
          ctx.globalAlpha = (1 - t / 0.35) * 0.8
          glow(x, y, radius * (0.12 + t), palette[burst.color])
        }
        // Drag slows the expanding shell as gravity draws the sparks down.
        const tail = Math.max(0, t - 0.075)
        const distance = radius * (1 - Math.exp(-2.5 * t))
        const previous = radius * (1 - Math.exp(-2.5 * tail))
        for (const spark of burst.sparks) {
          if (t >= spark.life) continue
          const fade = 1 - (t / spark.life) ** 2
          const sx = x + spark.dx * distance
          const sy = y + spark.dy * distance + radius * 0.23 * t * t
          ctx.globalAlpha = fade
          ctx.lineWidth = 0.7 + fade * 1.4
          ctx.strokeStyle = spark.gold ? (dark ? '#ffe3a3' : '#aa5700') : palette[burst.color]
          ctx.beginPath()
          ctx.moveTo(x + spark.dx * previous, y + spark.dy * previous + radius * 0.23 * tail * tail)
          ctx.lineTo(sx, sy)
          ctx.stroke()
          ctx.fillStyle = '#fff8db'
          ctx.fillRect(sx - 0.75, sy - 0.75, 1.5, 1.5)
        }
      }
      frame = requestAnimationFrame(draw)
    }
    resize()
    window.addEventListener('resize', resize)
    motion.addEventListener('change', stop)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      motion.removeEventListener('change', stop)
    }
  }, [onFinish])

  return createPortal(
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[110] h-full w-full motion-reduce:hidden"
    />,
    document.body
  )
}
