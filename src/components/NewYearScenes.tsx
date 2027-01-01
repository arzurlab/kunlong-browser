import { useId, type JSX } from 'react'

function Lantern({ x, y = 0, scale, delay }: { x: number; y?: number; scale: number; delay: number }): JSX.Element {
  const id = useId()
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <radialGradient id={id} cx="0.48" cy="0.42" r="0.62">
        <stop stopColor="#ffd16b" />
        <stop offset=".48" stopColor="#f24424" />
        <stop offset="1" stopColor="#9c081f" />
      </radialGradient>
      <g className="festival-lantern" style={{ animationDelay: `-${delay}s` }}>
        <path stroke="#ffda82" strokeWidth="1" d="M0 0V14M0 44V54" />
        <path fill="#e3291b" d="M-1.5 47H1.5L3.5 62L0 60L-3.5 62Z" />
        <circle cy="46" r="2.2" fill="#ffd86e" />
        <ellipse cy="29" rx="18" ry="15" fill={`url(#${id})`} stroke="#ffb94d" strokeWidth=".9" />
        <g fill="none" stroke="#ffdf82" strokeWidth=".7" opacity=".68">
          <ellipse cy="29" rx="11.5" ry="15" />
          <ellipse cy="29" rx="4.5" ry="15" />
        </g>
        <path fill="#ffcf59" d="M-7 13H7V16H-7ZM-7 42H7V45H-7Z" />
        <circle className="scene-glint" cy="29" r="9" fill="#ffdf6b" fillOpacity=".4" />
      </g>
    </g>
  )
}

function PlumBlossom({ x, y, s = 1, light = false }: { x: number; y: number; s?: number; light?: boolean }): JSX.Element {
  const petal = light ? '#ffd9de' : '#ff9bab'
  const center = light ? '#ffe995' : '#ffd259'
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          cx="0"
          cy="-3.2"
          rx="2.3"
          ry="2.9"
          fill={petal}
          transform={`rotate(${a})`}
          opacity="0.95"
        />
      ))}
      <circle r="1.4" fill={center} />
    </g>
  )
}

function PineTree({ x, y, s = 1, fill = '#3e0e21' }: { x: number; y: number; s?: number; fill?: string }): JSX.Element {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <path d="M-0.8 0H0.8V-5H-0.8Z" />
      <path d="M0-16L-5-9H-2L-7-3H7L2-9H5Z" />
    </g>
  )
}

function NatureBranch({ flip = false }: { flip?: boolean }): JSX.Element {
  return (
    <g transform={flip ? 'translate(560 0) scale(-1 1)' : undefined}>
      {/* Gnarled plum blossom bough reaching gracefully across top edge */}
      <path
        d="M-6 22 Q28 16 58 19 Q88 22 118 11 Q136 4 152 8 Q134 10 116 17 Q89 28 56 25 Q26 23 -6 30 Z"
        fill="light-dark(#522324, #2c0b18)"
      />
      <path
        d="M36 20 Q56 9 78 6 Q60 12 43 22 Z"
        fill="light-dark(#522324, #2c0b18)"
      />
      <path
        d="M72 22 Q94 31 114 39 Q94 27 77 20 Z"
        fill="light-dark(#522324, #2c0b18)"
      />
      <path
        d="M4 22 Q34 17 64 20 Q92 22 120 12"
        stroke="light-dark(#8b4d49, #6e2b3a)"
        strokeWidth=".9"
        fill="none"
        opacity=".65"
      />
      {/* Clustered plum blossoms (meihua) along twigs */}
      <PlumBlossom x={24} y={18} s={1.05} />
      <PlumBlossom x={48} y={14} s={0.8} light />
      <PlumBlossom x={62} y={21} s={0.95} light />
      <PlumBlossom x={78} y={6} s={0.88} />
      <PlumBlossom x={96} y={26} s={0.82} light />
      <PlumBlossom x={115} y={13} s={0.98} />
      <PlumBlossom x={128} y={7} s={0.72} light />
      <PlumBlossom x={112} y={37} s={0.78} />
      <PlumBlossom x={144} y={8} s={0.68} />
      <circle cx="88" cy="18" r="1.4" fill="#ff7d93" />
      <circle cx="104" cy="12" r="1.2" fill="#ffccd5" />
      <circle cx="38" cy="24" r="1.2" fill="#ff8ea0" />
    </g>
  )
}

function BambooCluster({ x, scale = 1, flip = false }: { x: number; scale?: number; flip?: boolean }): JSX.Element {
  return (
    <g transform={`translate(${x} 88) scale(${flip ? -scale : scale} ${scale})`} className="scene-stem">
      <path
        d="M0 0 Q3-22 1-44 M-1-12H3 M-1-24H3 M-1-35H2.5"
        stroke="light-dark(#3b5d3f, #2a0d1c)"
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M9 0 Q13-18 11-36 M8-10H12 M9-21H12.5"
        stroke="light-dark(#4e744e, #361023)"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
      <g fill="light-dark(#446b44, #341122)">
        <path d="M2-36 Q12-44 21-40 Q11-36 2-36Z" />
        <path d="M1-30 Q-10-35 -16-28 Q-6-26 1-30Z" />
        <path d="M11-28 Q21-33 27-26 Q17-24 11-28Z" />
        <path d="M10-20 Q1-24 -5-18 Q3-17 10-20Z" />
        <path d="M2-43 Q10-50 18-47 Q9-43 2-43Z" />
      </g>
    </g>
  )
}

export function ChineseNewYear(): JSX.Element {
  const sky = useId()
  const moonGlow = useId()
  const mist = useId()
  const water = useId()

  return (
    <>
      <defs>
        <linearGradient id={sky} x2="0" y2="1">
          <stop style={{ stopColor: 'light-dark(#f7a98a, #280a24)' }} />
          <stop offset=".52" style={{ stopColor: 'light-dark(#ffd9a8, #7e1c38)' }} />
          <stop offset="1" style={{ stopColor: 'light-dark(#ff9d6e, #c94646)' }} />
        </linearGradient>
        <radialGradient id={moonGlow} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#fff6cc" stopOpacity=".85" />
          <stop offset="46%" stopColor="#ffd77d" stopOpacity=".36" />
          <stop offset="100%" stopColor="#ff9f54" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={mist} x2="0" y2="1">
          <stop style={{ stopColor: 'light-dark(#fff2d9, #ffcab8)' }} stopOpacity=".34" />
          <stop offset="1" style={{ stopColor: 'light-dark(#fff2d9, #ffcab8)' }} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={water} x2="0" y2="1">
          <stop style={{ stopColor: 'light-dark(#a46867, #3b1024)' }} />
          <stop offset=".45" style={{ stopColor: 'light-dark(#df9378, #6a1d35)' }} />
          <stop offset="1" style={{ stopColor: 'light-dark(#7c4149, #230815)' }} />
        </linearGradient>
      </defs>

      {/* Atmospheric twilight sky */}
      <path fill={`url(#${sky})`} d="M0 0H560V88H0Z" />

      {/* Soft distant glowing harvest moon with gentle breathing halo */}
      <circle className="cny-moon-glow" cx="280" cy="36" r="48" fill={`url(#${moonGlow})`} />
      <circle cx="280" cy="36" r="22" fill="#fff4c4" />

      {/* Gliding silhouette birds across the moonlit sky */}
      <g className="scene-motion-only scene-flight" stroke="light-dark(#521d2a, #280814)" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.72">
        <path d="M262 24 Q266 20 270 24 Q274 20 278 24" />
        <path d="M284 18 Q287 15 290 18 Q293 15 296 18" />
      </g>

      {/* Delicate high twilight stars */}
      {[
        [152, 13, 1],
        [204, 18, 0.85],
        [244, 10, 0.75],
        [318, 12, 0.85],
        [356, 20, 0.7],
        [406, 14, 1],
      ].map(([x, y, r], i) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r={r}
          fill="#fff6cf"
          className="scene-glint"
          style={{ animationDelay: `-${i * 0.7}s` }}
          opacity="0.7"
        />
      ))}

      {/* Soft drifting clouds across the moon */}
      <g className="scene-clouds" fill="light-dark(#fff2d6, #ffd4bd)" opacity=".38">
        <path d="M138 34 Q152 27 166 31 Q182 22 199 30 Q212 29 224 34 Z" />
        <path d="M316 26 Q332 20 347 25 Q362 18 378 26 Q392 25 404 28 Z" />
      </g>

      {/* Subtle distant festive firework rockets & bursts */}
      {[
        [186, 24, 15],
        [374, 20, 13],
        [414, 34, 10],
        [148, 36, 9],
      ].map(([x, y, r], i) => (
        <g key={x} transform={`translate(${x} ${y})`} className="scene-motion-only">
          <line
            className="scene-rocket"
            style={{ animationDelay: `-${i * 1.15 + 0.3}s` }}
            x1="0"
            y1="0"
            x2="0"
            y2="14"
            stroke="#ffe89e"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle
            className="scene-burst"
            style={{ animationDelay: `-${i * 1.15 + 0.3}s` }}
            r={r}
            stroke={i % 2 ? 'light-dark(#d9343b, #ffef9e)' : 'light-dark(#e07034, #ff9d7a)'}
            strokeDasharray="1.3 3.6"
            strokeWidth={r * 0.95}
            fill="none"
            opacity="0.88"
          />
        </g>
      ))}

      {/* Far hazy shanshui mountain range */}
      <path
        fill="light-dark(#c97673, #6d1f35)"
        opacity=".62"
        d="M0 49 Q48 26 98 37 Q144 48 188 30 Q232 14 274 36 Q318 19 362 34 Q404 49 452 28 Q502 12 560 40 V74 H0 Z"
      />
      {/* Drifting valley mist veil between far and mid peaks */}
      <path className="cny-mist" fill={`url(#${mist})`} d="M-20 40 Q135 50 280 42 Q425 34 580 46 V68 H-20 Z" />

      {/* Mid-distance rolling peaks */}
      <path
        fill="light-dark(#94434c, #4d1428)"
        d="M0 54 Q66 36 132 52 Q192 66 244 46 Q280 33 316 47 Q374 68 438 45 Q498 28 560 48 V76 H0 Z"
      />

      {/* Forest silhouettes along the distant mountain slopes */}
      <g fill="light-dark(#762f3b, #3a0d1f)">
        <PineTree x={156} y={56} s={0.55} fill="inherit" />
        <PineTree x={165} y={57} s={0.45} fill="inherit" />
        <PineTree x={216} y={53} s={0.52} fill="inherit" />
        <PineTree x={242} y={48} s={0.5} fill="inherit" />
        <PineTree x={319} y={48} s={0.5} fill="inherit" />
        <PineTree x={346} y={54} s={0.55} fill="inherit" />
        <PineTree x={386} y={56} s={0.48} fill="inherit" />
        <PineTree x={395} y={57} s={0.4} fill="inherit" />
      </g>

      {/* Soft lower valley mist behind pagoda */}
      <path fill={`url(#${mist})`} d="M160 56 Q280 46 400 58 V72 H160 Z" opacity="0.7" />

      {/* Classic central hillside pagoda + two distant lakeside pavilions */}
      {[
        [280, 18, 0.92],
        [176, 44, 0.56],
        [384, 46, 0.52],
      ].map(([x, y, scale], idx) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`} fill="light-dark(#521b29, #310918)">
          <path d="M-1 0H1V10H-1ZM-14 25H14L20 62H-20Z" />
          {[0, 1, 2].map((level) => (
            <g key={level} transform={`translate(0 ${level * 15}) scale(${1 + level * 0.24} 1)`}>
              <path
                className="cny-window"
                style={{ animationDelay: `-${idx * 0.7 + level * 0.4}s` }}
                fill="#ffc566"
                opacity="0.92"
                d="M-9 24H-5.5V29.5H-9ZM-1.8 24H1.8V29.5H-1.8ZM5.5 24H9V29.5H5.5Z"
              />
              <path
                stroke="#e89448"
                strokeWidth=".8"
                d="M0 7Q-13 22-27 15Q-22 22-13 23H13Q22 22 27 15Q13 22 0 7Z"
              />
            </g>
          ))}
        </g>
      ))}

      {/* Foreground grassy riverbanks framing the tranquil water */}
      <path
        fill="light-dark(#632a33, #2d0917)"
        d="M0 58 Q96 50 184 65 Q214 70 232 69 H0 Z"
      />
      <path
        fill="light-dark(#632a33, #2d0917)"
        d="M560 56 Q464 50 376 65 Q346 70 328 69 H560 Z"
      />
      {/* Pine grove nestled on both banks */}
      <g fill="light-dark(#4a1f28, #220612)">
        <PineTree x={68} y={62} s={0.78} fill="inherit" />
        <PineTree x={82} y={61} s={0.62} fill="inherit" />
        <PineTree x={136} y={65} s={0.68} fill="inherit" />
        <PineTree x={424} y={65} s={0.66} fill="inherit" />
        <PineTree x={478} y={61} s={0.65} fill="inherit" />
        <PineTree x={492} y={62} s={0.82} fill="inherit" />
      </g>

      {/* Calm reflective river / lake with golden moon shimmer */}
      <path fill={`url(#${water})`} d="M0 68 Q140 66 280 68 Q420 70 560 68 V88 H0 Z" />
      <path stroke="#e89a56" strokeWidth=".7" opacity=".45" d="M0 68 Q140 66 280 68 Q420 70 560 68" />
      <g className="scene-tide" stroke="#ffdf8a" strokeLinecap="round" opacity=".52">
        <path strokeWidth="1.2" d="M254 73H306M262 77H298M268 81H292M274 85H286" />
        <path strokeWidth=".75" d="M196 75H222M336 74H364M162 82H186M376 81H402" opacity=".5" />
      </g>

      {/* Delicate bamboo clusters swaying gently inside the frame */}
      <BambooCluster x={58} scale={0.86} />
      <BambooCluster x={502} scale={0.86} flip />

      {/* Natural plum blossom branches framing top corners */}
      <NatureBranch />
      <NatureBranch flip />

      {/* Lanterns hanging naturally FROM the plum blossom branches */}
      {[
        { x: 66, y: 20, scale: 0.66, delay: 0 },
        { x: 112, y: 15, scale: 0.82, delay: 1.3 },
        { x: 448, y: 15, scale: 0.8, delay: 2.1 },
        { x: 494, y: 20, scale: 0.64, delay: 3.4 },
      ].map((l) => (
        <Lantern key={l.x} x={l.x} y={l.y} scale={l.scale} delay={l.delay} />
      ))}

      {/* Rising warm sky lanterns / golden fireflies above the valley */}
      {[
        [134, 62, 1.8, 0],
        [214, 58, 1.4, 1.7],
        [258, 66, 1.6, 3.1],
        [308, 64, 1.5, 0.9],
        [350, 58, 1.4, 2.4],
        [422, 62, 1.8, 4.1],
      ].map(([x, y, r, delay], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill="#ffdf80"
          className="scene-motion-only cny-firefly"
          style={{ animationDelay: `-${delay}s` }}
        />
      ))}

      {/* Falling plum blossom petals drifting across the twilight breeze */}
      {[
        [146, 18, 1.1, 0],
        [192, 12, 0.95, 1.5],
        [236, 20, 1.05, 2.9],
        [278, 10, 0.9, 4.2],
        [320, 22, 1.15, 0.8],
        [364, 12, 1.0, 3.4],
        [406, 18, 0.95, 5.1],
        [446, 24, 1.05, 2.1],
      ].map(([x, y, s, delay], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} className="scene-motion-only">
          <path
            className="scene-petal"
            style={{ animationDelay: `-${delay}s` }}
            fill={i % 2 ? '#ffd9de' : '#ff9bab'}
            d="M0 0 Q3.2-3.5 6.8 0 Q3.2 3.5 0 0Z"
          />
        </g>
      ))}
    </>
  )
}

const festivalColors = ['#ffb52f', '#f43854', '#17b79f', '#ffec9d', '#5365ed', '#ff6c32']

function StarLantern({ cloth, delay }: { cloth?: string; delay: number }) {
  return (
    <g className="festival-lantern" style={{ animationDelay: `-${delay}s`, animationDuration: '3.5s' }}>
      <path d="M0 0V33" stroke="#ffda83" strokeWidth="1.5" />
      <g transform="translate(0 68)">
        <circle r="37" fill="#551137" fillOpacity=".23" stroke="#9c5229" strokeWidth="4" />
        <circle r="37" fill="none" stroke="#ffe995" strokeWidth="2" />
        {festivalColors.slice(0, 5).map((color, i) => (
          <g key={color} transform={`rotate(${72 * i})`}>
            <path fill={cloth || color} stroke="#ffdf87" strokeLinejoin="round" d="M0-36L14-5L0 0L-14-5Z" />
            <path fill="#571032" opacity=".26" d="M0-36L14-5L0 0Z" />
            <path stroke="#ffefae" strokeWidth=".8" d="M0-36V0" />
          </g>
        ))}
        <circle r="4.5" fill="#ffcf4d" stroke="#fff7c2" />
        <path stroke="#ffd370" d="M0 37V44" />
        <path fill="#f32c4e" d="M-3 44H3L6 61L0 59L-6 61Z" />
        <circle cy="44" r="3.5" fill="#ffd66c" />
        <path className="scene-glint" fill="#fffad5" d="M26-36L28-28L36-26L28-24L26-16L24-24L16-26L24-28Z" />
      </g>
    </g>
  )
}

function FloweringBranch() {
  const bloom = useId()
  return (
    <g>
      <defs>
        <g id={bloom}>
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 40 + 20}) scale(${i % 2 ? .82 : 1})`}>
              <path fill="#36713e" stroke="#285636" strokeWidth=".6" d="M0 0Q-12-10 0-21Q12-10 0 0Z" />
              <path fill="#87c856" d="M0 0Q-12-10 0-21Z" />
            </g>
          ))}
          {[0, 120, 240].map(angle => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path fill="#ffea8c" stroke="#bc8733" strokeWidth=".65" d="M0 1Q-11-8 0-16Q11-8 0 1Z" />
              <path fill="#ffc44d" d="M0 1Q-7-6 0-11Q7-6 0 1Z" />
            </g>
          ))}
          <circle r="5" fill="#fff0a2" stroke="#af7524" strokeWidth=".7" />
          <path d="M0-5V0L4.3 2.5M0 0L-4.3 2.5" stroke="#af7524" strokeWidth=".8" fill="none" />
        </g>
      </defs>
      <path fill="#63361c" d="M0 53Q17 15 54 17L84 6L55 21Q20 23 0 73Z" />
      <path fill="none" stroke="#b47637" strokeWidth="2" d="M0 54Q18 21 48 19" />
      <use href={`#${bloom}`} transform="translate(27 12) rotate(-22) scale(.82)" />
      <use href={`#${bloom}`} transform="translate(77 10) rotate(24) scale(.72)" />
      <use href={`#${bloom}`} transform="translate(54 18)" />
      <use href={`#${bloom}`} transform="translate(16 34) rotate(18) scale(.68)" />
    </g>
  )
}

function SugarPalm() {
  return (
    <>
      <path fill="#30272b" d="M-3 54Q2 19-1 0H1Q4 22 1 54Z" />
      <g className="scene-fronds" fill="light-dark(#233d32,#152337)">
        {[-133, -109, -75, -47, -14, 21, 53, 80, 107, 138].map((angle, i) => (
          <path key={angle} transform={`rotate(${angle}) scale(${.7 + (i * 7 % 5) / 11})`}
            d="M0 2Q-7-6-5-14L-3-10L-3-16L-1-11L0-17L1-12L3-16L3-10L6-14Q6-7 0 2" />
        ))}
      </g>
    </>
  )
}

export function AngkorWat({ id }: { id: string }) {
  const stone = useId()
  const tower = useId()
  const columns = useId()
  const tree = useId()
  const roof = useId()
  return (
    <g id={id} fill="#272238">
      <defs>
        <linearGradient id={stone}>
          <stop stopColor="#292736" />
          <stop offset=".27" stopColor="light-dark(#766149,#514044)" />
          <stop offset=".44" stopColor="#372e2f" />
          <stop offset=".68" stopColor="light-dark(#aa865c,#95644b)" />
          <stop offset=".82" stopColor="#644735" />
          <stop offset="1" stopColor="#efb86c" />
        </linearGradient>
        <linearGradient id={roof} x2="0" y2="1">
          <stop stopColor="#c99865" />
          <stop offset=".24" stopColor="#8e725a" />
          <stop offset=".64" stopColor="#534137" />
          <stop offset="1" stopColor="#272533" />
        </linearGradient>
        <g id={tower}>
          {/* Curved lotus-bud profile with successively smaller ranks of carved stone. */}
          <path fill={`url(#${stone})`} stroke="#362a32" strokeWidth=".7"
            d="M-12 0V-9H-10V-16Q-10-35 0-45Q10-35 10-16V-9H12V0Z" />
          {[[-10, 11], [-15, 10.5], [-20, 10], [-25, 9], [-30, 7.6], [-35, 5.6], [-39, 3.5]].map(([y, w]) => (
            <g key={y} transform={`translate(0 ${y}) scale(${w / 10} 1)`}>
              <path d="M-10 1V-2L-8-4L-7-1L-4-4L-2-1L0-5L2-1L5-4L7-1L9-4L10 1Z" fill={`url(#${stone})`} />
              <path d="M-10 0Q-1 1 10 0M-6 0V-2M-1 0V-3M5 0V-2" stroke="#231c20" strokeWidth="1.2" fill="none" />
              <path d="M-5-2L-4-3M1-3V-1H3M6-2L7-1H10" stroke="#d5a16a" strokeWidth=".85" fill="none" />
            </g>
          ))}
          <path d="M-6 0V-10L0-17L6-10V0" fill="#302536" stroke="#a36b41" />
          <path d="M-2 0V-10H2V0" fill="#121629" />
        </g>
        <pattern id={columns} width="5.5" height="8" patternUnits="userSpaceOnUse">
          <rect width="5.5" height="8" fill="#15182b" />
          <path d="M0 0H2V8H0Z" fill="#916442" />
          <path d="M2 1V7" stroke="#c1996f" strokeWidth=".65" />
        </pattern>
        <g id={tree}>
          <path d="M-1 0L0-14L1 0Z" />
          <path fill="light-dark(#355539,#142e38)" d="M-8-8Q-12-14-8-17Q-8-21-3-20Q1-26 5-20Q10-21 9-15Q14-10 6-8L1-6Z" />
          <path fill="light-dark(#648040,#364c39)" d="M-9-16q0-5 6-4q4-6 8 0q6 0 4 7q-2-4-6-1q-4-4-6 0Z" />
          <path fill="light-dark(#a8ae55,#a48048)" opacity=".8"
            d="M-7-18q1-3 4-2q3-5 8 0l-3-1l-2 2l-2-1l-2 2ZM3-17q4-4 7 2l-3-1l-1 2ZM-9-13l4-3l3 2l-4-1Z" />
        </g>
      </defs>
      <path d="M0 57H560V64H0Z" />
      {/* The rear towers are partially hidden behind the upper gallery. */}
      <use href={`#${tower}`} transform="translate(264 42) scale(.5 .45)" />
      <use href={`#${tower}`} transform="translate(296 42) scale(.5 .45)" />
      <use href={`#${tower}`} transform="translate(280 51) scale(1 .98)" />
      <path d="M245 51V36H255V33H305V36H315V51Z" fill="#473135" stroke="#b88655" />
      <rect x="251" y="36" width="58" height="6" fill={`url(#${columns})`} />
      {[-1, 1].map(side => (
        <g key={side} transform={`translate(280 0) scale(${side} 1)`}>
          <use href={`#${tower}`} transform="translate(28 48) scale(.84 .72)" />
          <path fill={`url(#${roof})`} d="M6 46L14 41H105L116 49H6Z" />
          <path d="M15 42H106M12 45H109M9 48H114" stroke="#392b27" strokeWidth=".65" opacity=".6" />
          <rect x="7" y="49" width="107" height="8" fill={`url(#${columns})`} />
          <path d="M6 57H117M6 60H120" stroke="#c68a52" />
          {[54, 108].map(x => (
            <g key={x} transform={`translate(${x} 58)`}>
              <path fill={`url(#${stone})`} d="M-10 0V-13L-7-16V-21H-5V-25H5V-21H7V-16L10-13V0Z" />
              <path d="M-7-21H7M-8-17H8M-10-12H10" stroke="#a78158" />
              <path d="M-4 0V-11H4V0" fill="#1a1928" />
            </g>
          ))}
        </g>
      ))}
      <path fill={`url(#${stone})`} d="M255 59V47L267 42V38H293V42L305 47V59Z" />
      <path d="M266 57V46Q276 44 280 34Q284 44 294 46V57" fill={`url(#${stone})`} />
      <path d="M271 56V45H289V56M270 43H290" stroke="#bb9164" strokeWidth="1.5" fill="#493934" />
      <path d="M275 57V46H285V57Z" fill="#171827" />
      <path d="M272 57H288M269 59H291M266 61H294" stroke="#bc8954" />
      {[[132,1.1],[147,1.35],[160,.95],[181,.68],[215,.48],[240,.87],[252,.6],
        [298,1.03],[311,.79],[321,.51],[368,.58],[379,.92],[398,1.29],[414,1.1],[429,1.45]].map(([x, scale]) => (
        <use key={x} href={`#${tree}`} transform={`translate(${x} 62) scale(${scale})`} />
      ))}
      <path d="M127 63Q167 58 207 62T268 62L280 64L296 61Q352 64 425 58V65H127Z" fill="light-dark(#657433,#343a2f)" />
    </g>
  )
}

export function KhmerNewYear() {
  const weave = useId()
  const lettering = useId()
  return (
    <>
      <pattern id={weave} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <rect width="7" height="7" fill="#fff1cd" />
        <path d="M0 0H7V4H0ZM0 0H4V7H0Z" fill="#ee3048" fillOpacity=".7" />
        <rect width="4" height="4" fill="#9c1131" />
      </pattern>
      <linearGradient id={lettering} x2="0" y2="1">
        <stop stopColor="#fffdec" />
        <stop offset=".65" stopColor="#ffe492" />
        <stop offset="1" stopColor="#ffb042" />
      </linearGradient>
      <AngkorLandscape />
      {[0, 560].map(edge => (
        <g key={edge} transform={`translate(${edge} 0) scale(${edge ? -1 : 1} 1)`}>
          <path stroke="#ffe5a7" fill="none" d="M66 21Q133 29 200-4" />
          {Array.from({ length: 8 }, (_, i) => {
            const t = (i + 4.5) / 12
            return (
              <g key={i} transform={`translate(${200 * t} ${3 + 86 * t - 93 * t * t}) rotate(${23 - 50 * t})`}>
                <path className="festival-flag" style={{ animationDelay: `-${i * .27}s` }}
                  stroke="#fff0be" strokeWidth=".55" fill={festivalColors[i % 6]} d="M-8 0H8L0 15Z" />
              </g>
            )
          })}
          <g transform="translate(54 6)">
            <StarLantern delay={edge ? 2.4 : 0} cloth={edge ? `url(#${weave})` : undefined} />
          </g>
          <FloweringBranch />
          <g transform="translate(161 3) scale(.48)">
            <StarLantern delay={edge ? .6 : 3.5} cloth={edge ? undefined : `url(#${weave})`} />
          </g>
          <path fill="#ffde8d" d="M181 43L184 49L190 51L184 53L181 59L178 53L172 51L178 49Z" />
        </g>
      ))}
      <g transform="translate(0 -2)" textAnchor="middle" fontFamily="'Khmer OS Muol Light', MoolBoran, 'Noto Serif Khmer', 'Khmer UI', sans-serif"
        fontSize="30" fontWeight="bold" strokeLinejoin="round" paintOrder="stroke">
        <text x="280" y="52" stroke="#671538" strokeWidth="7" fill="#671538">សួស្តីឆ្នាំថ្មី</text>
        <text x="280" y="49" stroke="#c51936" strokeWidth="6" fill={`url(#${lettering})`}>សួស្តីឆ្នាំថ្មី</text>
      </g>
      <rect x="4" y="4" width="552" height="150" rx="13" fill="none" stroke="#ffe2a0" strokeOpacity=".65" />
      <rect y="151" width="560" height="7" fill={`url(#${weave})`} />
      <path d="M0 151H560" stroke="#ffda7b" strokeWidth="2" />
    </>
  )
}

export function AngkorLandscape() {
  const sky = useId()
  const lake = useId()
  const temple = useId()
  const sunlight = useId()
  const ripples = useId()
  return (
    <>
      <linearGradient id={sky} x2="0" y2="1">
        <stop stopColor="light-dark(#118ad8,#131744)" />
        <stop offset=".49" stopColor="light-dark(#90e2f7,#534695)" />
        <stop offset=".8" stopColor="light-dark(#fff1be,#ec7784)" />
        <stop offset="1" stopColor="#ffb94d" />
      </linearGradient>
      <linearGradient id={lake} x2="0" y2="1">
        <stop stopColor="light-dark(#829b78,#55475b)" />
        <stop offset=".3" stopColor="light-dark(#a3bcad,#865969)" />
        <stop offset="1" stopColor="light-dark(#629ab0,#253960)" />
      </linearGradient>
      <radialGradient id={sunlight}>
        <stop stopColor="#fff7b9" />
        <stop offset=".45" stopColor="#ffce72" stopOpacity=".58" />
        <stop offset="1" stopColor="#ffa249" stopOpacity="0" />
      </radialGradient>
      <pattern id={ripples} patternUnits="userSpaceOnUse" width="83" height="13">
        <path stroke="#fff4c0" opacity=".38" strokeWidth=".65" d="M3 2h17m8 2h6m9 2h16m8-5h10M8 9h8m6 2h18m22-1h9" />
        <path stroke="#1c3c46" opacity=".48" strokeWidth=".9" d="M12 4h13m4 3h7m9 3h11m-4-8h9m9 4h8" />
      </pattern>
      <path fill={`url(#${sky})`} d="M0 0H560V124H0Z" />
      {Array.from({ length: 28 }, (_, i) => (
        <circle key={i} className="scene-glint" style={{ animationDelay: `-${i * .47}s` }}
          cx={12 + (i * 133) % 539} cy={8 + (i * 31) % 81} r={i % 3 ? 1 : 1.8} fill="#fff7bb" />
      ))}
      <g transform="translate(0 60)">
        <ellipse cx="347" cy="34" rx="72" ry="46" fill={`url(#${sunlight})`} />
        <circle cx="347" cy="34" r="14" fill="#fff7d2" />
        <path className="scene-clouds" fill="#fff3ce" opacity=".6" d="M108 32l30-3q15-11 26-1q11-4 23 3ZM342 23l23-3q13-9 29 0l36 3Z" />
        <path fill="#415570" opacity=".65" d="M0 36Q63 25 135 43T229 46L335 57Q438 28 560 38V65H0Z" />
        <AngkorWat id={temple} />
        <path fill={`url(#${lake})`} d="M0 64H560V98H0Z" />
        <use href={`#${temple}`} transform="translate(0 92.8) scale(1 -.45)" opacity=".52" />
        <ellipse cx="347" cy="78" rx="35" ry="18" fill={`url(#${sunlight})`} opacity=".63" />
        <path fill={`url(#${ripples})`} d="M0 65H560V91H0Z" />
        <path className="scene-tide" stroke="#fff4c6" d="M326 68h30m-23 4h14m-25 4h34m-20 3h12M168 69h38m5 7h49m108-4h26" />
        <path className="scene-tide" stroke="#ffd583" style={{ animationDelay: '-3s' }}
          d="M211 67h25m39 2h18m-50 3h25m33 4h8m20-6h22m-85 8h30M246 82h13m15 4h17m-8-5h25m-70 6h13" />
        {[0, 560].map(edge => (
          <g key={edge} transform={`translate(${edge} 0) scale(${edge ? -1 : 1} 1)`}>
            <path fill="light-dark(#23483e,#132b38)" d="M0 47Q105 42 135 61T187 74Q169 78 199 83T238 98H0Z" />
            <path fill="light-dark(#3d6239,#1c3832)" d="M90 72Q97 64 106 68Q111 60 118 68T138 67L164 73L142 71L127 75Z" />
            {Array.from({ length: 24 }, (_, i) => (
              <ellipse key={i} cx={179 + (i * 17 + edge) % 65} cy={68 + (i * 13 + edge) % 22}
                rx={1.3 + (i % 4)} ry=".9" fill={['#486643', '#77854a', '#344d39', '#959146'][i % 4]} />
            ))}
            <g transform="translate(110 31) scale(.84)"><SugarPalm /></g>
            <g transform={edge ? 'translate(166 29) scale(.52 .67)' : 'translate(175 22) scale(.55 .8)'}><SugarPalm /></g>
          </g>
        ))}
      </g>
    </>
  )
}
