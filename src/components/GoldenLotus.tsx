import { AngkorWat } from './NewYearScenes'
import { useId } from 'react'

export function GoldenLotus() {
  const id = useId()
  const paint = (name: string) => `url(#${id}-${name})`
  return (
    <>
      <defs>
        <radialGradient id={`${id}-sky`} cx="62%" cy="68%" r="65%" gradientTransform="translate(-1.24 0) scale(3 1)">
          <stop stopColor="light-dark(#fff1bd,#ffdf97)" />
          <stop offset=".32" stopColor="light-dark(#ffdb96,#ae8151)" />
          <stop offset="1" stopColor="light-dark(#a0dcd8,#0c4245)" />
        </radialGradient>
        <linearGradient id={`${id}-water`} x2="0" y2="1">
          <stop stopColor="light-dark(#9cdccc,#54928a)" />
          <stop offset="1" stopColor="light-dark(#36958b,#082f32)" />
        </linearGradient>
        <linearGradient id={`${id}-petal`} x2=".25" y2="1">
          <stop stopColor="#fffde1" />
          <stop offset=".5" stopColor="light-dark(#ffb521,#ffcf57)" />
          <stop offset="1" stopColor="light-dark(#a34308,#ba5715)" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="#fff7ac" />
          <stop offset="1" stopColor="#ffbf36" stopOpacity="0" />
        </radialGradient>
        <g id={`${id}-bloom`}>
          <path fill="light-dark(#207963,#165348)" stroke="#70af85" d="M-40 1Q-31-6 28-4Q56 1 19 5L5 1L10 6Q-36 8-40 1Z" />
          {[[-50, .92], [50, .92], [-23, .99], [23, .99], [0, 1.12], [-73, 1], [73, 1], [-40, .77], [40, .77], [0, .57]].map(([angle, scale], i) => (
            <g key={i} transform={`rotate(${angle}) scale(${scale})`}>
              <path fill={paint('petal')} stroke="#fff2aa" strokeWidth=".65" d="M0 0C-14-8-7-21 0-31C3-22 16-12 0 0Z" />
              <path fill="#fff4b4" opacity=".5" d="M0-30Q-5-14 0-3Q-2-18 0-30Z" />
            </g>
          ))}
        </g>
      </defs>
      <path fill={paint('sky')} d="M0 0H560V48H0Z" />
      <circle cx="347" cy="29" r="28" fill={paint('glow')} />
      <circle cx="347" cy="29" r="12" fill="#fffbd7" />
      <path className="scene-clouds" fill="#fff4da" opacity=".36" d="M105 21Q147 16 171 20L235 22ZM315 26L389 23L426 26Z" />
      <path fill="light-dark(#589e97,#386b67)" opacity=".56" d="M0 40L109 11L161 30L203 19L231 32L262 27L330 44L382 32L406 34L458 12L560 37V48H0Z" />
      <path fill="light-dark(#418b78,#174b45)" d="M0 8Q70 11 106 28T201 39L245 47H0ZM560 7Q509 8 465 31T367 47H560Z" />
      <g transform="translate(137 14) scale(.51)" opacity=".85"><AngkorWat id={id + '-temple'} /></g>
      <path fill={paint('water')} d="M0 46H560V88H0Z" />
      <ellipse cx="347" cy="57" rx="49" ry="21" fill={paint('glow')} opacity=".6" />
      <g stroke="#fff1ae" strokeLinecap="round">
        {[18, 27, 13, 31, 21, 11, 26, 8, 14].map((width, i) => (
          <path key={i} className="scene-tide" style={{ animationDelay: `-${i * 3.7}s` }}
            d={`M${347 - width / 2} ${48 + i * 3}h${width}`} strokeWidth={i % 2 ? 1 : 2} />
        ))}
      </g>
      {[[112, 57, .45], [450, 57, .54], [182, 71, .72], [390, 75, .39], [275, 65, 1.35]].map(([x, y, scale], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
          <ellipse className="lotus-ripple" style={{ animationDelay: `-${i * 1.6}s` }}
            cy="3" rx="52" ry="7" fill="none" stroke="#ffe695" strokeWidth=".8" />
          <g className="lotus-bob" style={{ animationDelay: `-${i * 1.1}s` }}>
            <use href={`#${id}-bloom`} />
          </g>
        </g>
      ))}
      {[0, 560].map(x => (
        <g key={x} transform={`translate(${x} 0) scale(${x ? -1 : 1} 1)`} fill="light-dark(#206355,#082e2b)">
          <path d="M0 49Q65 55 80 72L169 88H0Z" />
          {[44, 59, 76, 91, 129].map((left, i) => (
            <g key={left} transform={`translate(${left} 83) scale(${1.4 - i * .22})`}>
              <path className="scene-stem" style={{ animationDelay: `-${i}s` }} d="M0 0Q-5-32-19-40Q-5-34 2-17Q2-42 11-53Q4-33 6-16Q12-29 24-31Q12-22 9 0Z" />
            </g>
          ))}
        </g>
      ))}
      <g className="scene-fireflies">
        {Array.from({ length: 15 }, (_, i) => (
          <g key={i} className="scene-glint" style={{ animationDelay: `-${i * 1.7}s` }}>
            <circle cx={81 + i * 28} cy={16 + (i * 31) % 44} r="5" fill={paint('glow')} />
            <circle cx={81 + i * 28} cy={16 + (i * 31) % 44} r="1" fill="light-dark(#c87704,#fff8ab)" />
          </g>
        ))}
      </g>
    </>
  )
}
