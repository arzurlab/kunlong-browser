export const badges = {
  vip: 'VIP',
  pioneer: 'Pioneer',
  stargazer: 'Stargazer',
  jade: 'Jade',
  phoenix: 'Phoenix',
  frost: 'Frost',
  lotus: 'Lotus',
  sentinel: 'Sentinel',
  og: 'OG',
  founder: 'Founder',
  krongdev: 'KrongDevs Team'
}
export const wallpapers = {
  angkor: 'Angkor Wat',
  polar: 'Northern Lights',
  mekong: 'Mekong Sunset',
  sakura: 'Sakura Moon'
}

export type BadgeId = keyof typeof badges
export type WallpaperId = keyof typeof wallpapers

export function isBadge(id: unknown): id is BadgeId {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(badges, id)
}

export function isWallpaper(id: unknown): id is WallpaperId {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(wallpapers, id)
}

export function rewardLabel(id: string) {
  if (isBadge(id)) return badges[id] + ' badge'
  if (isWallpaper(id)) return wallpapers[id] + ' wallpaper'
}
