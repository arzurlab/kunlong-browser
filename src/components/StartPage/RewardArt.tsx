import { memo, useId } from 'react'
import { Award, Compass, Crown, Flame, Flower2, Gem, Orbit, ShieldCheck, Snowflake } from 'lucide-react'
import { badges, type BadgeId, type WallpaperId } from '@shared/startPageRewards'
import krongDevsLogo from '@/assets/krongdevs-logo.png'
import angkorWallpaper from '@/assets/wallpapers/angkor.jpg'

const emblems: Record<BadgeId, { Icon?: typeof Crown; color: string; ink: string }> = {
  vip: { Icon: Crown, color: '#ffca50', ink: '#522708' },
  pioneer: { Icon: Compass, color: '#ff9669', ink: '#531e11' },
  stargazer: { Icon: Orbit, color: '#b5a1ff', ink: '#2a145a' },
  jade: { Icon: Gem, color: '#48dfb0', ink: '#073c37' },
  phoenix: { Icon: Flame, color: '#ff6b57', ink: '#4a0f08' },
  frost: { Icon: Snowflake, color: '#72e0ff', ink: '#083447' },
  lotus: { Icon: Flower2, color: '#ff9ec9', ink: '#4a102e' },
  sentinel: { Icon: ShieldCheck, color: '#c7d7ff', ink: '#132248' },
  og: { Icon: Award, color: '#18181b', ink: '#f5e1a4' },
  founder: { Icon: Crown, color: '#13100d', ink: '#e8b86d' },
  krongdev: { color: '#0f172a', ink: '#ffbf24' }
}

const obsidianBadges = new Set<BadgeId>(['og', 'founder', 'krongdev'])

export function RewardBadge({ badge }: { badge: BadgeId }) {
  const { Icon, color, ink } = emblems[badge]
  const dark = obsidianBadges.has(badge)
  return (
    <span title={badges[badge] + ' badge'} className="reward-badge inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wider"
      style={{
        color: ink,
        backgroundImage: `linear-gradient(115deg, ${color} 25%, ${dark ? (badge === 'krongdev' ? '#24324a' : '#2f271e') : '#fff'} 45%, ${color} 64%)`,
        boxShadow: dark ? `inset 0 0 0 1px ${badge === 'founder' ? 'rgba(232, 184, 109, 0.5)' : badge === 'og' ? 'rgba(245, 225, 164, 0.45)' : 'rgba(255, 191, 36, 0.45)'}` : undefined
      }}>
      {Icon ? <Icon size={13} aria-hidden /> : <img src={krongDevsLogo} alt="" aria-hidden className="size-3.5 rounded-sm" />}
      {badges[badge]}
    </span>
  )
}

const palettes = {
  polar: ['#090d38', '#214380', '#72f4d4', '#073352', '#181234'],
  mekong: ['#563773', '#ff725e', '#ffdb81', '#98395c', '#251934'],
  sakura: ['#271747', '#994888', '#ffb7bb', '#53305d', '#241635']
}

function Riverbank() {
  return (
    <>
      <path d="M0 224Q50 224 82 249T202 273L136 280Q213 300 285 360H0Z" />
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(${42+i*34} ${245+i*12}) rotate(${i*12-7}) scale(${[.75,1,.56][i]})`}>
          <path d="M-6 0Q9-81 0-162Q17-95 5 0Z" />
          <g transform="translate(0 -162)">
            {[-118,-81,-45,-9,25,57,98,134].map(a => (
              <path key={a} transform={`rotate(${a})`} d="M0 0Q-12-41 8-57L6-40L13-48L10-32L16-37L12-18L18-21Q16-10 0 0Z" />
            ))}
          </g>
        </g>
      ))}
      <g transform="translate(405 252)">
        <path d="M-79-13Q-28 4 66-7L85-16L73-4L54 4H-50Q-72 2-79-13M-43-11L-32-24H17L36-11Z" />
        <path stroke="currentColor" strokeWidth="3" d="M-34-13V0M26-13V0M46-21L67 8M45-19L41-5" />
        <circle cx="46" cy="-24" r="4" />
      </g>
      <path d="M640 201Q560 214 530 227L640 223ZM640 287Q575 309 554 336L432 360H640Z" />
    </>
  )
}

function BlossomBranch() {
  return (
    <>
      <path d="M0 0H54Q91 46 199 53L283 27L211 59L253 100L194 67Q101 69 54 40L98 121L32 59L0 54Z" />
      {[[46,49],[87,104],[114,55],[162,63],[215,55],[247,91],[271,31],[16,87]].map(([x,y],i) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${i*43})`}>
          {[[0,0],[17,-8],[-10,17],[7,11]].map(([dx,dy],j) => (
            <g key={j} transform={`translate(${dx} ${dy}) scale(${1-j*.14})`} fill={['#ffb3c8','#ffddd3','#f778a5','#ff99ba'][j]}>
              {[0,72,144,216,288].map(a => <ellipse key={a} transform={`rotate(${a})`} cy="-7" rx="5" ry="8" />)}
              <circle r="3" fill="#ffda85" />
            </g>
          ))}
        </g>
      ))}
      <path d="M0 271Q55 292 95 338L232 360H0ZM640 260Q510 286 485 338L352 360H640Z" />
      <g transform="translate(532 305)">
        <path d="M-38 0V-6H-29V-29H-43L-16-41H-33L-12-55H-23L0-80L23-55H12L33-41H16L43-29H29V-6H38V0Z" />
        <path d="M-18-20v12M-6-20v12M6-20v12M18-20v12" stroke="#ffb966" strokeWidth="6" />
      </g>
    </>
  )
}

export const WallpaperArt = memo(function WallpaperArt({ id }: { id: WallpaperId }) {
  const key = useId()
  if (id === 'angkor') return (
    <img src={angkorWallpaper} alt="" className="size-full object-cover" draggable={false} />
  )
  const [top, middle, horizon, distant, ink] = palettes[id]
  const polar = id === 'polar'
  const sunset = id === 'mekong'
  const sunX = sunset ? 313 : 392
  return (
    <svg className="size-full" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={key} x2="0" y2="1">
          {[top,middle,horizon,middle,top].map((color,i) => <stop key={i} offset={[0,.38,.59,.79,1][i]} stopColor={color} />)}
        </linearGradient>
        <linearGradient id={key+'-sky'} x2=".24" y2="1">
          <stop stopColor="#735bee" stopOpacity="0" />
          <stop offset=".67" stopColor="#43ffed" stopOpacity=".22" />
          <stop offset="1" stopColor="#a3ffc1" />
        </linearGradient>
        <radialGradient id={key+'-halo'}>
          <stop stopColor="#fff8cd" />
          <stop offset="1" stopColor={horizon} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${key})`} />
      {polar ? (
        <g fill={`url(#${key}-sky)`}>
          <path d="M-60-50H730V33Q511 12 415 112T297 84Q279 3 0 122Z" />
          <path opacity=".66" d="M-70-30H700V87Q551 12 390 133T265 99Q251 53 0 172Z" />
        </g>
      ) : (
        <>
          <circle cx={sunX} cy={sunset ? 163 : 118} r="119" fill={`url(#${key}-halo)`} />
          <circle cx={sunX} cy={sunset ? 163 : 118} r={sunset ? 39 : 50} fill="#fff5da" />
          <path fill="#ffdfdf" opacity=".43" d="M112 135Q210 120 293 131L333 135ZM327 157Q397 150 445 155L528 158ZM452 83Q520 71 601 84Z" />
        </>
      )}
      {!sunset && Array.from({length: 84},(_,i) => (
        <circle key={i} cx={i*181%639} cy={i*i*31%177} r={i%7 ? .75 : 1.7} fill="#fffde7" />
      ))}
      <path fill={distant} opacity=".75" d={sunset
        ? 'M0 166Q127 145 239 196L276 208L417 199Q498 158 640 173V213H0Z'
        : 'M0 169L96 95L134 119L153 112L221 179L286 135L361 190L421 165L473 182L538 117L640 175V213H0Z'} />
      <path fill={ink} opacity=".74" d="M0 153Q118 178 196 208L264 216H0ZM640 147Q557 165 502 203L425 216H640Z" />
      <ellipse cx={sunX} cy="229" rx="67" ry="95" fill={`url(#${key}-halo)`} opacity=".6" />
      {Array.from({length: 42},(_,i) => (
        <path key={i} d={`M${sunX - 47 + i*43%81} ${218+i*3}h${9+i*13%40}`} stroke={horizon} opacity=".68" strokeWidth={1+i%3} />
      ))}
      <g fill={ink} color={ink}>
        {sunset ? <Riverbank /> : polar ? [0,640].map(x => (
          <g key={x} transform={`translate(${x} 0) scale(${x ? -1 : 1} 1)`}>
            <path d="M0 206Q94 242 151 310L258 360H0Z" />
            {Array.from({length: 13},(_,i) => <path key={i} transform={`translate(${i*15} ${243+i*9}) scale(${(1.45-i*.085)*(1+i%3*.22)})`}
              d="M0-94L-14-58L-7-61L-21-37L-12-40L-29-9L-3-16V0H3V-16L29-9L12-40L21-37L7-61L14-58Z" />)}
          </g>
        )) : <BlossomBranch />}
      </g>
    </svg>
  )
})

