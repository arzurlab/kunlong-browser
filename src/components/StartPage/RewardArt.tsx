import { memo, useId, type ReactNode } from 'react'
import { Award, Crown } from 'lucide-react'
import { badges, type BadgeId, type WallpaperId } from '@shared/startPageRewards'
import krongDevsLogo from '@/assets/krongdevs-logo.png'
import angkorWallpaper from '@/assets/wallpapers/angkor.jpg'

function BadgeGlyph({ children }: { children: ReactNode }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  )
}

const customIcons: Partial<Record<BadgeId, ReactNode>> = {
  // Kunlong Explorer: compass ring with pointed diamond needle
  pioneer: (
    <BadgeGlyph>
      <circle cx="12" cy="12" r="9" />
      <path fill="currentColor" stroke="none" d="M12 4.5L15 12L12 19.5L9 12Z" />
      <circle cx="12" cy="12" r="1.4" fill="#0c2629" stroke="none" />
    </BadgeGlyph>
  ),
  // Apsara: iconic 3-spire Khmer Apsara headdress with base medallions
  stargazer: (
    <BadgeGlyph>
      {/* Three tall pointed spires matching the photo */}
      <path fill="currentColor" stroke="none" d="M12 1.5L13.5 10.5H10.5Z" />
      <path fill="currentColor" stroke="none" d="M7.8 3.6L9.4 11.2H6.6Z" />
      <path fill="currentColor" stroke="none" d="M16.2 3.6L17.4 11.2H14.6Z" />
      {/* Three circular ornate rosette medallions */}
      <circle cx="12" cy="11.5" r="2.2" fill="currentColor" stroke="#191133" strokeWidth=".9" />
      <circle cx="7.9" cy="12.1" r="1.8" fill="currentColor" stroke="#191133" strokeWidth=".9" />
      <circle cx="16.1" cy="12.1" r="1.8" fill="currentColor" stroke="#191133" strokeWidth=".9" />
      {/* Curved scalloped brow band & flared ear wings */}
      <path
        fill="currentColor"
        stroke="none"
        d="M4.2 13.5L6.5 13.5H17.5L19.8 13.5L18.4 18.8H16.6L16 16.8C14.8 16 13.4 15.6 12 15.6C10.6 15.6 9.2 16 8 16.8L7.4 18.8H5.6Z"
      />
      {/* Delicate hanging jasmine tassel on right side */}
      <circle cx="19.6" cy="18.2" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="19.8" cy="20.4" r=".95" fill="currentColor" stroke="none" />
    </BadgeGlyph>
  ),
  // Tonle Sap: rising sun over calm Great Lake waves
  jade: (
    <BadgeGlyph>
      <path d="M7.5 11.5A4.5 4.5 0 0 1 16.5 11.5" />
      <path d="M3 12.5H21" />
      <path d="M4 16Q7 14 10 16T16 16T20 16" />
      <path d="M6.5 19.5Q9.5 17.8 12.5 19.5T17.5 19.5" />
    </BadgeGlyph>
  ),
  // Kouprey: Cambodia's national animal (curved sweeping horns)
  phoenix: (
    <BadgeGlyph>
      <path d="M12 11.5L9.5 16.5L12 20.5L14.5 16.5Z" fill="currentColor" stroke="none" />
      <path d="M10 12.5C6.5 11.5 4 8.5 5 5C5.6 3.2 7.2 2.8 8.2 3.8" />
      <path d="M14 12.5C17.5 11.5 20 8.5 19 5C18.4 3.2 16.8 2.8 15.8 3.8" />
      <path d="M8.5 14L6 15.5M15.5 14L18 15.5" />
    </BadgeGlyph>
  ),
  // Mekong: traditional Cambodian river boat gliding on water
  frost: (
    <BadgeGlyph>
      <path fill="currentColor" stroke="none" d="M2.5 12.5H21.5L18.5 16H5.5Z" />
      <path fill="currentColor" stroke="none" d="M7.5 9.5H15.5L16.5 12.5H6.5Z" />
      <path d="M3 19Q7.5 17 12 19T21 19" strokeWidth="1.9" />
    </BadgeGlyph>
  ),
  // Rumduol: Cambodia's national 3-petal fragrant blossom
  lotus: (
    <BadgeGlyph>
      <path fill="currentColor" fillOpacity=".28" d="M12 3.5C15 6.8 15 10.5 12 12.5C9 10.5 9 6.8 12 3.5Z" />
      <path fill="currentColor" fillOpacity=".28" d="M12 12.5C15.5 11.5 19.2 12.8 20.5 16.5C16.8 17.5 13.5 16 12 12.5Z" />
      <path fill="currentColor" fillOpacity=".28" d="M12 12.5C8.5 11.5 4.8 12.8 3.5 16.5C7.2 17.5 10.5 16 12 12.5Z" />
      <circle cx="12" cy="12.5" r="2" fill="currentColor" stroke="none" />
    </BadgeGlyph>
  ),
  // Naga: iconic pointed Khmer 7-headed Naga balustrade silhouette
  sentinel: (
    <BadgeGlyph>
      <path
        fill="currentColor"
        stroke="none"
        d="M12.2 1.5C15.8 5 20.6 9 20.2 13.2C19.9 15.6 18.2 16.8 16.2 16.7C15.4 19.2 13.5 21 10.6 22H4.2V19.6C7 19.4 8.7 18.3 8.8 16.5C6.2 16.6 4.4 14.9 4.5 12.2C4.7 8.4 8.8 4.8 12.2 1.5Z"
      />
      {/* Negative-space fan ribs defining the carved Naga heads */}
      <g stroke="#101a30" strokeWidth="1.2" fill="none" strokeLinecap="round">
        <path d="M12.2 6.8Q12.6 11.4 12.1 16.2" />
        <path d="M9.1 8.8Q10.3 12.5 10.4 16" />
        <path d="M15.4 8.8Q14.1 12.4 13.8 16" />
        <path d="M6.8 11.8Q8.4 13.8 8.9 15.6" />
        <path d="M17.5 11.8Q15.9 13.8 15.3 15.6" />
      </g>
    </BadgeGlyph>
  )
}

type BadgeStyle = {
  Icon?: typeof Crown
  color: string
  shine: string
  ink: string
  ring: string
}

const emblems: Record<BadgeId, BadgeStyle> = {
  vip: { Icon: Crown, color: '#ffca50', shine: '#fff3c4', ink: '#522708', ring: 'rgba(255, 255, 255, 0.5)' },
  pioneer: { color: '#0c2629', shine: '#1a494f', ink: '#5eead4', ring: 'rgba(94, 234, 212, 0.45)' },
  stargazer: { color: '#191133', shine: '#35256b', ink: '#c4b5ff', ring: 'rgba(196, 181, 255, 0.45)' },
  jade: { color: '#07261f', shine: '#114d3f', ink: '#5ce6b8', ring: 'rgba(92, 230, 184, 0.45)' },
  phoenix: { color: '#2b110c', shine: '#572217', ink: '#ff8d6b', ring: 'rgba(255, 141, 107, 0.48)' },
  frost: { color: '#082032', shine: '#144466', ink: '#7dd3fc', ring: 'rgba(125, 211, 252, 0.45)' },
  lotus: { color: '#2a1020', shine: '#54203f', ink: '#f9a8d4', ring: 'rgba(249, 168, 212, 0.45)' },
  sentinel: { color: '#101a30', shine: '#223661', ink: '#a5c8ff', ring: 'rgba(165, 200, 255, 0.45)' },
  og: { Icon: Award, color: '#18181b', shine: '#33302a', ink: '#f5e1a4', ring: 'rgba(245, 225, 164, 0.45)' },
  founder: { Icon: Crown, color: '#13100d', shine: '#2f271e', ink: '#e8b86d', ring: 'rgba(232, 184, 109, 0.5)' },
  krongdev: { color: '#0f172a', shine: '#24324a', ink: '#ffbf24', ring: 'rgba(255, 191, 36, 0.45)' }
}

export function RewardBadge({ badge }: { badge: BadgeId }) {
  const { Icon, color, shine, ink, ring } = emblems[badge]
  const custom = customIcons[badge]
  return (
    <span title={badges[badge] + ' badge'} className="reward-badge inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wider"
      style={{
        color: ink,
        backgroundImage: `linear-gradient(115deg, ${color} 25%, ${shine} 45%, ${color} 64%)`,
        boxShadow: `inset 0 0 0 1px ${ring}`
      }}>
      {custom ?? (Icon ? <Icon size={13} aria-hidden /> : <img src={krongDevsLogo} alt="" aria-hidden className="size-3.5 rounded-sm" />)}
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

