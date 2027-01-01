import { useId } from 'react'
import logo from '@/assets/krongdevs-logo.png'
import angkorWallpaper from '@/assets/wallpapers/angkor.jpg'
import './wild-scene.css'

export function KrongDevs() {
  const id = useId()
  const paint = (name: string) => `url(#${id}-${name})`
  const slate = 'light-dark(#f8fafc,#050912)'
  const amber = 'light-dark(#a35200,#fbbf24)'
  const goldGlow = 'light-dark(#d97706,#fde68a)'
  return (
    <>
      <defs>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset=".12" stopColor={slate} />
          <stop offset=".38" stopColor={slate} stopOpacity=".95" />
          <stop offset=".62" stopColor={slate} stopOpacity=".18" />
          <stop offset="1" stopColor={slate} stopOpacity=".24" />
        </linearGradient>
        <linearGradient id={`${id}-sweep`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={amber} stopOpacity="0" />
          <stop offset=".5" stopColor={goldGlow} stopOpacity=".18" />
          <stop offset="1" stopColor={amber} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-halo`} cx="53" cy="64" r="46" gradientUnits="userSpaceOnUse">
          <stop stopColor={amber} stopOpacity=".36" />
          <stop offset="1" stopColor={amber} stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-grid`} width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M0 18V0H18" fill="none" stroke={amber} strokeOpacity=".16" />
        </pattern>
        <clipPath id={`${id}-mark`}><rect x="28" y="39" width="50" height="50" rx="12" /></clipPath>
        <clipPath id={`${id}-clip`}><rect width="560" height="128" /></clipPath>
      </defs>

      <g clipPath={paint('clip')}>
        {/* Right-side Nano Banana Angkor Wat backdrop with subtle breathing drift */}
        <image
          className="kd-pan"
          href={angkorWallpaper}
          x="130"
          y="-46"
          width="450"
          height="253"
          preserveAspectRatio="xMidYMid slice"
        />

        {/* Slate fade + blueprint grid */}
        <rect width="560" height="128" fill={paint('fade')} />
        <rect width="280" height="128" fill={paint('grid')} />

        {/* Subtle animated scan bar over blueprint grid */}
        <rect className="kd-scan" x="0" y="0" width="2" height="128" fill={amber} opacity=".28" />

        {/* Warm breathing halo behind logo mark */}
        <circle className="kd-halo" cx="53" cy="64" r="46" fill={paint('halo')} />

        {/* Preserved KrongDevs logo & Team Edition lockup (image 2) */}
        <image href={logo} x="28" y="39" width="50" height="50" clipPath={paint('mark')} />
        <rect x="28" y="39" width="50" height="50" rx="12" fill="none" stroke={amber} strokeOpacity=".58" strokeWidth="1.2" />
        <g fontFamily="system-ui" fontWeight="700">
          <text x="90" y="67" fontSize="32" letterSpacing="-1.2" fill="light-dark(#0f172a,#f8fafc)">
            krong<tspan fill={amber}>devs</tspan>
          </text>
          <text x="92" y="85" fontSize="9" letterSpacing="3" fill={amber}>TEAM EDITION</text>
        </g>

        {/* Preserved circuit traces with traveling amber data pulses */}
        <g stroke={amber} fill="none" opacity=".82">
          <path d="M28 24H155L165 14H213" strokeOpacity=".45" strokeWidth="1" />
          <path d="M28 104H101L111 114H182" strokeOpacity=".45" strokeWidth="1" />
          <path className="kd-pulse" d="M28 24H155L165 14H213" stroke={goldGlow} strokeWidth="1.6" strokeLinecap="round" strokeDasharray="24 190" />
          <path className="kd-pulse-slow" d="M28 104H101L111 114H182" stroke={goldGlow} strokeWidth="1.6" strokeLinecap="round" strokeDasharray="20 170" />
          <circle className="kd-node" cx="216" cy="14" r="3" strokeWidth="1.2" />
          <circle className="kd-node" style={{ animationDelay: '-1.8s' }} cx="185" cy="114" r="3" strokeWidth="1.2" />
        </g>

        {/* Subtle sweeping diagonal amber sheen */}
        <g transform="skewX(-22)">
          <rect
            className="kd-sweep"
            x="0"
            y="-20"
            width="110"
            height="168"
            fill={paint('sweep')}
          />
        </g>

        {/* Crisp inset frame corners */}
        <g fill="none" stroke={amber} strokeOpacity=".46" strokeWidth="1.1">
          <path d="M9 22V14a5 5 0 0 1 5-5h8" />
          <path d="M538 9h8a5 5 0 0 1 5 5v8" />
          <path d="M9 106v8a5 5 0 0 0 5 5h8" />
          <path d="M538 119h8a5 5 0 0 0 5-5v-8" />
        </g>
      </g>
    </>
  )
}

export function FounderEdition() {
  const id = useId()
  const bg = `url(#${id}-bg)`
  const goldGrad = `url(#${id}-gold)`
  const glow = `url(#${id}-glow)`
  const sheen = `url(#${id}-sheen)`
  const gold = 'light-dark(#7d4f16,#e8b86d)'
  const ink = 'light-dark(#201812,#f7efe2)'
  const muted = 'light-dark(#6c5947,#b7a58c)'
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="light-dark(#faf6f0,#090807)" />
          <stop offset=".55" stopColor="light-dark(#f1e7d8,#13110e)" />
          <stop offset="1" stopColor="light-dark(#e5d4ba,#1f1812)" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="light-dark(#a87024,#fdeec7)" />
          <stop offset=".48" stopColor="light-dark(#7d4f16,#e8b86d)" />
          <stop offset="1" stopColor="light-dark(#58360b,#ad7b33)" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx=".78" cy=".5" r=".42">
          <stop stopColor="light-dark(#c99642,#e8b86d)" stopOpacity=".28" />
          <stop offset=".5" stopColor="light-dark(#c99642,#b88332)" stopOpacity=".08" />
          <stop offset="1" stopColor="light-dark(#c99642,#e8b86d)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-sheen`} cx=".13" cy=".5" r=".26">
          <stop stopColor="light-dark(#c99642,#e8b86d)" stopOpacity=".22" />
          <stop offset="1" stopColor="light-dark(#c99642,#e8b86d)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sweep`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="light-dark(#c99642,#fcebc2)" stopOpacity="0" />
          <stop offset=".5" stopColor="light-dark(#fff8eb,#fff4d9)" stopOpacity=".2" />
          <stop offset="1" stopColor="light-dark(#c99642,#fcebc2)" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect width="560" height="128" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${id}-clip)`}>
        {/* Deep obsidian / museum ivory gradient base + dual warm gold glows */}
        <rect width="560" height="128" fill={bg} />
        <rect width="560" height="128" fill={glow} />
        <rect className="founder-halo" width="560" height="128" fill={sheen} />

        {/* Right-side architectural celestial crest */}
        <g transform="translate(442 64)" fill="none" stroke={gold}>
          <g className="founder-rays">
            {Array.from({ length: 12 }, (_, i) => (
              <line
                key={i}
                x1="28"
                y1="0"
                x2={i % 2 ? 78 : 108}
                y2="0"
                strokeOpacity={i % 2 ? '.1' : '.2'}
                strokeWidth={i % 2 ? '.75' : '1.1'}
                transform={`rotate(${i * 30})`}
              />
            ))}
          </g>
          <circle className="founder-spin" r="32" strokeOpacity=".38" strokeWidth="1" strokeDasharray="10 4" />
          <circle className="founder-spin-rev" r="48" strokeOpacity=".22" strokeDasharray="3 5" />
          <circle className="founder-spin" r="68" strokeOpacity=".26" strokeWidth=".9" strokeDasharray="18 6 2 6" />
          <circle className="founder-spin-rev" r="94" strokeOpacity=".16" strokeDasharray="2 7" />
          <g className="founder-orbit">
            <ellipse rx="72" ry="18" strokeOpacity=".34" strokeWidth="1" />
            <circle className="scene-glint" cx="72" cy="0" r="2.6" fill={gold} stroke="none" />
            <circle className="scene-glint" style={{ animationDelay: '-2.2s' }} cx="-72" cy="0" r="2" fill={gold} stroke="none" />
          </g>
          {/* Minimal faceted diamond center */}
          <g className="founder-diamond">
            <path d="M0-14L12 0L0 14L-12 0Z" fill={goldGrad} fillOpacity=".2" strokeOpacity=".6" strokeWidth="1" />
            <path d="M0-6L5 0L0 6L-5 0Z" fill={goldGrad} stroke="none" />
          </g>
        </g>

        {/* Subtle drifting gold motes */}
        <g fill={gold}>
          {[
            [338, 28, 1.5, '-0.4s', '5.2s'],
            [368, 96, 1.2, '-1.6s', '6.1s'],
            [402, 22, 1.0, '-2.5s', '4.7s'],
            [496, 32, 1.4, '-1.1s', '5.8s'],
            [522, 92, 1.3, '-3.2s', '6.4s'],
            [316, 68, 0.9, '-0.8s', '4.9s'],
            [468, 108, 1.1, '-2.1s', '5.6s'],
            [534, 48, 1.0, '-1.8s', '5.0s']
          ].map(([cx, cy, r, delay, duration]) => (
            <circle
              key={`${cx}-${cy}`}
              className="founder-mote"
              cx={cx}
              cy={cy}
              r={r}
              style={{ animationDelay: String(delay), animationDuration: String(duration) }}
            />
          ))}
        </g>

        {/* Sweeping liquid-gold light sheen */}
        <g transform="skewX(-22)">
          <rect
            className="founder-sweep"
            x="0"
            y="-20"
            width="110"
            height="168"
            fill={`url(#${id}-sweep)`}
          />
        </g>

        {/* Hairline frame & Art-Deco corner ticks */}
        <rect x="9" y="9" width="542" height="110" rx="10" fill="none" stroke={gold} strokeOpacity=".16" />
        <g fill="none" stroke={gold} strokeOpacity=".58" strokeWidth="1.2">
          <path d="M9 22V14a5 5 0 0 1 5-5h8" />
          <path d="M538 9h8a5 5 0 0 1 5 5v8" />
          <path d="M9 106v8a5 5 0 0 0 5 5h8" />
          <path d="M538 119h8a5 5 0 0 0 5-5v-8" />
        </g>

        {/* Left-side chamfered gold seal medallion */}
        <g transform="translate(66 64)">
          <path
            d="M-21-28H21L28-21V21L21 28H-21L-28 21V-21Z"
            fill="light-dark(#faf4ea,#100e0b)"
            stroke={goldGrad}
            strokeWidth="1.6"
          />
          <path
            d="M-17-23H17L23-17V17L17 23H-17L-23 17V-17Z"
            fill="none"
            stroke={gold}
            strokeOpacity=".3"
            strokeWidth=".8"
          />
          {/* Sculpted crown glyph */}
          <path
            d="M-13-5L-6 1L0-10L6 1L13-5L10 8H-10Z"
            fill={goldGrad}
          />
          <rect x="-10" y="10" width="20" height="2.6" rx="1.3" fill={goldGrad} />
          <circle cx="0" cy="-12.5" r="1.7" fill={goldGrad} />
          <circle cx="-13.5" cy="-7" r="1.3" fill={goldGrad} />
          <circle cx="13.5" cy="-7" r="1.3" fill={goldGrad} />
        </g>

        {/* Editorial typographic lockup */}
        <g transform="translate(114 0)">
          <text x="0" y="45" fontFamily="system-ui, sans-serif" fontSize="8.5" fontWeight="600" letterSpacing="2.8" fill={gold} opacity=".9">
            KUNLONG OG
          </text>
          <text x="0" y="75" fontFamily="Georgia, 'Times New Roman', serif" fontSize="27" fontWeight="600" letterSpacing="-0.3" fill={ink}>
            Founder’s Edition
          </text>
          <g transform="translate(0 86)">
            <line x1="0" y1="0" x2="112" y2="0" stroke={gold} strokeOpacity=".42" />
            <path d="M118-2.5L120.5 0L118 2.5L115.5 0Z" fill={gold} opacity=".85" />
            <line x1="124" y1="0" x2="196" y2="0" stroke={gold} strokeOpacity=".22" />
          </g>
          <text x="0" y="101" fontFamily="system-ui, sans-serif" fontSize="7.5" fontWeight="500" letterSpacing="2.5" fill={muted}>
            LIMITED COLLECTOR THEME
          </text>
        </g>
      </g>
    </>
  )
}

export function WildScene({ theme: _theme }: { theme: 'midnight-galaxy' }) {
  const id = useId()
  const paint = (name: string) => `url(#${id}-${name})`
  const accent = 'light-dark(#5842b8,#c4b5ff)'
  const cyan = 'light-dark(#2e7ca8,#7de3ff)'
  const ink = 'light-dark(#1d1942,#f1eeff)'
  const muted = 'light-dark(#5a5387,#a69fd1)'
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="light-dark(#f7f6ff,#060714)" />
          <stop offset=".52" stopColor="light-dark(#eae7fd,#0f1230)" />
          <stop offset="1" stopColor="light-dark(#dfd8f8,#1d143d)" />
        </linearGradient>
        <linearGradient id={`${id}-planet`} x1=".15" y1=".1" x2=".9" y2=".9">
          <stop stopColor="light-dark(#b29cff,#fff1fb)" />
          <stop offset=".35" stopColor="light-dark(#8063de,#c79eff)" />
          <stop offset=".75" stopColor="light-dark(#4e369f,#6f49d1)" />
          <stop offset="1" stopColor="light-dark(#2c1d63,#2b1c63)" />
        </linearGradient>
        <linearGradient id={`${id}-ring`} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="light-dark(#6752cc,#7de3ff)" stopOpacity=".25" />
          <stop offset=".5" stopColor="light-dark(#9a7bf0,#f8d8ff)" stopOpacity=".95" />
          <stop offset="1" stopColor="light-dark(#4f3ca8,#c4b5ff)" stopOpacity=".25" />
        </linearGradient>
        <radialGradient id={`${id}-nebula`} cx=".79" cy=".5" r=".42">
          <stop stopColor="light-dark(#a491f7,#b07dff)" stopOpacity=".3" />
          <stop offset=".55" stopColor="light-dark(#76b4e8,#58bfff)" stopOpacity=".1" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-sheen`} cx=".12" cy=".5" r=".26">
          <stop stopColor="light-dark(#9a84f2,#c4b5ff)" stopOpacity=".22" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sweep`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c4b5ff" stopOpacity="0" />
          <stop offset=".5" stopColor="light-dark(#ffffff,#e8e2ff)" stopOpacity=".18" />
          <stop offset="1" stopColor="#7de3ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-meteor`} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#7de3ff" stopOpacity="0" />
          <stop offset=".75" stopColor="#d9ceff" stopOpacity=".65" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
        <clipPath id={`${id}-planet-clip`}>
          <circle r="22" />
        </clipPath>
        <clipPath id={`${id}-clip`}>
          <rect width="560" height="128" />
        </clipPath>
      </defs>

      <g clipPath={paint('clip')}>
        {/* Deep cosmic gradient base & nebula blooms */}
        <rect width="560" height="128" fill={paint('bg')} />
        <rect className="galaxy-aurora" width="560" height="128" fill={paint('nebula')} />
        <rect className="galaxy-halo" width="560" height="128" fill={paint('sheen')} />

        {/* Subtle aurora ribbon drifting across the upper right */}
        <path
          className="scene-drift"
          fill={cyan}
          opacity="light-dark(.1,.12)"
          d="M250 18Q340 62 435 22T590 12Q520 -4 430 34T250 18Z"
        />

        {/* Twinkling deep-space starfield */}
        <g fill="light-dark(#5842b8,#f3eeff)">
          {[
            [305, 22, 1.1, '-0.3s', '4.1s'],
            [334, 96, 1.4, '-1.5s', '5.3s'],
            [358, 42, 0.9, '-2.2s', '3.8s'],
            [390, 18, 1.2, '-0.9s', '4.8s'],
            [492, 24, 1.5, '-2.7s', '5.6s'],
            [518, 72, 1.0, '-1.1s', '4.4s'],
            [536, 36, 0.9, '-0.6s', '3.9s'],
            [506, 106, 1.2, '-2.0s', '5.1s'],
            [374, 108, 1.0, '-3.1s', '4.6s'],
            [282, 74, 0.85, '-1.4s', '4.2s'],
            [412, 112, 0.9, '-0.2s', '4.9s'],
            [542, 92, 1.1, '-2.4s', '5.4s']
          ].map(([cx, cy, r, delay, duration]) => (
            <circle
              key={`${cx}-${cy}`}
              className="galaxy-mote"
              cx={cx}
              cy={cy}
              r={r}
              style={{ animationDelay: String(delay), animationDuration: String(duration) }}
            />
          ))}
        </g>

        {/* Diagonal shooting stars */}
        <g className="galaxy-meteor">
          <line x1="340" y1="22" x2="394" y2="42" stroke={paint('meteor')} strokeWidth="1.2" strokeLinecap="round" />
        </g>
        <g className="galaxy-meteor" style={{ animationDelay: '-3.8s' }}>
          <line x1="468" y1="16" x2="514" y2="34" stroke={paint('meteor')} strokeWidth="1" strokeLinecap="round" />
        </g>

        {/* Right-side orbital celestial system */}
        <g transform="translate(442 64)">
          <circle className="galaxy-spin" r="56" fill="none" stroke={accent} strokeOpacity=".16" strokeDasharray="3 6" />
          <circle className="galaxy-spin-rev" r="46" fill="none" stroke={cyan} strokeOpacity=".18" strokeDasharray="12 6 2 6" />
          <g className="galaxy-bob">
            <g transform="rotate(-18)">
              <g className="galaxy-ring-tilt">
                {/* Back half of ring */}
                <ellipse rx="52" ry="12" fill="none" stroke={paint('ring')} strokeWidth="2.4" />
                <ellipse rx="59" ry="15" fill="none" stroke={accent} strokeOpacity=".34" strokeWidth=".9" />
              </g>
              {/* Subtle pulsing planet aura */}
              <circle className="galaxy-planet-glow" r="28" fill={accent} opacity=".18" />
              {/* Ringed nebula planet with drifting cloud bands */}
              <circle r="22" fill={paint('planet')} />
              <g clipPath={paint('planet-clip')}>
                <g className="galaxy-bands" stroke="#ffe7fb" strokeOpacity=".3" strokeWidth="2.2" fill="none">
                  <path d="M-46-7Q-30 0-14-9Q4 0 22-9Q38 0 54-9" />
                  <path d="M-46 1Q-28 7-10-2Q8 7 26-2Q44 7 62-2" />
                  <path d="M-46 12Q-28 16-10 10Q8 16 26 10Q44 16 62 10" />
                </g>
              </g>
              <g className="galaxy-ring-tilt">
                {/* Front arc of ring */}
                <path d="M-52 0a52 12 0 0 0 104 0" fill="none" stroke={paint('ring')} strokeWidth="2.4" />
                <path d="M-59 0a59 15 0 0 0 118 0" fill="none" stroke={accent} strokeOpacity=".42" strokeWidth=".9" />
                {/* Orbiting golden moon gliding along ring path */}
                <circle className="galaxy-moon-orbit" r="3.6" fill="light-dark(#5842b8,#ffe9b8)" />
              </g>
            </g>
            <g className="galaxy-satellite">
              <circle cx="-54" cy="-22" r="5.5" fill={paint('planet')} opacity=".92" />
            </g>
          </g>
        </g>

        {/* Sweeping aurora light sheen */}
        <g transform="skewX(-22)">
          <rect
            className="galaxy-sweep"
            x="0"
            y="-20"
            width="110"
            height="168"
            fill={paint('sweep')}
          />
        </g>

        {/* Inset hairline border & sleek cosmic corner ticks */}
        <rect x="9" y="9" width="542" height="110" rx="10" fill="none" stroke={accent} strokeOpacity=".18" />
        <g fill="none" stroke={accent} strokeOpacity=".55" strokeWidth="1.2">
          <path d="M9 22V14a5 5 0 0 1 5-5h8" />
          <path d="M538 9h8a5 5 0 0 1 5 5v8" />
          <path d="M9 106v8a5 5 0 0 0 5 5h8" />
          <path d="M538 119h8a5 5 0 0 0 5-5v-8" />
        </g>

        {/* Left-side orbital seal medallion */}
        <g transform="translate(66 64)">
          <circle r="28" fill="light-dark(#f2f0fe,#0c0f28)" stroke={paint('ring')} strokeWidth="1.6" />
          <circle r="22" fill="none" stroke={accent} strokeOpacity=".32" strokeDasharray="3 4" />
          <g transform="rotate(-22)">
            <ellipse rx="16" ry="5" fill="none" stroke={cyan} strokeWidth="1.2" opacity=".9" />
            <circle r="7.5" fill={paint('planet')} />
            <path d="M-16 0a16 5 0 0 0 32 0" fill="none" stroke="light-dark(#5842b8,#f5e1ff)" strokeWidth="1.2" />
          </g>
        </g>

        {/* Editorial typographic lockup */}
        <g transform="translate(114 0)">
          <text x="0" y="45" fontFamily="system-ui, sans-serif" fontSize="8.5" fontWeight="600" letterSpacing="2.8" fill={accent} opacity=".92">
            DEEP SPACE
          </text>
          <text x="0" y="75" fontFamily="Georgia, 'Times New Roman', serif" fontSize="27" fontWeight="600" letterSpacing="-0.3" fill={ink}>
            Midnight Galaxy
          </text>
          <g transform="translate(0 86)">
            <line x1="0" y1="0" x2="112" y2="0" stroke={accent} strokeOpacity=".42" />
            <path d="M118-2.5L120.5 0L118 2.5L115.5 0Z" fill={cyan} opacity=".9" />
            <line x1="124" y1="0" x2="196" y2="0" stroke={accent} strokeOpacity=".22" />
          </g>
          <text x="0" y="101" fontFamily="system-ui, sans-serif" fontSize="7.5" fontWeight="500" letterSpacing="2.5" fill={muted}>
            COSMIC EDITION
          </text>
        </g>
      </g>
    </>
  )
}
