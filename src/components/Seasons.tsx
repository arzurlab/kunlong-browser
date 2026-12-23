import { useId } from 'react'

import { useFallingPoints } from './useFallingPoints'

// Seeded coordinates keep small landscape details still across renders.
export function scatter(count: number, draw: (i: number, random: () => number) => string) {
  let seed = 9817
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: count }, (_, i) => draw(i, random)).join(' ')
}

export function Gradient({ id, colors }: { id: string; colors: string[] }) {
  return (
    <linearGradient id={id} x2="0" y2="1">
      {colors.map((color, i) => (
        <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />
      ))}
    </linearGradient>
  )
}

const skies = {
  spring: ['light-dark(#78c8e4,#40588f)', 'light-dark(#e3f4ee,#da97a4)', '#ffedb4'],
  summer: [
    'light-dark(#43b7ea,#413677)',
    'light-dark(#a3ebff,#cb6385)',
    'light-dark(#fff5cf,#ffc071)'
  ],
  autumn: ['light-dark(#8fb8ca,#604365)', 'light-dark(#fce0b2,#da7451)', '#ffcb72'],
  winter: [
    'light-dark(#84b3dc,#101f46)',
    'light-dark(#cde5fb,#395781)',
    'light-dark(#ffead9,#9a9fc4)'
  ]
}

function Sky({ season, x, y }: { season: keyof typeof skies; x: number; y: number }) {
  const id = useId()
  const winter = season === 'winter'
  return (
    <>
      <defs>
        <Gradient id={id} colors={skies[season]} />
        <radialGradient id={id + '-glow'}>
          <stop stopColor={winter ? '#e3f5ff' : '#fffbd1'} stopOpacity=".96" />
          <stop offset=".28" stopColor={winter ? '#cbe6ff' : '#ffdf8c'} stopOpacity=".46" />
          <stop offset="1" stopColor={winter ? '#bedaff' : '#ffca83'} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="560" height="60" fill={`url(#${id})`} />
      <ellipse cx={x} cy={y} rx="118" ry="62" fill={`url(#${id}-glow)`} />
      <circle cx={x} cy={y} r={winter ? 8 : 10} fill={winter ? '#f4fbff' : '#fffde5'} />
      <g className="scene-clouds" fill="#fff" opacity={winter ? 0.22 : 0.52}>
        <path d="M34 26Q58 24 65 20Q74 15 87 19Q105 10 121 20Q141 17 151 22L188 25Z M326 19L368 16Q385 7 401 14Q415 12 428 16L476 19Z" />
        <path
          opacity=".55"
          d="M128 33L185 30L231 33Z M358 34L460 30L493 33Z M49 29L115 28L154 29Z"
        />
      </g>
    </>
  )
}

function Ridges({ color }: { color: string }) {
  return (
    <g fill={color}>
      <path
        opacity=".32"
        d="M0 20L64 37L89 29L120 39L132 37L164 44L210 36L240 45L292 40L322 43L359 32L380 38L407 30L432 36L490 22L560 34V60H0Z"
      />
      <path
        opacity=".56"
        d="M0 41L63 29L125 48L184 43L226 51L278 47L330 49L412 36L480 45L560 32V61H0Z"
      />
    </g>
  )
}

const meadow = scatter(
  300,
  (_, r) =>
    `M${Math.floor(r() * 560)} ${Math.floor(60 + r() * 26)}l${Math.floor(r() * 6 - 3)} -${Math.ceil(r() * 7)}`
)
const flowers = scatter(145, (_, r) => `M${Math.floor(r() * 560)} ${Math.floor(58 + r() * 20)}h.6`)

export function Spring() {
  const id = useId()
  return (
    <>
      <Sky season="spring" x={340} y={32} />
      <Ridges color="#43857d" />
      <defs>
        <Gradient id={id} colors={['#b5d964', '#689d46', 'light-dark(#215944,#163c39)']} />
        <g id={id + '-flower'}>
          <path
            d="M0 0Q3-10 0-20M0-5Q-7-6-7-11Q-1-10 0-5M1-9Q3-15 8-15Q6-10 1-9"
            stroke="#2f7341"
            fill="#5caa42"
          />
          <path
            fill="currentColor"
            d="M0-21C-6-28 6-28 0-21C7-27 9-17 1-20C9-15-1-11 0-19C-4-11-10-19-1-20C-10-18-7-27 0-21"
          />
          <circle cy="-20" r="1.8" fill="#ffbe37" />
        </g>
      </defs>
      <path fill={`url(#${id})`} d="M0 46Q93 33 229 54T560 39V88H0Z" />
      <path d="M0 60Q120 81 313 52T560 66V88H0Z" fill={`url(#${id})`} />
      <path stroke="#cef587" opacity=".48" d={meadow} />
      <path stroke="#fff3b6" strokeWidth="1.6" strokeLinecap="round" d={flowers} />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} transform={`translate(${i * 56 + 5} 80)`}>
          <g className="scene-stem" style={{ animationDelay: `-${i * 0.63}s` }}>
            {[0, 1, 2, 3].map((j) => (
              <use
                key={j}
                href={`#${id}-flower`}
                color={['#ff7c9d', '#fffbe7', '#ba9cff', '#ffbf3f'][(i + j) % 4]}
                transform={`translate(${j * 13} ${(i * 5 + j * 3) % 7}) rotate(${((i * 17 + j * 13) % 38) - 19}) scale(${0.45 + ((i * 7 + j * 3) % 9) * 0.11})`}
              />
            ))}
          </g>
        </g>
      ))}
    </>
  )
}

const ripples = scatter(
  135,
  (_, r) => `M${Math.floor(r() * 560)} ${Math.floor(46 + r() * 37)}h${Math.ceil(r() * 19)}`
)
const reflections = scatter(58, (_, r) => {
  const y = Math.floor(r() * 34)
  return `M${Math.round(307 + (r() - 0.5) * (12 + y * 1.6))} ${46 + y}h${Math.ceil(r() * 10)}`
})

function Palm() {
  return (
    <>
      <path fill="light-dark(#684832,#331f37)" d="M-29 60Q-27 22 0 0Q-22 24-21 60Z" />
      <g className="scene-fronds" fill="light-dark(#125645,#102c3c)">
        {[-116, -81, -44, -8, 29, 63, 102].map((angle, i) => (
          <path
            key={angle}
            transform={`rotate(${angle}) scale(${0.8 + (i % 3) * 0.13})`}
            d="M0 0Q26-20 48 7Q39 1 34 2L30-4L32 2L24 0L20-5L21 0L15-1L11-4L13-1Z"
          />
        ))}
      </g>
    </>
  )
}

export function Summer() {
  const id = useId()
  return (
    <>
      <Sky season="summer" x={312} y={34} />
      <g
        className="scene-flight"
        stroke="light-dark(#183d50,#512d4f)"
        strokeWidth="1.4"
        fill="none"
      >
        <path d="M185 21q7-3 12 2q3-6 10-6 M216 30q4-3 9 1q3-6 8-5 M400 18q7-3 12 3q4-7 10-5" />
      </g>
      <defs>
        <Gradient
          id={id}
          colors={[
            'light-dark(#1b83ac,#95567b)',
            'light-dark(#25b7c3,#4e5481)',
            'light-dark(#9ce8d4,#213c66)'
          ]}
        />
      </defs>
      <path
        d="M350 45Q398 43 427 33L450 35L472 29L510 38L560 32V47Z"
        fill="light-dark(#467f88,#422e5c)"
      />
      <rect y="45" width="560" height="43" fill={`url(#${id})`} />
      <path className="scene-tide" d={ripples} stroke="#fff" strokeWidth=".8" opacity=".4" />
      <path
        className="scene-glint"
        stroke="#ffefa9"
        strokeWidth="1.4"
        strokeLinecap="round"
        d={reflections}
      />
      <path d="M0 58Q108 52 184 71T433 87H0Z" fill="light-dark(#f2ce91,#9e6164)" />
      <path
        className="scene-foam"
        d="M0 58Q108 52 184 71T433 87"
        fill="none"
        stroke="#fffaee"
        strokeWidth="2"
      />
      <g transform="translate(98 32) scale(.62)">
        <Palm />
      </g>
      <g transform="translate(146 32) scale(.68)">
        <Palm />
      </g>
    </>
  )
}

const canopy = scatter(80, (_, r) => {
  const angle = r() * Math.PI * 2
  const radius = Math.sqrt(r())
  const x = Math.round(Math.cos(angle) * radius * 18)
  const y = Math.round(Math.sin(angle) * radius * 21)
  return `M${x} ${y}a4 3 0 1 0 8 0a4 3 0 1 0 -8 0`
})

export function Autumn() {
  const id = useId()
  const falling = useFallingPoints(14)
  const leaves = ['#e59416', '#c74723', '#f47527', '#a73227']
  return (
    <>
      <Sky season="autumn" x={255} y={34} />
      <Ridges color="#95584b" />
      <defs>
        <Gradient id={id} colors={['#ffcb67', '#c57432', '#7a351e']} />
        <g id={id + '-tree'}>
          <path d={canopy} transform="translate(-4 -36)" fill="currentColor" />
          <path
            d={canopy}
            transform="translate(-4 -43) scale(.9 .66)"
            fill="#ffd342"
            opacity=".38"
          />
          <path d="M-3 0L-1-23L-14-36L-1-26L2-47L2-29L13-39L2-26L3 0Z" fill="#562b23" />
        </g>
      </defs>
      <rect y="53" width="560" height="35" fill={`url(#${id})`} />
      <path
        d="M246 53C345 56 312 61 270 65S244 79 345 88H205C163 78 186 68 244 63S286 56 239 53"
        fill="light-dark(#bacad0,#9e7988)"
      />
      <path
        className="scene-glint"
        d="M268 56h16m6 3h9m-80 9h24m-42 5h19m-18 7h28"
        stroke="#ffe9a9"
        strokeWidth="2"
      />
      {[35, 65, 96, 124, 151, 173, 357, 389, 424, 456, 489, 526].map((x, i) => (
        <use
          key={x}
          href={`#${id}-tree`}
          color={leaves[i % 4]}
          transform={`translate(${x} ${69 + ((i * 7) % 12)}) scale(${0.55 + Math.abs(x - 280) / 440 + (i % 3) * 0.09})`}
        />
      ))}
      <path d={flowers} stroke="#ffd863" opacity=".45" strokeWidth="1.5" />
      {falling.map(({ x, animationDelay, animationDuration }, i) => (
        <g key={i} transform={`translate(${x} 0)`}>
          <g
            className="scene-motion-only scene-petal"
            style={{ animationDelay, animationDuration }}
          >
            <path
              transform={`scale(${0.55 + (i % 4) * 0.1})`}
              fill={leaves[i % 4]}
              d="M0-7L2-3L5-5L4-1L8-2L5 2L6 4L1 4L0 8L-1 4L-6 4L-5 2L-8-2L-4-1L-5-5L-2-3Z"
            />
          </g>
        </g>
      ))}
    </>
  )
}

export function WinterCabin() {
  const id = useId()
  return (
    <>
      <Sky season="winter" x={255} y={24} />
      <defs>
        <Gradient id={id} colors={['light-dark(#7195b9,#354e7b)', 'light-dark(#c5ddf0,#708bb8)']} />
        <g id={id + '-pine'}>
          <path d="M-1 0V-58H1V0" fill="#263d56" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(0 ${-21 - i * 9}) scale(${1 - i * 0.17})`}>
              <path
                d="M0-7L-17 12L-9 10L-19 17L0 13L17 17L12 12L17 13Z"
                fill="light-dark(#235479,#142d4b)"
              />
              <path fill="#effaff" d="M0-10L-16 11L-7 7L-9 10L1 6L14 11Z" />
            </g>
          ))}
        </g>
      </defs>
      <path
        fill={`url(#${id})`}
        d="M0 43L74 26L102 37L155 14L180 29L193 27L249 52L321 36L341 40L411 18L477 38L520 27L560 50V88H0Z"
      />
      <path
        fill="#effaff"
        opacity=".85"
        d="M102 37L155 14L180 29L157 21L161 29L149 22L136 33L140 25Z M341 40L411 18L454 31L413 23L418 33L402 24L381 38L387 29Z"
      />
      <path d="M0 48Q130 68 281 57T560 45V88H0Z" fill="light-dark(#bfd8f0,#657fa8)" />
      {Array.from({ length: 34 }, (_, i) => (
        <use
          key={i}
          href={`#${id}-pine`}
          transform={`translate(${i * 17} 62) scale(${0.16 + ((i * 13) % 9) * 0.024})`}
          opacity=".6"
        />
      ))}
      <path d="M0 63Q125 48 304 64T560 54V88H0Z" fill="light-dark(#f5fbff,#a0bbd7)" />
      {[52, 85, 106, 171, 195, 354, 388, 425, 453, 502].map((x, i) => (
        <use
          key={x}
          href={`#${id}-pine`}
          transform={`translate(${x} ${73 + (i % 3) * 3}) scale(${0.45 + (i % 4) * 0.17})`}
        />
      ))}
      <path
        className="scene-smoke"
        d="M316 45q-5-7 1-13t-4-11t-2-14"
        fill="none"
        stroke="light-dark(#7285ab,#d1e7ff)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".65"
      />
      <path fill="#753f31" d="M313 39h6v19h-6Z M278 74V56L301 39L324 56V74Z" />
      <path d="M301 39L324 56V74H301Z" fill="#492d33" />
      <path
        d="M274 58L301 37L328 58"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path fill="#301f27" d="M295 60h10v14h-10Z" />
      <path className="scene-glint" fill="#ffdf75" d="M282 58h9v8h-9Z M310 58h9v8h-9Z" />
      <path d="M0 68Q88 57 206 72T409 69T560 75V88H0Z" fill="light-dark(#e3f0fc,#ccdef6)" />
    </>
  )
}
