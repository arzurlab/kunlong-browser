import { useId } from 'react'
import { AngkorLandscape } from './NewYearScenes'
import logo from '@/assets/krongdevs-logo.png'
import './wild-scene.css'

function Planet() {
  const id = useId()
  return (
    <g className="scene-float">
      <radialGradient id={id} cx=".28" cy=".21" r=".8">
        <stop stopColor="#fff8e2" />
        <stop offset=".28" stopColor="#f6b1e9" />
        <stop offset=".7" stopColor="#975ee5" />
        <stop offset=".96" stopColor="#422372" />
        <stop offset="1" stopColor="#c5a9ff" />
      </radialGradient>
      <g transform="translate(311 48) rotate(-19)" fill="none">
        <ellipse rx="71" ry="11" stroke="#dacdff" strokeWidth="3" />
        <ellipse rx="78" ry="14" stroke="#ffe1ef" opacity=".65" />
        <circle r="31" fill={`url(#${id})`} />
        <path d="M-29-10Q-8-3 28-13M-31-4Q-4 3 30-8M-24 19Q7 24 26 17" stroke="#ffd2e7" opacity=".3" strokeWidth="3" />
        <path d="M-71 0a71 11 0 0 0 142 0" stroke="#fff1d8" strokeWidth="3" />
        <path d="M-78 0a78 14 0 0 0 156 0" stroke="#ffe1ef" />
        <circle cx="-52" cy="9" r="5" fill="#ffe3a7" />
      </g>
      <circle cx="199" cy="40" r="8" fill={`url(#${id})`} />
    </g>
  )
}

export function KrongDevs() {
  const fade = useId()
  const grid = useId()
  const mark = useId()
  const slate = 'light-dark(#f8fafc,#070b14)'
  const amber = 'light-dark(#b45309,#fbbf24)'
  return (
    <>
      <defs>
        <linearGradient id={fade}>
          <stop offset=".08" stopColor={slate} />
          <stop offset=".33" stopColor={slate} stopOpacity=".96" />
          <stop offset=".6" stopColor={slate} stopOpacity=".05" />
          <stop offset="1" stopColor={slate} stopOpacity=".16" />
        </linearGradient>
        <pattern id={grid} width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M0 18V0H18" fill="none" stroke={amber} strokeOpacity=".16" />
        </pattern>
        <clipPath id={mark}><rect x="28" y="39" width="50" height="50" rx="12" /></clipPath>
      </defs>
      <g transform="translate(99 -30)"><AngkorLandscape /></g>
      <rect width="560" height="128" fill={`url(#${fade})`} />
      <rect width="270" height="128" fill={`url(#${grid})`} />
      <image href={logo} x="28" y="39" width="50" height="50" clipPath={`url(#${mark})`} />
      <rect x="28" y="39" width="50" height="50" rx="12" fill="none" stroke={amber} strokeOpacity=".5" />
      <g fontFamily="system-ui" fontWeight="700">
        <text x="90" y="67" fontSize="32" letterSpacing="-1.2" fill="light-dark(#0f172a,#f8fafc)">
          krong<tspan fill={amber}>devs</tspan>
        </text>
        <text x="92" y="85" fontSize="9" letterSpacing="3" fill={amber}>TEAM EDITION</text>
      </g>
      <g stroke={amber} fill="none" opacity=".8">
        <path d="M28 24H155L165 14H213M28 104H101L111 114H182" strokeOpacity=".48" />
        <circle className="scene-glint" cx="216" cy="14" r="3" />
        <circle className="scene-glint" style={{animationDelay: '-2s'}} cx="185" cy="114" r="3" />
      </g>
    </>
  )
}

export function WildScene({theme}: {theme: 'founder' | 'midnight-galaxy'}) {
  const id = useId()
  const galaxy = theme === 'midnight-galaxy'
  const founder = theme === 'founder'
  const sky = galaxy ? ['#100e40','#543c9c','#ec94cb'] : ['#144662','#ea865c','#ffeb99']
  const ink = galaxy ? '#100f37' : '#082938'
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          {sky.map((color,i) => <stop key={color} offset={i/2} stopColor={color} />)}
        </linearGradient>
        <radialGradient id={id+'-glow'}>
          <stop stopColor="#fffbd5" />
          <stop offset="1" stopColor={sky[2]} stopOpacity="0" />
        </radialGradient>
        <g id={id+'-pine'}>
          <path d="M0 0V-30" stroke="currentColor" strokeWidth="1.5" />
          <path fill="currentColor" d="M0-36L-6-23L-3-24L-9-15L-4-16L-12-6L-4-8L-14-1L0-4L12-1L5-8L11-6L4-16L9-14L3-24L6-23Z" />
        </g>
      </defs>
      <rect width="560" height="94" fill={`url(#${id})`} />
      <ellipse cx="293" cy="71" rx="139" ry="70" opacity=".7" fill={`url(#${id}-glow)`} />
      {galaxy && <path className="scene-drift" fill="#73dcff" opacity=".22" d="M-50 15Q140 117 319 20T610 11Q507-14 337 33T-50 15" />}
      {Array.from({length: galaxy ? 90 : 29}, (_,i) => (
        <circle key={i} className="scene-glint" style={{animationDelay:`-${i*.47}s`}}
          cx={(i*161)%559} cy={(i*i*23)%73} r={i%7 ? .75 : 1.65} fill="#fffadc" />
      ))}
      {galaxy ? <Planet /> : <circle cx="286" cy="61" r="24" fill="#fff8ce" />}
      {galaxy && [166,416].map((x,i) => <path key={x} className="scene-meteor scene-motion-only" style={{animationDelay:`-${i*3.5}s`}} stroke="#fff" d={`M${x} 20l36-18`} />)}
      <path fill={ink} opacity=".4" d="M0 38L79 63L127 39L212 75L239 65L292 86L365 54L397 69L485 26L560 63V96H0Z" />
      <path fill={ink} opacity=".74" d="M0 56L104 32L122 49L142 47L205 82L223 79L263 95H0ZM315 94L384 71L405 77L474 37L505 47L560 24V96Z" />
      <path fill="#fff8d6" opacity=".8" d="M68 40L104 32L122 49L142 47L164 59L141 52L134 58L105 40L96 48L98 39ZM439 57L474 37L505 47L476 43L466 54L467 47Z" />
      <path className="scene-clouds" opacity=".46" fill="#fff4dc" d="M35 67q50-10 83-3q28-14 81 4ZM346 53q45-12 62-6q29-7 89 6Z" />
      <path transform="translate(0 128) scale(1 -1)" fill={`url(#${id})`} d="M0 0H560V36H0Z" />
      <ellipse cx="286" cy="100" rx="78" ry="22" opacity=".56" fill={`url(#${id}-glow)`} />
      {Array.from({length: 22}, (_,i) => <path key={i} className="scene-tide" style={{animationDelay:`-${i*.73}s`}} stroke="#fff5c7" opacity=".7" d={`M${235+i*37%91} ${94+i*7%32}h${5+i%19}`} />)}
      {[0,560].map(x => <g key={x} color={ink} transform={`translate(${x} 0) scale(${x?-1:1} 1)`}>
        <path fill={ink} d="M0 64Q73 77 119 94T207 114L188 118L235 128H0Z" />
        {Array.from({length: 18}, (_,i) => <use key={i} href={`#${id}-pine`} transform={`translate(${i*10} ${84+i*1.85}) scale(${(1.5-i*.067)*(1+i*7%5*.18)})`} />)}
      </g>)}
      {founder && <>
        <g className="scene-drift" fill={ink}>
          {[182,211,225,361,390].map((x,i) => <path key={x} d={`M${x} ${30+i*17%26}q9-1 11 4q5-7 12-6q-9 4-12 10q-3-6-11-8`} />)}
        </g>
        <g transform="translate(286 59)">
          <circle className="scene-glint" r="29" fill="none" stroke="#fff8c9" />
          <path fill="#98532d" d="M-15-7L-7-1L0-12L7-1L15-7L11 6H-11ZM-11 8H11V11H-11Z" />
          <path fill="#fff4be" d="M0-5L3 0L0 4L-3 0Z" />
        </g>
      </>}
    </>
  )
}
