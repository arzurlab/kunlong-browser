import { useId } from 'react'
import { Gradient, scatter } from './Seasons'
import { useFallingPoints } from './useFallingPoints'

type Terrain = 'lake' | 'coast' | 'river' | 'desert' | 'meadow' | 'alpine'
interface Landscape {
  terrain: Terrain
  sky: string
  twilight: string
  horizon: string
  ridge: string
  near: string
  sun: number
}

function palette(
  terrain: Terrain,
  sky: string,
  twilight: string,
  horizon: string,
  ridge: string,
  near: string,
  sun: number
): Landscape {
  return { terrain, sky, twilight, horizon, ridge, near, sun }
}

const blue = palette('alpine', '#72c7f2', '#15295c', '#ffdfab', '#4873a6', '#153964', 327)
const landscapes: Record<string, Landscape> = {
  'kunlong-blue': blue,
  christmas: palette('alpine', '#a3dcd7', '#0e3539', '#ffe3a5', '#448882', '#123e39', 350),
  'new-year': palette('lake', '#90a6de', '#0a0f36', '#ffa879', '#594985', '#211844', 360),
  'claude-code': palette('desert', '#9bc5d2', '#4d2e40', '#ffdb98', '#cc6638', '#762e21', 229),
  chatgpt: palette('river', '#8ad3dc', '#12433f', '#ffebaf', '#388c74', '#104e42', 315),
  gemini: palette('lake', '#88bdfb', '#171245', '#fdacce', '#6451ae', '#222368', 385),
  'one-dark': palette('alpine', '#adc9d7', '#182035', '#daac9c', '#586a8c', '#1e3448', 205),
  dracula: palette('lake', '#c39ae6', '#201135', '#ff7096', '#733988', '#2c1748', 290),
  'tokyo-night': palette('lake', '#9eb4ff', '#161540', '#fc97ad', '#565398', '#252552', 370),
  github: palette('river', '#9ecdf7', '#15283f', '#ffedb9', '#558296', '#193d56', 211),
  nord: palette('alpine', '#a8d3e6', '#192c4a', '#a4ecdc', '#6186a2', '#233e59', 254),
  'monokai-pro': palette('coast', '#f8978d', '#552052', '#ffd867', '#aa4964', '#442139', 310),
  catppuccin: palette('meadow', '#b6bcf5', '#443270', '#ffc5ce', '#a472b7', '#462e60', 201),
  graphite: palette('alpine', '#c3cbd1', '#242629', '#e7e5d8', '#727d84', '#303639', 294),
  cyberpunk: palette('lake', '#8e99fc', '#120b37', '#ff549c', '#7634ac', '#210c53', 261),
  midnight: palette('coast', '#80b1de', '#070f30', '#829ade', '#26518c', '#10264a', 347),
  orchid: palette('meadow', '#d4b9fd', '#462070', '#ffb2c7', '#974d99', '#52275c', 256),
  lagoon: palette('coast', '#75ddee', '#09556a', '#fff4b9', '#219391', '#054753', 360),
  forest: palette('river', '#9ccda8', '#1a413e', '#fadd81', '#56834a', '#163f2f', 265),
  copper: palette('desert', '#e7a076', '#50263b', '#ffcf80', '#b05135', '#642620', 345),
  sakura: palette('meadow', '#ffc7dc', '#67294c', '#ffe1ba', '#c86b8c', '#6b3058', 306)
}

const water = scatter(
  116,
  (_, r) => `M${Math.floor(r() * 560)} ${Math.floor(56 + r() * 31)}h${1 + Math.floor(r() * 20)}`
)
const glints = scatter(48, (_, r) => {
  const y = Math.floor(r() * 28)
  return `M${Math.floor((r() - 0.5) * (y + 10) - 4)} ${56 + y}h${1 + Math.floor(r() * 9)}`
})
const grass = scatter(
  185,
  (_, r) =>
    `M${Math.floor(r() * 560)} ${Math.floor(67 + r() * 21)}l${Math.floor(r() * 7 - 3)} -${Math.ceil(1 + r() * 5)}`
)
const stars = scatter(68, (_, r) => `M${Math.floor(r() * 560)} ${Math.floor(r() * 43)}h.6`)

// A fixed terrain profile also serves as the reflection in the lake.
function ridge(seed: number, height: number) {
  const line = scatter(141, (i, r) => {
    const x = i * 4
    const slope =
      Math.sin(i * 0.093 + seed) * 0.38 +
      Math.cos(i * 0.24 - seed) * 0.16 +
      Math.sin(i * 0.47 + seed) * 0.11
    const y = 55 - height * (0.8 + slope + (r() - 0.5) * 0.17) * (0.44 + Math.abs(x - 280) / 300)
    return `L${x} ${Math.min(55, Math.round(y))}`
  })
  return 'M0 55 ' + line + 'V55Z'
}

function Pines({ color, snow }: { color: string; snow: boolean }) {
  return (
    <g fill={color}>
      {Array.from({ length: 24 }, (_, i) => {
        const side = i % 2 === 0 ? 1 : -1
        const distance = 115 + ((i * 71) % 163)
        const scale = (distance / 260) * (0.42 + ((i * 13) % 9) * 0.09)
        return (
          <g
            key={i}
            transform={`translate(${280 + side * distance} ${92 - distance * 0.1}) scale(${scale})`}
          >
            <path d="M0-61L-8-42L-4-44L-13-31L-7-33L-18-19L-10-21L-21-7L-5-10L-2-10V0H2V-10L19-6L11-17L16-17L6-32L13-29L4-44L8-41Z" />
            {snow && (
              <path fill="#e7f6ff" d="M0-61L-7-43L0-49L7-43ZM-4-42L-11-32L1-37L11-32L5-41L0-39Z" />
            )}
          </g>
        )
      })}
    </g>
  )
}

function RidgeDetail({ theme, p }: { theme: string; p: Landscape }) {
  if (p.terrain === 'alpine') {
    return (
      <g transform={p.sun < 280 ? 'translate(560 0) scale(-1 1)' : undefined}>
        <path fill={p.ridge} d="M37 55L113 24L131 31L177 10L209 29L230 23L290 55Z" />
        <path fill={p.near} opacity=".48" d="M37 55L113 24L94 42L177 10L150 44L196 36L230 23L198 55Z" />
        <path fill="#f6fbff" d="M74 40L113 24L131 31L115 29L106 36L108 31ZM131 31L177 10L205 27L180 18L184 25L173 18L154 33L158 24ZM210 30L230 23L251 34L228 28L218 36L220 29Z" />
      </g>
    )
  }
  if (theme === 'tokyo-night') {
    return (
      <g transform="translate(58 0)">
        <path fill={p.ridge} d="M52 55Q144 41 190 15L207 15Q251 40 337 55Z" />
        <path
          fill="#fff"
          opacity=".86"
          d="M147 34L190 15H207L241 32L211 23L215 30L200 21L184 31L189 23Z"
        />
        <path fill={p.near} opacity=".36" d="M52 55Q144 41 190 15L152 42L174 36L156 55Z" />
      </g>
    )
  }
  if (p.terrain === 'desert' && theme !== 'copper')
    return (
      <g fill={p.ridge}>
        <path d="M0 58L89 41L103 20L149 21L154 36L172 43L180 56ZM303 56L341 41L348 28H365L371 42L390 54L409 47L418 21H467L472 38L560 53V59Z" />
        <path
          fill={p.near}
          opacity=".45"
          d="M103 20L117 21L109 41L143 54H48L96 39ZM418 21H445L432 40L478 56H372L412 43Z"
        />
      </g>
    )
  return null
}

function Ground({ id, p }: { id: string; p: Landscape }) {
  if (p.terrain === 'river' || p.terrain === 'meadow')
    return (
      <>
        <path fill={`url(#${id}-ground)`} d="M0 42Q142 65 280 54T560 41V88H0Z" />
        {p.terrain === 'river' && (
          <>
            <path
              fill={`url(#${id}-water)`}
              d="M279 53C157 59 268 60 327 63S374 79 270 88H161C279 72 358 71 274 65S204 55 279 53"
            />
            <path
              stroke="#fff2bf"
              className="scene-glint"
              d="M231 58h22m24 4h27m5 6h29m-75 9h42m-80 6h30"
            />
          </>
        )}
        <path stroke="#ffedb4" opacity=".45" d={grass} />
        {p.terrain === 'meadow' && (
          <path
            stroke="#ffe3f2"
            strokeLinecap="round"
            strokeWidth="2.6"
            d={grass}
            opacity=".55"
            transform="translate(30 15) scale(.9 .8)"
          />
        )}
      </>
    )
  if (p.terrain === 'desert')
    return (
      <>
        <path fill={`url(#${id}-ground)`} d="M0 38Q126 37 295 54T560 39V90H0Z" />
        <path fill={p.horizon} opacity=".68" d="M0 67Q99 81 199 60T382 59Q261 49 211 88H0Z" />
        <path fill={p.near} opacity=".64" d="M109 88Q233 73 348 61T560 62V88Z" />
        <path fill={p.ridge} d="M243 88Q356 66 391 62Q355 70 330 88Z" />
        <path
          className="scene-drift"
          d="M92 57q46 4 78 0m138 8q54-10 120-7M63 68l68 5"
          fill="none"
          stroke="#ffdfac"
          opacity=".6"
        />
      </>
    )
  return (
    <>
      <rect y="55" width="560" height="33" fill={`url(#${id}-water)`} />
      <use
        href={`#${id}-shore`}
        transform="translate(0 85.25) scale(1 -.55)"
        fill={p.ridge}
        opacity=".42"
      />
      <path className="scene-tide" stroke="#fff" opacity=".28" strokeWidth=".8" d={water} />
      <path
        className="scene-glint"
        stroke="#fff1c7"
        strokeWidth="1.2"
        d={glints}
        transform={`translate(${p.sun} 0)`}
      />
      {p.terrain === 'coast' && (
        <path
          className="scene-foam"
          fill="none"
          stroke="#fff"
          opacity=".65"
          d="M0 65q44-6 95 3t89 0m167 10q40-4 68-2t122-7"
        />
      )}
    </>
  )
}

function Meteor() {
  const [{ x, animationDelay, animationDuration }] = useFallingPoints(1)
  return (
    <path
      className="scene-meteor"
      stroke="#fff"
      d={`M${140 + x * 0.65} 5l-40 18`}
      style={{ animationDelay, animationDuration }}
    />
  )
}

export function Landscape({ theme }: { theme: string }) {
  const id = useId()
  const p = landscapes[theme] ?? blue
  const { terrain, near, ridge: rock, horizon, sun } = p
  const desert = terrain === 'desert'
  const forest = terrain === 'alpine' || terrain === 'river' || theme === 'dracula'
  const aurora = ['gemini', 'cyberpunk', 'nord'].includes(theme)
  const seed = theme.split('').reduce((sum, c) => sum + c.charCodeAt(0), 0)
  const blueHour = theme === 'midnight' || theme === 'new-year' || theme === 'dracula'
  const y = blueHour ? 23 : 32
  return (
    <>
      <defs>
        <Gradient id={id} colors={[`light-dark(${p.sky},${p.twilight})`, horizon]} />
        <Gradient id={id + '-ground'} colors={[desert ? horizon : rock, desert ? rock : near]} />
        <Gradient id={id + '-water'} colors={[horizon, rock, near]} />
        <radialGradient id={id + '-halo'}>
          <stop stopColor="#ffffeb" stopOpacity=".93" />
          <stop offset=".3" stopColor={horizon} stopOpacity=".62" />
          <stop offset="1" stopColor={horizon} stopOpacity="0" />
        </radialGradient>
        <path id={id + '-shore'} d={ridge(seed, terrain === 'coast' ? 7 : 14)} />
      </defs>
      <rect width="560" height="56" fill={`url(#${id})`} />
      <ellipse cx={sun} cy={y} rx="98" ry="53" fill={`url(#${id}-halo)`} />
      <circle
        cx={sun}
        cy={y}
        r={theme === 'dracula' ? 14 : 9}
        fill={theme === 'dracula' ? '#ff526c' : '#fffee4'}
      />
      <path
        d={stars}
        className="scene-glint"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth="1.3"
      />
      {aurora ? (
        <g className="scene-drift" fill="none">
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              d={`M-40 22Q98 ${-23 + i * 6} 221 27T415 14T610 29`}
              stroke={i < 5 ? '#55ffd6' : '#bca1ff'}
              strokeWidth="4"
              opacity=".2"
            />
          ))}
        </g>
      ) : (
        <path
          className="scene-clouds"
          opacity=".34"
          fill="#fff"
          d="M14 21L74 18Q92 11 113 16Q131 15 147 20L180 22ZM306 18L365 14Q388 10 406 16L476 19ZM113 31L244 29L178 33Z"
        />
      )}
      <path fill={rock} opacity=".52" d={ridge(seed + 11, terrain === 'coast' ? 12 : 25)} />
      <RidgeDetail theme={theme} p={p} />
      <use href={`#${id}-shore`} fill={rock} opacity=".86" />
      <Ground id={id} p={p} />
      <path fill={near} d="M0 44Q54 45 96 65T186 88H0ZM560 52Q502 45 451 69T358 88H560Z" />
      {forest && <Pines color={near} snow={theme === 'christmas' || theme === 'nord'} />}
      {theme === 'christmas' && <path d="M0 62Q277 95 560 58V88H0Z" fill="#edf6ff" />}
      {theme === 'lagoon' && (
        <g className="scene-sail">
          <g className="scene-float" fill="#fffbd9">
            <path d="M258 59H299L293 65H265Z" fill={near} />
            <path d="M280 27V57H262ZM283 33V57H297Z" />
          </g>
        </g>
      )}
      {theme === 'dracula' ? (
        <path
          className="scene-flight"
          fill={near}
          d="M149 24q9-6 15 1q7-7 15-1q-9 0-15 7q-6-7-15-7M185 15q6-3 11 1q6-5 11-1q-7 1-11 6q-4-5-11-6"
        />
      ) : (
        !blueHour &&
        !aurora && (
          <path
            className="scene-flight"
            d="M204 17q5-2 9 2q3-5 8-4m-39 10q6-3 11 2q4-6 10-5m18 3q4-1 7 2q3-5 6-4"
            fill="none"
            stroke={near}
            strokeWidth="1.5"
          />
        )
      )}
      {(blueHour || aurora) && <Meteor />}
      {terrain === 'river' && (
        <path
          className="scene-fireflies"
          d="M72 46h.5M115 56h.5M205 62h.5M350 39h.5M420 63h.5M398 52h.5"
          stroke="#ffea89"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
    </>
  )
}
