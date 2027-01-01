import { memo, useId } from 'react'

function StiltHouse() {
  const roof = useId()
  const bamboo = useId()
  return (
    <g transform="translate(278 0)">
      <linearGradient id={roof} x2="0" y2="1">
        <stop stopColor="#f9cd70" />
        <stop offset=".48" stopColor="#ce8843" />
        <stop offset="1" stopColor="#87431f" />
      </linearGradient>
      <pattern id={bamboo} width="8" height="16" patternUnits="userSpaceOnUse">
        <rect width="8" height="16" fill="#c98645" />
        <path d="M0 0H3V16H0ZM4 0H6V16H4Z" fill="#eeaf60" />
        <path d="M0 5H4M4 12H8" stroke="#884425" />
      </pattern>
      <path d="M5 149V82M50 145V93M125 145V93M170 149V82" stroke="#592b23" strokeWidth="6" />
      <path d="M6 149V82M171 149V82" stroke="#e6a854" strokeWidth="2" />
      <path d="M9 74H166V128H9Z" fill={`url(#${bamboo})`} stroke="#804324" strokeWidth="3" />
      <path d="M0 128H176V134H0Z" fill="#6e3525" stroke="#ffcb78" />
      <path d="M69 128V88H105V128" fill="#703822" stroke="#55261c" strokeWidth="3" />
      <path d="M74 128V93H100V128" fill="light-dark(#492834,#ffbf55)" />
      <path d="M88 92V128" stroke="#73391f" strokeWidth="2" />
      {[24, 123].map(x => (
        <g key={x} transform={`translate(${x} 94)`}>
          <rect width="26" height="22" fill="light-dark(#51352d,#ffe08a)" stroke="#72391b" strokeWidth="3" />
          <path d="M13 0V22M0 10H26" stroke="#7e4725" strokeWidth="2" />
        </g>
      ))}
      <path d="M72 128L65 156M102 128L110 156" stroke="#58291b" strokeWidth="4" />
      <path d="M70 133H104M69 140H106M67 147H108M65 154H110" stroke="#d69754" strokeWidth="4" />
      <path fill="#48211d" opacity=".55" d="M9 84H166V94H9Z" />
      <path fill={`url(#${roof})`} stroke="#774128" strokeWidth="2" d="M11 32H164Q167 62 192 86H-17Q4 66 11 32Z" />
      {Array.from({ length: 69 }, (_, i) => (
        <path key={i} d={`M${12 + i * 2.22} 33Q${8 + i * 2.34} 65 ${-15 + i * 3} ${85 + i * 7 % 6}`}
          stroke={['#73311b', '#ffdd83', '#c37a3c'][i % 3]} opacity=".65" strokeWidth="1.55" fill="none" />
      ))}
      <path d="M8 32H167M-4 73H179" stroke="#773b1f" strokeWidth="3" />
      <path d="M8 30H167M-4 72H179" stroke="#ffdf91" />
    </g>
  )
}

function FlowerCart() {
  const wheel = useId()
  return (
    <g transform="translate(585 119)" stroke="#542922" strokeLinejoin="round">
      <defs>
        <g id={wheel} fill="none">
          <circle r="36" strokeWidth="5" />
          <circle r="33" stroke="#e1a461" strokeWidth="1.5" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d="M0-34V34" transform={`rotate(${i * 22.5})`} strokeWidth="2.6" />
          ))}
          <circle r="7" fill="#cb8042" strokeWidth="3" />
          <circle r="3" fill="#ffce71" />
        </g>
      </defs>
      <use href={`#${wheel}`} transform="translate(53 -7) scale(.92)" />
      <path d="M-50-17Q-27 5 85-4L112-29L80 4H-30Z" fill="#a45427" strokeWidth="4" />
      <path d="M-48-10Q34 6 134-10Q171-15 157-41Q143-55 154-64" fill="none" strokeWidth="5" />
      <path d="M117 33L123-19L139 33" fill="none" strokeWidth="4" />
      <path d="M157-39Q145-56 159-68L156-58L164-62L160-52L169-54Z" fill="#e8a843" strokeWidth="2" />
      <path d="M-20-9Q-29-36 11-29Q28-47 54-25Q90-42 91-11Z" fill="#387143" />
      {Array.from({ length: 29 }, (_, i) => (
        <g key={i} transform={`translate(${-19 + i * 37 % 106} ${-10 - i * 17 % 19})`} stroke="none">
          <circle r={4 + i % 3} fill={['#f63356', '#ffc12d', '#ff8655', '#fff2be'][i % 4]} />
          <circle r="2" fill="#ffe886" />
        </g>
      ))}
      <path d="M-41-7Q13 3 96-7" stroke="#dd8e42" strokeWidth="4" fill="none" />
      <use href={`#${wheel}`} />
    </g>
  )
}

function FestivalGoat({ flower = false }: { flower?: boolean }) {
  const scarf = useId()
  const gold = useId()
  const fur = flower ? '#ffdfaa' : '#fff5db'
  return (
    <g stroke="#783c27" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <pattern id={scarf} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <rect width="8" height="8" fill={flower ? '#dc2148' : '#1767b9'} stroke="none" />
          <path d="M0 2H8M2 0V8" stroke="#fff7cf" strokeOpacity=".64" strokeWidth="3" />
        </pattern>
        <linearGradient id={gold} x2=".3" y2="1">
          <stop stopColor="#fff6a0" />
          <stop offset=".55" stopColor="#f5a323" />
          <stop offset="1" stopColor="#ffe775" />
        </linearGradient>
      </defs>
      <ellipse cx="46" cy="111" rx="38" ry="5" fill="#35192f" opacity=".28" stroke="none" />
      <path fill={fur} d="M19 83Q1 80 6 66Q17 66 22 78Z" />
      <ellipse cx="40" cy="88" rx="30" ry="21" fill={fur} />
      <path fill="#ebad70" stroke="none" d="M11 87Q15 65 33 70Q40 85 25 90T11 87" />
      {[17, 42, 59].map(x => (
        <g key={x} transform={`translate(${x} 91)`}>
          <rect width="12" height="20" rx="5" fill={fur} />
          <path fill="#523038" d="M0 14H12Q16 23 6 22Q-3 22 0 14Z" />
        </g>
      ))}
      <path d="M29 68L38 92L52 82L71 88L75 67Z" fill={`url(#${scarf})`} stroke="#ffcf57" strokeWidth="2" />
      <circle cx="52" cy="84" r="5" fill={`url(#${gold})`} />
      <g className="khmer-goat-head" style={{ animationDelay: flower ? '-3s' : '0s' }}>
        {[-1, 1].map(side => (
          <g key={side} transform={`translate(53 0) scale(${side} 1)`}>
            <path fill="#ba7341" d="M12 33Q15 9 32 13Q24 17 25 35Z" />
            <path d="M17 21L24 24M16 26L24 29" stroke="#ffd487" />
            <path fill={fur} d="M23 39Q35 30 49 37Q44 55 25 51Z" />
            <path fill="#fa9b87" stroke="none" d="M27 43Q34 37 44 39Q38 48 27 48Z" />
          </g>
        ))}
        <path fill={fur} d="M22 52Q21 25 53 24Q84 25 84 52C89 80 17 80 22 52Z" />
        <path fill="#e6a05f" stroke="none" d="M25 42Q31 26 53 25Q68 25 76 35Q62 32 54 43Q48 34 25 42Z" />
        <path fill="#fff7de" d="M47 71L50 80L53 77L56 80L60 71" />
        <ellipse cx="53" cy="63" rx="15" ry="10" fill="#ffe3bf" stroke="none" />
        <path d="M49 59Q53 57 57 59L53 63Z" fill="#782e35" />
        <path d="M53 63V65Q48 69 46 65M53 65Q58 69 60 65" fill="none" />
        {[37, 69].map(x => (
          <g key={x}>
            <ellipse cx={x} cy="60" rx="5" ry="2.5" fill="#ff9381" stroke="none" />
            <g className="khmer-goat-eye" style={{ animationDelay: flower ? '-2s' : '0s' }}>
              <ellipse cx={x} cy="50" rx="6" ry="7.5" fill="#301c26" />
              <circle cx={x + 2} cy="47" r="2.6" fill="white" stroke="none" />
              <circle cx={x - 2} cy="53" r="1.3" fill="#ffa857" stroke="none" />
            </g>
          </g>
        ))}
        <g fill={`url(#${gold})`} stroke="#ad621e" strokeWidth="1">
          <path d={flower ? 'M38 28L44 18H47L46 14H50L53 1L56 14H60L59 18H62L68 28Z' : 'M39 28L38 16L46 21L53 9L60 21L68 16L67 28Z'} />
          <path d="M37 24Q53 19 69 24V30Q53 26 37 30Z" />
          <path d="M53 20L58 26L53 32L48 26Z" fill={flower ? '#e92356' : '#0d9f97'} />
          {flower && [0, 120, 240].map(angle => (
            <path key={angle} transform={`rotate(${angle} 77 36)`} d="M77 36Q69 31 77 25Q85 31 77 36Z" />
          ))}
        </g>
      </g>
    </g>
  )
}

function NumAnsorm() {
  const leaf = useId()
  const cake = useId()
  return (
    <g transform="translate(426 146)" strokeLinejoin="round">
      <title>នំអន្សម</title>
      <defs>
        <linearGradient id={leaf} x2="0" y2="1">
          <stop stopColor="#315321" />
          <stop offset=".32" stopColor="#9db746" />
          <stop offset=".68" stopColor="#507d2a" />
          <stop offset="1" stopColor="#1c401b" />
        </linearGradient>
        <g id={cake}>
          <path d="M-18-7H17Q24-7 24 0T17 7H-18Z" fill={`url(#${leaf})`} stroke="#263d18" />
          <path d="M-18-4H19M-18 3H20" stroke="#365d24" strokeWidth=".65" />
          <path fill="#729132" stroke="#29481f" d="M-18-7Q-25-6-24 2L-21 6L-16 7Q-9 0-18-7Z" />
          <path fill="#476d24" d="M-24 1L-18-6L-15 4Z" />
          <g fill="none" stroke="#fff1c9" strokeWidth="1.15">
            {[-15, -9, -3, 3, 9, 15].map(x => (
              <path key={x} d={`M${x}-7q7 6 1 14`} />
            ))}
            <path d="M-22-5Q-1-3 16-5Q26-13 26-8T16-5" />
          </g>
        </g>
      </defs>
      <ellipse cy="10" rx="37" ry="5" fill="#28192d" opacity=".4" />
      <ellipse rx="37" ry="9" fill="#86411d" stroke="#ffca6d" strokeWidth="2" />
      <use href={`#${cake}`} transform="translate(-12 -7) rotate(-16)" />
      <use href={`#${cake}`} transform="translate(12 -8) rotate(17) scale(-1 1)" />
      <use href={`#${cake}`} transform="translate(1 -18) rotate(-9)" />
      <use href={`#${cake}`} transform="translate(-6 -1) rotate(7)" />
      <path d="M-37 0Q0 13 37 0L30 9Q0 18-30 9Z" fill="#c37b32" stroke="#87421f" />
      <path d="M-33 4Q0 15 33 4" stroke="#ffda81" strokeWidth="4" strokeDasharray="2 2" fill="none" />
      <path d="M-37 0Q0 13 37 0" stroke="#ffdb8a" strokeWidth="2" fill="none" />
    </g>
  )
}

export const KhmerCornerArt = memo(function KhmerCornerArt() {
  return (
    <div aria-hidden="true" className="khmer-corner-art pointer-events-none sticky bottom-0 z-[32] h-0 shrink-0">
      <svg viewBox="256 25 262 138" preserveAspectRatio="xMinYMax meet">
        <StiltHouse />
        <NumAnsorm />
        <g transform="translate(459 95) scale(.54)"><FestivalGoat /></g>
      </svg>
      <svg viewBox="478 25 284 138" preserveAspectRatio="xMaxYMax meet" className="overflow-visible">
        <FlowerCart />
        {/* Both corner SVGs have the same display width but different viewBox widths. */}
        <g transform="translate(532 89) scale(-.585 .585)"><FestivalGoat flower /></g>
      </svg>
    </div>
  )
})
