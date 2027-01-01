import { memo, type ReactNode } from 'react'
import { Award, Crown } from 'lucide-react'
import { badges, type BadgeId, type WallpaperId } from '@shared/startPageRewards'
import krongDevsLogo from '@/assets/krongdevs-logo.png'
import angkorWallpaper from '@/assets/wallpapers/angkor.jpg'
import polarWallpaper from '@/assets/wallpapers/polar.jpg'
import mekongWallpaper from '@/assets/wallpapers/mekong.jpg'
import sakuraWallpaper from '@/assets/wallpapers/sakura.jpg'
import cardamomWallpaper from '@/assets/wallpapers/cardamom.jpg'
import kohrongWallpaper from '@/assets/wallpapers/kohrong.jpg'
import tonlesapWallpaper from '@/assets/wallpapers/tonlesap.jpg'
import fujiWallpaper from '@/assets/wallpapers/fuji.jpg'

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

const wallpaperImages: Record<WallpaperId, string> = {
  angkor: angkorWallpaper,
  polar: polarWallpaper,
  mekong: mekongWallpaper,
  sakura: sakuraWallpaper,
  cardamom: cardamomWallpaper,
  kohrong: kohrongWallpaper,
  tonlesap: tonlesapWallpaper,
  fuji: fujiWallpaper
}

export const WallpaperArt = memo(function WallpaperArt({ id }: { id: WallpaperId }) {
  return (
    <img src={wallpaperImages[id]} alt="" className="size-full object-cover" draggable={false} />
  )
})

