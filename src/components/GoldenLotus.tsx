import { useId } from 'react'

function LotusBloom({ grad, x, y, scale, delay }: { grad: string; x: number; y: number; scale: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        className="khmer-ripple"
        style={{ animationDelay: delay }}
        cy="6"
        rx="40"
        ry="7"
        fill="none"
        stroke="light-dark(#a67418,#f5cb6e)"
        strokeWidth=".9"
      />
      <g className="khmer-sway" style={{ animationDelay: delay }}>
        {/* Water reflection */}
        <g transform="translate(0 12) scale(1 -0.35)" opacity=".22" fill={grad}>
          <path d="M0-24C9-12 9 0 0 6C-9 0-9-12 0-24Z" />
          <path d="M-4 6C-20-2-26-14-21-20C-11-12-4-2-4 6Z" />
          <path d="M4 6C20-2 26-14 21-20C11-12 4-2 4 6Z" />
        </g>
        {/* Jade lily pad */}
        <path
          d="M-38 6Q-28-3 18-2Q44 2 22 10L6 6L12 12Q-30 14-38 6Z"
          fill="light-dark(#2c856f,#11473d)"
          stroke="light-dark(#64b89d,#3f8f7b)"
          strokeWidth=".8"
        />
        {/* Sculpted golden-ivory lotus petals */}
        <g fill={grad} stroke="light-dark(#fdf1c4,#fff4cc)" strokeWidth=".55">
          <path d="M-5 5C-24 5-32-2-32-9C-20-9-11-3-5 5Z" opacity=".78" />
          <path d="M5 5C24 5 32-2 32-9C20-9 11-3 5 5Z" opacity=".78" />
          <path d="M-3 5C-18-1-23-13-19-21C-10-14-3-4-3 5Z" opacity=".9" />
          <path d="M3 5C18-1 23-13 19-21C10-14 3-4 3 5Z" opacity=".9" />
          <path d="M-1 5C-11-4-11-17-6-26C-1-17 0-5-1 5Z" opacity=".95" />
          <path d="M1 5C11-4 11-17 6-26C1-17 0-5 1 5Z" opacity=".95" />
          <path d="M0-29C8-16 8-4 0 5C-8-4-8-16 0-29Z" />
        </g>
      </g>
    </g>
  )
}

export function GoldenLotus() {
  const id = useId()
  const paint = (name: string) => `url(#${id}-${name})`
  const gold = 'light-dark(#845506,#f5cb6e)'
  const ink = 'light-dark(#0f332c,#fff7e6)'
  const muted = 'light-dark(#3b6359,#9ec0b5)'
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="light-dark(#f7fbf8,#051614)" />
          <stop offset=".55" stopColor="light-dark(#e3f2ea,#092823)" />
          <stop offset="1" stopColor="light-dark(#cee6da,#12392f)" />
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="light-dark(#88c9b8,#134c42)" stopOpacity=".52" />
          <stop offset="1" stopColor="light-dark(#2a7d6f,#031210)" stopOpacity=".86" />
        </linearGradient>
        <linearGradient id={`${id}-petal`} x1=".2" y1="0" x2=".8" y2="1">
          <stop stopColor="light-dark(#fff8d6,#fffbe3)" />
          <stop offset=".48" stopColor="light-dark(#e8b23d,#f5cb6e)" />
          <stop offset="1" stopColor="light-dark(#9a5c0c,#be7e1e)" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="light-dark(#b5760e,#fff1bf)" />
          <stop offset=".55" stopColor="light-dark(#845506,#f5cb6e)" />
          <stop offset="1" stopColor="light-dark(#593702,#bd8224)" />
        </linearGradient>
        <radialGradient id={`${id}-sun`} cx="468" cy="44" r="130" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff4be" stopOpacity=".36" />
          <stop offset=".35" stopColor="#f5cb6e" stopOpacity=".16" />
          <stop offset=".7" stopColor="#b88424" stopOpacity=".04" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-ray`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff3bd" stopOpacity=".14" />
          <stop offset=".65" stopColor="#f5cb6e" stopOpacity=".04" />
          <stop offset="1" stopColor="#f5cb6e" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-halo`} cx="60" cy="64" r="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="light-dark(#d8a238,#f5cb6e)" stopOpacity=".32" />
          <stop offset="1" stopColor="light-dark(#d8a238,#f5cb6e)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sweep`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff4c4" stopOpacity="0" />
          <stop offset=".5" stopColor="light-dark(#ffffff,#fff6d4)" stopOpacity=".16" />
          <stop offset="1" stopColor="#fff4c4" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect width="560" height="128" />
        </clipPath>
      </defs>

      <g clipPath={paint('clip')}>
        {/* Lush emerald-jade atmosphere & warm sunlit glow */}
        <rect width="560" height="128" fill={paint('bg')} />
        <rect className="khmer-aura" width="560" height="128" fill={paint('sun')} />

        {/* Soft feathered sunlit glow & animated rising golden moon/sun */}
        <circle className="khmer-sun-halo" cx="468" cy="44" r="24" fill="#fff6cf" opacity=".22" />
        <circle className="khmer-sun-halo" style={{ animationDelay: '-2.2s' }} cx="468" cy="44" r="34" fill="#f5cb6e" opacity=".09" />
        <circle cx="468" cy="44" r="12" fill="light-dark(#fff3be,#fff8dc)" opacity=".88" />
        <g className="khmer-ray-drift" fill={paint('ray')}>
          <path d="M446 0H488L392 128H326Z" />
          <path d="M484 0H526L468 128H418Z" opacity=".7" />
        </g>

        {/* Distant layered misty jade hills */}
        <path
          d="M200 84Q272 52 346 70T488 54L560 66V84H200Z"
          fill="light-dark(#6db39f,#0f3d35)"
          opacity=".36"
        />

        {/* Calm reflective lotus pond surface + shimmering sun reflection */}
        <rect x="0" y="80" width="560" height="48" fill={paint('water')} />
        <line x1="250" y1="80" x2="560" y2="80" stroke={gold} strokeOpacity=".16" />
        <g stroke="light-dark(#fff2b8,#ffe9a3)" strokeLinecap="round">
          <line className="khmer-shimmer" x1="452" y1="86" x2="484" y2="86" strokeWidth="1.2" />
          <line className="khmer-shimmer" style={{ animationDelay: '-1.1s' }} x1="444" y1="92" x2="492" y2="92" strokeWidth="1" />
          <line className="khmer-shimmer" style={{ animationDelay: '-2.3s' }} x1="456" y1="99" x2="480" y2="99" strokeWidth=".9" />
          <line className="khmer-shimmer" style={{ animationDelay: '-3.2s' }} x1="460" y1="107" x2="476" y2="107" strokeWidth=".8" />
        </g>

        {/* Modern graceful swaying lotus stems & botanical blooms */}
        <LotusBloom grad={paint('petal')} x={356} y={96} scale={0.72} delay="-1.2s" />
        <LotusBloom grad={paint('petal')} x={508} y={92} scale={0.82} delay="-2.8s" />
        <LotusBloom grad={paint('petal')} x={432} y={88} scale={1.16} delay="-0.4s" />

        {/* Framing translucent bamboo/reed blades on far right */}
        <g fill="light-dark(#1d6654,#062620)" opacity=".88">
          <path className="khmer-sway" d="M554 128Q544 82 526 52Q540 84 542 128Z" />
          <path className="khmer-sway" style={{ animationDelay: '-1.5s' }} d="M560 128Q558 70 546 34Q553 74 551 128Z" />
          <path className="khmer-sway" style={{ animationDelay: '-2.2s' }} d="M538 128Q524 94 508 74Q526 98 530 128Z" />
        </g>

        {/* Staggered floating golden pollen motes */}
        <g fill={gold}>
          {[
            [302, 28, 1.4, '-0.5s', '5.8s'],
            [340, 68, 1.1, '-1.9s', '6.4s'],
            [382, 22, 0.9, '-2.7s', '5.2s'],
            [422, 46, 1.3, '-1.1s', '6.0s'],
            [466, 30, 1.0, '-3.1s', '5.5s'],
            [498, 62, 1.2, '-0.8s', '6.6s'],
            [526, 20, 1.3, '-2.3s', '5.3s']
          ].map(([cx, cy, r, delay, duration]) => (
            <circle
              key={`${cx}-${cy}`}
              className="khmer-mote"
              cx={cx}
              cy={cy}
              r={r}
              style={{ animationDelay: String(delay), animationDuration: String(duration) }}
            />
          ))}
        </g>

        {/* Soft sunlit mist sweep gliding across the banner */}
        <g transform="skewX(-22)">
          <rect
            className="khmer-sweep"
            x="0"
            y="-20"
            width="120"
            height="168"
            fill={paint('sweep')}
          />
        </g>

        {/* Breathing warm aura behind the left lotus seal */}
        <circle className="khmer-halo" cx="60" cy="64" r="54" fill={paint('halo')} />

        {/* Modern frosted-jade rounded-square medallion with clean lotus emblem */}
        <g transform="translate(60 64)">
          <rect
            x="-24"
            y="-24"
            width="48"
            height="48"
            rx="14"
            fill="light-dark(rgba(247,251,248,0.9),rgba(6,24,21,0.78))"
            stroke={paint('gold')}
            strokeWidth="1.35"
          />
          <g className="khmer-emblem" fill={paint('gold')}>
            <path d="M0-13C4.8-5.5 4.8 2.5 0 7.5C-4.8 2.5-4.8-5.5 0-13Z" />
            <path d="M-2.2 7.5C-9.5 4-12.5-3.5-10.5-8.5C-5.8-5.5-2.2-0.5-2.2 7.5Z" opacity=".9" />
            <path d="M2.2 7.5C9.5 4 12.5-3.5 10.5-8.5C5.8-5.5 2.2-0.5 2.2 7.5Z" opacity=".9" />
            <path d="M-4 8.5C-12 8.5-15.5 4-15.5 0C-10.5 0-5.8 3-4 8.5Z" opacity=".74" />
            <path d="M4 8.5C12 8.5 15.5 4 15.5 0C10.5 0 5.8 3 4 8.5Z" opacity=".74" />
            <rect x="-10" y="10.8" width="20" height="1.9" rx=".95" />
          </g>
        </g>

        {/* Clean modern typographic lockup */}
        <g transform="translate(102 0)">
          <text
            x="0"
            y="45"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="2.4"
            fill={gold}
            opacity=".95"
          >
            LOTUS SANCTUARY
          </text>
          <text
            x="0"
            y="74"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="26"
            fontWeight="700"
            letterSpacing="-0.7"
            fill={ink}
          >
            Golden <tspan fill={gold}>Khmer</tspan>
          </text>
          <g transform="translate(0 86)">
            <line x1="0" y1="0" x2="26" y2="0" stroke={gold} strokeWidth="1.4" strokeLinecap="round" strokeOpacity=".85" />
            <line x1="32" y1="0" x2="128" y2="0" stroke={gold} strokeOpacity=".26" />
          </g>
          <text
            x="0"
            y="101"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="7.5"
            fontWeight="500"
            letterSpacing="2.2"
            fill={muted}
          >
            NATURE · JADE EDITION
          </text>
        </g>

        {/* Minimal crisp inset border & corner accents */}
        <rect x="8" y="8" width="544" height="112" rx="11" fill="none" stroke={gold} strokeOpacity=".16" />
        <g fill="none" stroke={gold} strokeOpacity=".5" strokeWidth="1.15">
          <path d="M8 21V14a6 6 0 0 1 6-6h7" />
          <path d="M539 8h7a6 6 0 0 1 6 6v7" />
          <path d="M8 107v7a6 6 0 0 0 6 6h7" />
          <path d="M539 120h7a6 6 0 0 0 6-6v-7" />
        </g>
      </g>
    </>
  )
}
