import { FounderEdition, KrongDevs, WildScene } from './WildScene'
import { Landscape } from './Landscape'
import { GoldenLotus } from './GoldenLotus'
import { ChineseNewYear, KhmerNewYear } from './NewYearScenes'
import { memo, useEffect, useRef } from 'react'
import { useBrowserStore } from '@/store/useBrowserStore'
import { useThemeStore } from '@/store/useThemeStore'
import './theme-scene.css'
import { Autumn, Spring, Summer, WinterCabin } from './Seasons'

import { useFallingPoints } from './useFallingPoints'

function ChristmasTree() {
  return (
    <g transform="translate(276 10) scale(.87)">
      <path
        fill="#125343"
        stroke="#56b892"
        d="M0 12L-14 36H-9L-21 56H-15L-30 80H30L15 56H21L9 36H14Z"
      />
      <path
        d="M-14 36Q-5 36 6 29M-21 56Q-3 56 11 44M-28 78Q-4 76 17 62"
        stroke="#fff6d9"
        strokeWidth="2.5"
        fill="none"
      />
      <path
        className="scene-glint"
        fill="light-dark(#d98900, #ffce5a)"
        d="M0 3L2 9H9L4 13L6 19L0 15L-6 19L-4 13L-9 9H-2Z"
      />
      {[
        [0, 24],
        [-6, 40],
        [8, 35],
        [2, 50],
        [-12, 59],
        [13, 56],
        [-17, 69],
        [4, 72],
        [20, 75]
      ].map(([x, y], i) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="2.5"
          fill={i % 2 ? 'light-dark(#c62a45, #ff6b70)' : 'light-dark(#f8ae1e, #ffde7a)'}
          className="scene-glint"
          style={{ animationDelay: `-${i * 0.72}s` }}
        />
      ))}
    </g>
  )
}

function Weather({ snow }: { snow: boolean }) {
  const points = useFallingPoints(76)
  return (
    <g
      className="scene-motion-only"
      stroke={snow ? 'light-dark(#347c91, #fff)' : 'currentColor'}
      strokeLinecap="round"
    >
      {[0, 1].map((layer) => (
        <path
          key={layer}
          className={snow ? 'scene-flurry' : 'scene-rain'}
          opacity={layer ? 0.36 : 0.65}
          strokeWidth={snow ? 2.6 - layer : 1}
          style={{ animationDuration: snow ? `${5 + layer * 3}s` : `${1.3 + layer * 0.7}s` }}
          d={points
            .slice(layer * 38, (layer + 1) * 38)
            .map(({ x: left, y: top }) => {
              const drop = snow ? 'v.5' : 'l-2 7'
              return `M${left} ${top}${drop}M${left + (snow ? 0 : 24)} ${top - 88}${drop}`
            })
            .join(' ')}
        />
      ))}
    </g>
  )
}

function Blossoms({ orchid }: { orchid: boolean }) {
  const petals = useFallingPoints(12)
  return (
    <>
      <path
        d="M0 76Q80 76 142 38T270 19M112 53Q151 55 191 71M560 12Q463 16 381 62M476 26Q406 16 356 21"
        stroke="currentColor"
        strokeWidth="3"
        opacity=".6"
        fill="none"
      />
      {[
        [58, 66],
        [131, 43],
        [179, 65],
        [211, 19],
        [358, 21],
        [418, 46],
        [462, 29],
        [512, 16]
      ].map(([x, y], i) => (
        <g
          key={x}
          transform={`translate(${x} ${y}) rotate(${i * 19}) scale(${0.6 + (i % 3) * 0.23})`}
        >
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse
              key={angle}
              cy="-8"
              rx="6"
              ry={orchid ? 12 : 8}
              fill="currentColor"
              opacity=".85"
              transform={`rotate(${angle})`}
            />
          ))}
          <circle r="4" fill="light-dark(#db7807, #ffcc74)" />
        </g>
      ))}
      {petals.map(({ x, animationDelay, animationDuration }, i) => (
        <ellipse
          key={i}
          className="scene-petal"
          style={{ animationDelay, animationDuration }}
          cx={x}
          cy="0"
          rx="2.5"
          ry="5"
          fill="currentColor"
        />
      ))}
      <Butterfly />
    </>
  )
}

function Butterfly() {
  return (
    <g className="scene-motion-only scene-butterfly">
      <path
        className="scene-wings"
        fill="light-dark(#b76106, #ffd484)"
        d="M0 0Q-16-15-11-3L-7 1Q-12 10 0 3Q12 10 7 1L11-3Q16-15 0 0"
      />
      <path stroke="currentColor" strokeWidth="2" d="M0-3V5" />
    </g>
  )
}

function Artwork({ theme }: { theme: string }) {
  switch (theme) {
    case 'chinese-new-year':
      return <ChineseNewYear />
    case 'khmer-new-year':
      return <KhmerNewYear />
    case 'krongdev':
      return <KrongDevs />
    case 'founder':
      return <FounderEdition />
    case 'midnight-galaxy':
      return <WildScene theme={theme} />
    case 'golden-lotus':
      return <GoldenLotus />
    case 'spring':
      return (
        <>
          <Spring />
          <Butterfly />
        </>
      )
    case 'summer':
      return <Summer />
    case 'autumn':
      return <Autumn />
    case 'winter':
      return (
        <>
          <WinterCabin />
          <Weather snow />
        </>
      )
    case 'sakura':
    case 'orchid':
      return <Blossoms orchid={theme === 'orchid'} />
    case 'christmas':
      return (
        <>
          <ChristmasTree />
          <Weather snow />
        </>
      )
    case 'nord':
      return <Weather snow />
    case 'tokyo-night':
    case 'cyberpunk':
      return <Weather snow={false} />
    case 'new-year':
      return (
        <>
          {[104, 280, 456].map((x, i) => (
            <g key={x} transform={`translate(${x} 44)`}>
              <path
                className="scene-motion-only scene-rocket"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                d="M0 0v9"
                style={{ animationDelay: `-${i * 1.4}s` }}
              />
              <circle
                r="19"
                stroke={
                  ['light-dark(#c82d62, #ff7799)', 'currentColor', 'light-dark(#1365bd, #60c6ff)'][
                    i
                  ]
                }
                strokeWidth="30"
                strokeDasharray="1 5"
                className="scene-burst"
                style={{ animationDelay: `-${i * 1.4}s` }}
                fill="none"
              />
            </g>
          ))}
        </>
      )
    case 'catppuccin':
      return (
        <>
          <path fill="#452854" d="M245 88Q316 70 350 74T475 67L490 88Z" />
          <g transform="translate(218 25) scale(.42)">
            <path d="M272 65Q244 122 266 124H313Q327 103 295 66Z" fill="currentColor" />
            <path d="M303 118Q362 128 341 91" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
            <g>
              <path
                d="M245 46L246 10Q251 7 266 24Q280 19 294 24Q309 7 314 10L315 46Q316 74 280 74T245 46"
                fill="currentColor"
              />
              <path
                className="scene-blink"
                d="M260 46q5-7 10 0m20 0q5-7 10 0"
                stroke="hsl(var(--background))"
                strokeWidth="3"
                fill="none"
              />
              <path
                d="M273 53q3 6 7 0q4 6 7 0"
                stroke="hsl(var(--background))"
                strokeWidth="3"
                fill="none"
              />
            </g>
            <path
              className="scene-motion-only scene-heart"
              fill="light-dark(#bc3162, #ff94ba)"
              d="M329 32C310 20 325 13 329 21C334 13 348 20 329 32"
            />
          </g>
        </>
      )
    default:
      return null
  }
}

export const ThemeScene = memo(function ThemeScene() {
  const theme = useThemeStore((state) => state.accent.replace(/^ide-/, ''))
  const animate = useBrowserStore(
    (state) => !!state.settings && state.settings.startPageSceneAnimations !== false
  )
  const panoramic = ['founder', 'midnight-galaxy', 'krongdev', 'golden-lotus'].includes(theme)
  const hasLandscape = panoramic || [
    'spring', 'summer', 'autumn', 'winter', 'chinese-new-year', 'khmer-new-year'
  ].includes(theme)
  const scene = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const element = scene.current
    if (!element || !animate) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let timer: number | undefined
    let elapsed = 0
    // SVG animation can repaint the whole landscape. Sample its CSS keyframes
    // together at 15 fps, keeping their easing and staggered start times.
    const sync = () => {
      window.clearInterval(timer)
      if (!visible || document.hidden || motion.matches) return
      const animations = element.getAnimations({ subtree: true })
      if (!animations.length) return
      const start = performance.now() - elapsed
      timer = window.setInterval(() => {
        elapsed = performance.now() - start
        for (const animation of animations) animation.currentTime = elapsed
      }, 1000 / 15)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(element)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearInterval(timer)
      observer.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [animate, theme])
  return (
    <svg
      ref={scene}
      aria-hidden="true"
      viewBox={theme === 'khmer-new-year' ? '0 0 560 158' : panoramic ? '0 0 560 128' : '0 0 560 88'}
      data-scene={theme}
      data-motion={animate ? 'on' : 'off'}
      className="theme-scene pointer-events-none block text-primary"
    >
      {!hasLandscape && <Landscape theme={theme} />}
      <Artwork theme={theme} />
    </svg>
  )
})
