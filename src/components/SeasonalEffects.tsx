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
const founder = { row: null, size: 18, speed: -0.26, spin: 0.45 }
const goldenLotus = { row: null, size: 22, speed: 0.36, spin: 0.65 }
const galaxy = { row: null, size: 17, speed: -0.18, spin: 0.5 }
const krongdev = { row: null, size: 15, speed: -0.22, spin: 0.55 }
const envelopes = { row: null, size: 51, speed: 1, spin: 0.32 }
const effects = new Map<string, Effect>([
  ['ide-chinese-new-year', envelopes],
  ['ide-khmer-new-year', { row: 4, size: 24, speed: 0.55, spin: 0.72 }],
  ['ide-golden-lotus', goldenLotus],
  ['ide-founder', founder],
  ['ide-midnight-galaxy', galaxy],
  ['ide-krongdev', krongdev],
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
    const isFounder = effect === founder
    const isLotus = effect === goldenLotus
    const isGalaxy = effect === galaxy
    const isKrongDev = effect === krongdev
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
    const glow = glowing || isFounder || isLotus || isGalaxy || isKrongDev ? { dark: makeGlow(true), light: makeGlow(false) } : null
    const image = new Image()
    if (!glowing && !isFounder && !isLotus && !isGalaxy && !isKrongDev) image.src = dropping ? envelopeUrl : effect === snow ? crystalUrl : particlesUrl
    const page = surface === 'page'
    const maxSize = page ? effect.size : dropping ? 18 : effect.size * 0.5
    const count = dropping
      ? (page ? 18 : 6)
      : isFounder
        ? (page ? 40 : surface === 'sidebar' ? 10 : 16)
        : isLotus
          ? (page ? 34 : surface === 'sidebar' ? 8 : 14)
          : isGalaxy
            ? (page ? 44 : surface === 'sidebar' ? 10 : 16)
            : isKrongDev
              ? (page ? 32 : surface === 'sidebar' ? 8 : 14)
              : page ? (effect === snow ? 72 : glowing ? 32 : 48) : surface === 'sidebar' ? 12 : 18
    const particles = Array.from({ length: count }, (_, i) => {
      const depth = Math.random()
      const detailed = effect !== snow || i % 4 === 0
      return {
        detailed,
        star: isFounder && i % 4 === 0,
        column: dropping ? i % 4 : Math.floor(Math.random() * 4),
        size: detailed ? maxSize * (0.45 + depth * 0.55) : 1.5 + depth * 2.5,
        alpha: dropping && page ? 0.42 + depth * 0.45 : isFounder ? 0.22 + depth * 0.34 : 0.18 + depth * 0.26,
        speed: (18 + 30 * depth) * Math.abs(effect.speed),
        spin: (Math.random() - 0.5) * 2 * effect.spin,
        sway: dropping && page ? 16 + Math.random() * 28 : isFounder ? (page ? 28 : 8) * (0.35 + depth * 0.65) : (page ? 24 : 7) * Math.random(),
        phase: Math.random() * Math.PI * 2,
        x: dropping ? (i + Math.random()) / count : Math.random(),
        progress: dropping ? (i * 0.618 + Math.random() / count) % 1 : Math.random()
      }
    })
    const streak = { active: false, progress: 0, cooldown: 2.5 + Math.random() * 3, x: 0, y: 0, len: 140, angle: 0.42 }
    const packets = isKrongDev && page
      ? Array.from({ length: 5 }, (_, i) => ({
          horizontal: i % 2 === 0,
          lane: 0.14 + i * 0.17,
          progress: Math.random(),
          speed: 0.11 + Math.random() * 0.08,
          len: 52 + Math.random() * 48
        }))
      : []
    const ripples: { x: number; y: number; r: number; maxR: number; alpha: number }[] = []
    let rippleCooldown = 1.8
    const drawLotusPetal = (cx: number, cy: number, size: number, rotation: number, dark: boolean, flutter: number) => {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rotation)
      ctx.scale(0.6 + Math.abs(Math.cos(flutter)) * 0.4, 1)
      const g = ctx.createLinearGradient(0, -size, 0, size * 0.6)
      if (dark) {
        g.addColorStop(0, '#fff4c4')
        g.addColorStop(0.55, '#f5cb6e')
        g.addColorStop(1, '#b87619')
      } else {
        g.addColorStop(0, '#e5b244')
        g.addColorStop(0.6, '#b87d1a')
        g.addColorStop(1, '#7a4d08')
      }
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(0, -size * 0.9)
      ctx.bezierCurveTo(size * 0.55, -size * 0.35, size * 0.48, size * 0.35, 0, size * 0.6)
      ctx.bezierCurveTo(-size * 0.48, size * 0.35, -size * 0.55, -size * 0.35, 0, -size * 0.9)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
    const drawFourPointStar = (cx: number, cy: number, outer: number, inner: number, rotation: number, fill: string) => {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rotation)
      ctx.fillStyle = fill
      ctx.beginPath()
      for (let i = 0; i < 8; i++) {
        const radius = i % 2 === 0 ? outer : inner
        const a = (i * Math.PI) / 4
        if (i === 0) ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius)
        else ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius)
      }
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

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
      if (isFounder) {
        const starPositions: { x: number; y: number; alpha: number }[] = []
        const gold = dark ? '#e8b86d' : '#7d4f16'
        const ivory = dark ? '#fdf1d4' : '#5e3a0e'
        if (isGalaxy) {
        const violet = dark ? '#c4b5ff' : '#5842b8'
        const cyan = dark ? '#7de3ff' : '#2e7ca8'
        const starWhite = dark ? '#f3eeff' : '#3a2985'
        for (let i = 0; i < particles.length; i++) {
          const f = particles[i]
          const isSpark = i % 4 === 0
          const isCyan = i % 3 === 0
          const path = height + f.size * 2
          f.progress += (dt * f.speed) / path
          f.x += (dt * 0.005 * (isCyan ? 1.2 : 0.6)) % 1
          if (f.x > 1.04) f.x -= 1.08
          if (f.progress >= 1) {
            f.progress -= 1
            f.x = Math.random()
          }
          f.phase += dt * 0.78
          const x = f.x * width + Math.sin(f.phase * 0.75) * f.sway * 0.5
          const y = (1 - f.progress) * path - f.size
          const twinkle = 0.5 + 0.5 * Math.sin(f.phase * 2.4)
          const a = f.alpha * (0.3 + twinkle * 1.0)
          const color = isCyan ? cyan : violet

          if (isSpark) {
            const radius = f.size * (0.28 + twinkle * 0.25)
            ctx.globalAlpha = a * 0.35
            ctx.fillStyle = color
            ctx.beginPath()
            ctx.arc(x, y, radius * 2.1, 0, Math.PI * 2)
            ctx.fill()
            ctx.globalAlpha = Math.min(0.95, a * 1.15)
            drawFourPointStar(x, y, radius, radius * 0.2, f.phase * f.spin * 0.6, starWhite)
          } else {
            ctx.globalAlpha = a * 0.28
            ctx.fillStyle = color
            ctx.beginPath()
            ctx.arc(x, y, Math.max(2.2, f.size * 0.24), 0, Math.PI * 2)
            ctx.fill()
            ctx.globalAlpha = Math.min(0.92, a * 1.1)
            ctx.fillStyle = starWhite
            ctx.beginPath()
            ctx.arc(x, y, Math.max(0.75, f.size * 0.075), 0, Math.PI * 2)
            ctx.fill()
          }
        }

        if (page) {
          if (streak.active) {
            streak.progress += dt * 1.05
            if (streak.progress >= 1) {
              streak.active = false
              streak.cooldown = 3 + Math.random() * 4.5
            } else {
              const travel = Math.min(width, height) * 0.46
              const sx = streak.x + Math.cos(streak.angle) * travel * streak.progress
              const sy = streak.y + Math.sin(streak.angle) * travel * streak.progress
              const tx = sx - Math.cos(streak.angle) * streak.len
              const ty = sy - Math.sin(streak.angle) * streak.len
              const fade = Math.sin(streak.progress * Math.PI)
              const grad = ctx.createLinearGradient(tx, ty, sx, sy)
              grad.addColorStop(0, 'rgba(125, 227, 255, 0)')
              grad.addColorStop(0.65, dark ? `rgba(196, 181, 255, ${0.32 * fade})` : `rgba(88, 66, 184, ${0.24 * fade})`)
              grad.addColorStop(1, dark ? `rgba(255, 255, 255, ${0.88 * fade})` : `rgba(58, 41, 133, ${0.55 * fade})`)
              ctx.globalAlpha = 1
              ctx.strokeStyle = grad
              ctx.lineWidth = 1.4
              ctx.beginPath()
              ctx.moveTo(tx, ty)
              ctx.lineTo(sx, sy)
              ctx.stroke()
              ctx.globalAlpha = fade * 0.9
              drawFourPointStar(sx, sy, 4.5, 1.0, streak.angle, starWhite)
            }
          } else {
            streak.cooldown -= dt
            if (streak.cooldown <= 0) {
              streak.active = true
              streak.progress = 0
              streak.x = width * (0.06 + Math.random() * 0.56)
              streak.y = height * (0.04 + Math.random() * 0.36)
              streak.len = 100 + Math.random() * 100
              streak.angle = 0.25 + Math.random() * 0.26
            }
          }
        }
        return
      }

      if (isKrongDev) {
        const amber = dark ? '#fbbf24' : '#a35200'
        const spark = dark ? '#fef08a' : '#7a3d00'
        // Subtle traveling PCB data packets across the Start Page.
        if (page) {
          ctx.lineWidth = 1.15
          for (const pkt of packets) {
            pkt.progress += dt * pkt.speed
            if (pkt.progress > 1.25) {
              pkt.progress = -0.15
              pkt.lane = 0.12 + Math.random() * 0.76
            }
            if (pkt.horizontal) {
              const y = pkt.lane * height
              const headX = pkt.progress * width
              const tailX = headX - pkt.len
              const grad = ctx.createLinearGradient(tailX, y, headX, y)
              grad.addColorStop(0, 'rgba(251, 191, 36, 0)')
              grad.addColorStop(1, dark ? 'rgba(251, 191, 36, 0.34)' : 'rgba(163, 82, 0, 0.22)')
              ctx.globalAlpha = 1
              ctx.strokeStyle = grad
              ctx.beginPath()
              ctx.moveTo(tailX, y)
              ctx.lineTo(headX, y)
              ctx.stroke()
              ctx.globalAlpha = dark ? 0.55 : 0.38
              ctx.fillStyle = spark
              ctx.fillRect(headX - 1.5, y - 1.5, 3, 3)
            } else {
              const x = pkt.lane * width
              const headY = (1 - pkt.progress) * height
              const tailY = headY + pkt.len
              const grad = ctx.createLinearGradient(x, tailY, x, headY)
              grad.addColorStop(0, 'rgba(251, 191, 36, 0)')
              grad.addColorStop(1, dark ? 'rgba(251, 191, 36, 0.3)' : 'rgba(163, 82, 0, 0.2)')
              ctx.globalAlpha = 1
              ctx.strokeStyle = grad
              ctx.beginPath()
              ctx.moveTo(x, tailY)
              ctx.lineTo(x, headY)
              ctx.stroke()
              ctx.globalAlpha = dark ? 0.5 : 0.35
              ctx.fillStyle = spark
              ctx.fillRect(x - 1.5, headY - 1.5, 3, 3)
            }
          }
        }

        // Floating geometric amber diamond/pixel sparks.
        for (let i = 0; i < particles.length; i++) {
          const f = particles[i]
          const path = height + f.size * 2
          f.progress += (dt * f.speed) / path
          if (f.progress >= 1) {
            f.progress -= 1
            f.x = Math.random()
          }
          f.phase += dt * 0.75
          const x = f.x * width + Math.sin(f.phase * 0.85) * f.sway * 0.45
          const y = (1 - f.progress) * path - f.size
          const pulse = 0.5 + 0.5 * Math.sin(f.phase * 2.1)
          const a = f.alpha * (0.4 + pulse * 0.85)
          const side = Math.max(2.2, f.size * 0.22)
          if (glow) {
            ctx.globalAlpha = a * 0.45
            const halo = side * 3.2
            ctx.drawImage(dark ? glow.dark : glow.light, x - halo, y - halo, halo * 2, halo * 2)
          }
          ctx.save()
          ctx.translate(x, y)
          ctx.rotate(i % 2 === 0 ? Math.PI / 4 + f.phase * f.spin * 0.3 : f.phase * f.spin * 0.25)
          ctx.globalAlpha = Math.min(0.88, a)
          ctx.fillStyle = i % 3 === 0 ? spark : amber
          ctx.fillRect(-side / 2, -side / 2, side, side)
          ctx.restore()
        }
        return
      }

      for (const f of particles) {
          const path = height + f.size * 2
          f.progress += (dt * f.speed) / path
          f.x += (dt * 0.008 * (0.4 + f.sway / 32)) % 1
          if (f.x > 1.04) f.x -= 1.08
          if (f.progress >= 1) {
            f.progress -= 1
            f.x = Math.random()
          }
          f.phase += dt * 0.7
          const x = f.x * width + Math.sin(f.phase * 0.9) * f.sway
          const y = (1 - f.progress) * path - f.size + Math.cos(f.phase * 0.7) * (page ? 8 : 2.5)
          const twinkle = 0.5 + 0.5 * Math.sin(f.phase * 2.2)
          const a = f.alpha * (0.35 + twinkle * 0.95)
          starPositions.push({ x, y, alpha: a })

          if (f.star) {
            const radius = f.size * (0.28 + twinkle * 0.24)
            if (glow) {
              ctx.globalAlpha = a * 0.55
              const halo = radius * 3.1
              ctx.drawImage(dark ? glow.dark : glow.light, x - halo, y - halo, halo * 2, halo * 2)
            }
            ctx.globalAlpha = Math.min(0.95, a * 1.15)
            drawFourPointStar(x, y, radius, radius * 0.22, f.phase * f.spin * 0.65, ivory)
          } else {
            const halo = f.size * (0.45 + twinkle * 0.2)
            if (glow) {
              ctx.globalAlpha = a * 0.85
              ctx.drawImage(dark ? glow.dark : glow.light, x - halo, y - halo, halo * 2, halo * 2)
            }
            ctx.globalAlpha = Math.min(0.9, a * 1.1)
            ctx.fillStyle = gold
            ctx.beginPath()
            ctx.arc(x, y, Math.max(0.8, f.size * 0.085), 0, Math.PI * 2)
            ctx.fill()
          }
        }

        // Delicate celestial constellation threads connecting nearby motes on the Start Page.
        if (page) {
          const maxDist = 135
          ctx.lineWidth = 0.75
          ctx.strokeStyle = gold
          for (let i = 0; i < starPositions.length; i++) {
            const p = starPositions[i]
            for (let j = i + 1; j < starPositions.length; j++) {
              const q = starPositions[j]
              const dx = p.x - q.x
              const dy = p.y - q.y
              const dist = Math.hypot(dx, dy)
              if (dist < maxDist) {
                const lineAlpha = (1 - dist / maxDist) * Math.min(p.alpha, q.alpha) * (dark ? 0.26 : 0.2)
                if (lineAlpha > 0.015) {
                  ctx.globalAlpha = lineAlpha
                  ctx.beginPath()
                  ctx.moveTo(p.x, p.y)
                  ctx.lineTo(q.x, q.y)
                  ctx.stroke()
                }
              }
            }
          }

          // Occasional subtle golden glint streak across the sky.
          if (streak.active) {
            streak.progress += dt * 0.9
            if (streak.progress >= 1) {
              streak.active = false
              streak.cooldown = 4 + Math.random() * 5
            } else {
              const travel = Math.min(width, height) * 0.42
              const sx = streak.x + Math.cos(streak.angle) * travel * streak.progress
              const sy = streak.y + Math.sin(streak.angle) * travel * streak.progress
              const tx = sx - Math.cos(streak.angle) * streak.len
              const ty = sy - Math.sin(streak.angle) * streak.len
              const fade = Math.sin(streak.progress * Math.PI)
              const grad = ctx.createLinearGradient(tx, ty, sx, sy)
              grad.addColorStop(0, dark ? 'rgba(244, 201, 119, 0)' : 'rgba(155, 106, 33, 0)')
              grad.addColorStop(0.75, dark ? `rgba(244, 201, 119, ${0.28 * fade})` : `rgba(155, 106, 33, ${0.22 * fade})`)
              grad.addColorStop(1, dark ? `rgba(255, 246, 216, ${0.72 * fade})` : `rgba(122, 79, 18, ${0.5 * fade})`)
              ctx.globalAlpha = 1
              ctx.strokeStyle = grad
              ctx.lineWidth = 1.25
              ctx.beginPath()
              ctx.moveTo(tx, ty)
              ctx.lineTo(sx, sy)
              ctx.stroke()
              ctx.globalAlpha = fade * 0.85
              drawFourPointStar(sx, sy, 4.2, 1.0, streak.angle, ivory)
            }
          } else {
            streak.cooldown -= dt
            if (streak.cooldown <= 0) {
              streak.active = true
              streak.progress = 0
              streak.x = width * (0.08 + Math.random() * 0.52)
              streak.y = height * (0.04 + Math.random() * 0.34)
              streak.len = 90 + Math.random() * 90
              streak.angle = 0.28 + Math.random() * 0.28
            }
          }
        }
        return
      }

      if (isLotus) {
        const gold = dark ? '#f5cb6e' : '#845506'
        if (page) {
          rippleCooldown -= dt
          if (rippleCooldown <= 0 && ripples.length < 3) {
            ripples.push({
              x: width * (0.12 + Math.random() * 0.76),
              y: height * (0.18 + Math.random() * 0.68),
              r: 6,
              maxR: 54 + Math.random() * 44,
              alpha: dark ? 0.28 : 0.22
            })
            rippleCooldown = 2.4 + Math.random() * 2.6
          }
          ctx.strokeStyle = gold
          ctx.lineWidth = 0.9
          for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i]
            rp.r += dt * 22
            const ratio = rp.r / rp.maxR
            if (ratio >= 1) {
              ripples.splice(i, 1)
              continue
            }
            ctx.globalAlpha = rp.alpha * (1 - ratio)
            ctx.beginPath()
            ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
            ctx.stroke()
            if (rp.r > 18) {
              ctx.globalAlpha = rp.alpha * 0.5 * (1 - ratio)
              ctx.beginPath()
              ctx.arc(rp.x, rp.y, rp.r * 0.62, 0, Math.PI * 2)
              ctx.stroke()
            }
          }
        }

        for (let i = 0; i < particles.length; i++) {
          const f = particles[i]
          const isPetal = i % 3 === 0
          const path = height + f.size * 2
          f.progress += (dt * f.speed) / path
          if (f.progress >= 1) {
            f.progress -= 1
            f.x = Math.random()
          }
          f.phase += dt * 0.72
          const x = f.x * width + Math.sin(f.phase * (isPetal ? 0.95 : 0.8)) * f.sway
          const y = (isPetal ? f.progress : 1 - f.progress) * path - f.size
          const pulse = 0.5 + 0.5 * Math.sin(f.phase * 2.3)

          if (isPetal) {
            ctx.globalAlpha = f.alpha * (0.7 + pulse * 0.35)
            drawLotusPetal(x, y, f.size * 0.52, Math.sin(f.phase * 1.1) * 0.75 + f.spin * 0.6, dark, f.phase * 1.6)
          } else {
            const halo = f.size * (0.45 + pulse * 0.25)
            if (glow) {
              ctx.globalAlpha = f.alpha * (0.4 + pulse * 1.05)
              ctx.drawImage(dark ? glow.dark : glow.light, x - halo, y - halo, halo * 2, halo * 2)
            }
            ctx.globalAlpha = Math.min(0.9, f.alpha * (0.65 + pulse * 0.6))
            ctx.fillStyle = gold
            ctx.beginPath()
            ctx.arc(x, y, Math.max(0.9, f.size * 0.08), 0, Math.PI * 2)
            ctx.fill()
          }
        }
        return
      }

      if (isGalaxy) {
        const violet = dark ? '#c4b5ff' : '#5842b8'
        const cyan = dark ? '#7de3ff' : '#2e7ca8'
        const starWhite = dark ? '#f3eeff' : '#3a2985'
        for (let i = 0; i < particles.length; i++) {
          const f = particles[i]
          const isSpark = i % 4 === 0
          const isCyan = i % 3 === 0
          const path = height + f.size * 2
          f.progress += (dt * f.speed) / path
          f.x += (dt * 0.005 * (isCyan ? 1.2 : 0.6)) % 1
          if (f.x > 1.04) f.x -= 1.08
          if (f.progress >= 1) {
            f.progress -= 1
            f.x = Math.random()
          }
          f.phase += dt * 0.78
          const x = f.x * width + Math.sin(f.phase * 0.75) * f.sway * 0.5
          const y = (1 - f.progress) * path - f.size
          const twinkle = 0.5 + 0.5 * Math.sin(f.phase * 2.4)
          const a = f.alpha * (0.3 + twinkle * 1.0)
          const color = isCyan ? cyan : violet

          if (isSpark) {
            const radius = f.size * (0.28 + twinkle * 0.25)
            ctx.globalAlpha = a * 0.35
            ctx.fillStyle = color
            ctx.beginPath()
            ctx.arc(x, y, radius * 2.1, 0, Math.PI * 2)
            ctx.fill()
            ctx.globalAlpha = Math.min(0.95, a * 1.15)
            drawFourPointStar(x, y, radius, radius * 0.2, f.phase * f.spin * 0.6, starWhite)
          } else {
            ctx.globalAlpha = a * 0.28
            ctx.fillStyle = color
            ctx.beginPath()
            ctx.arc(x, y, Math.max(2.2, f.size * 0.24), 0, Math.PI * 2)
            ctx.fill()
            ctx.globalAlpha = Math.min(0.92, a * 1.1)
            ctx.fillStyle = starWhite
            ctx.beginPath()
            ctx.arc(x, y, Math.max(0.75, f.size * 0.075), 0, Math.PI * 2)
            ctx.fill()
          }
        }

        if (page) {
          if (streak.active) {
            streak.progress += dt * 1.05
            if (streak.progress >= 1) {
              streak.active = false
              streak.cooldown = 3 + Math.random() * 4.5
            } else {
              const travel = Math.min(width, height) * 0.46
              const sx = streak.x + Math.cos(streak.angle) * travel * streak.progress
              const sy = streak.y + Math.sin(streak.angle) * travel * streak.progress
              const tx = sx - Math.cos(streak.angle) * streak.len
              const ty = sy - Math.sin(streak.angle) * streak.len
              const fade = Math.sin(streak.progress * Math.PI)
              const grad = ctx.createLinearGradient(tx, ty, sx, sy)
              grad.addColorStop(0, 'rgba(125, 227, 255, 0)')
              grad.addColorStop(0.65, dark ? `rgba(196, 181, 255, ${0.32 * fade})` : `rgba(88, 66, 184, ${0.24 * fade})`)
              grad.addColorStop(1, dark ? `rgba(255, 255, 255, ${0.88 * fade})` : `rgba(58, 41, 133, ${0.55 * fade})`)
              ctx.globalAlpha = 1
              ctx.strokeStyle = grad
              ctx.lineWidth = 1.4
              ctx.beginPath()
              ctx.moveTo(tx, ty)
              ctx.lineTo(sx, sy)
              ctx.stroke()
              ctx.globalAlpha = fade * 0.9
              drawFourPointStar(sx, sy, 4.5, 1.0, streak.angle, starWhite)
            }
          } else {
            streak.cooldown -= dt
            if (streak.cooldown <= 0) {
              streak.active = true
              streak.progress = 0
              streak.x = width * (0.06 + Math.random() * 0.56)
              streak.y = height * (0.04 + Math.random() * 0.36)
              streak.len = 100 + Math.random() * 100
              streak.angle = 0.25 + Math.random() * 0.26
            }
          }
        }
        return
      }

      if (isKrongDev) {
        const amber = dark ? '#fbbf24' : '#a35200'
        const spark = dark ? '#fef08a' : '#7a3d00'
        // Subtle traveling PCB data packets across the Start Page.
        if (page) {
          ctx.lineWidth = 1.15
          for (const pkt of packets) {
            pkt.progress += dt * pkt.speed
            if (pkt.progress > 1.25) {
              pkt.progress = -0.15
              pkt.lane = 0.12 + Math.random() * 0.76
            }
            if (pkt.horizontal) {
              const y = pkt.lane * height
              const headX = pkt.progress * width
              const tailX = headX - pkt.len
              const grad = ctx.createLinearGradient(tailX, y, headX, y)
              grad.addColorStop(0, 'rgba(251, 191, 36, 0)')
              grad.addColorStop(1, dark ? 'rgba(251, 191, 36, 0.34)' : 'rgba(163, 82, 0, 0.22)')
              ctx.globalAlpha = 1
              ctx.strokeStyle = grad
              ctx.beginPath()
              ctx.moveTo(tailX, y)
              ctx.lineTo(headX, y)
              ctx.stroke()
              ctx.globalAlpha = dark ? 0.55 : 0.38
              ctx.fillStyle = spark
              ctx.fillRect(headX - 1.5, y - 1.5, 3, 3)
            } else {
              const x = pkt.lane * width
              const headY = (1 - pkt.progress) * height
              const tailY = headY + pkt.len
              const grad = ctx.createLinearGradient(x, tailY, x, headY)
              grad.addColorStop(0, 'rgba(251, 191, 36, 0)')
              grad.addColorStop(1, dark ? 'rgba(251, 191, 36, 0.3)' : 'rgba(163, 82, 0, 0.2)')
              ctx.globalAlpha = 1
              ctx.strokeStyle = grad
              ctx.beginPath()
              ctx.moveTo(x, tailY)
              ctx.lineTo(x, headY)
              ctx.stroke()
              ctx.globalAlpha = dark ? 0.5 : 0.35
              ctx.fillStyle = spark
              ctx.fillRect(x - 1.5, headY - 1.5, 3, 3)
            }
          }
        }

        // Floating geometric amber diamond/pixel sparks.
        for (let i = 0; i < particles.length; i++) {
          const f = particles[i]
          const path = height + f.size * 2
          f.progress += (dt * f.speed) / path
          if (f.progress >= 1) {
            f.progress -= 1
            f.x = Math.random()
          }
          f.phase += dt * 0.75
          const x = f.x * width + Math.sin(f.phase * 0.85) * f.sway * 0.45
          const y = (1 - f.progress) * path - f.size
          const pulse = 0.5 + 0.5 * Math.sin(f.phase * 2.1)
          const a = f.alpha * (0.4 + pulse * 0.85)
          const side = Math.max(2.2, f.size * 0.22)
          if (glow) {
            ctx.globalAlpha = a * 0.45
            const halo = side * 3.2
            ctx.drawImage(dark ? glow.dark : glow.light, x - halo, y - halo, halo * 2, halo * 2)
          }
          ctx.save()
          ctx.translate(x, y)
          ctx.rotate(i % 2 === 0 ? Math.PI / 4 + f.phase * f.spin * 0.3 : f.phase * f.spin * 0.25)
          ctx.globalAlpha = Math.min(0.88, a)
          ctx.fillStyle = i % 3 === 0 ? spark : amber
          ctx.fillRect(-side / 2, -side / 2, side, side)
          ctx.restore()
        }
        return
      }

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
      timer = window.setInterval(draw, isFounder || isLotus || isGalaxy || isKrongDev ? 1000 / 24 : 1000 / 15)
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
