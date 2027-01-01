export const badges = {
  vip: 'VIP',
  pioneer: 'Kunlong Explorer',
  stargazer: 'Apsara',
  jade: 'Tonle Sap',
  phoenix: 'Kouprey',
  frost: 'Mekong',
  lotus: 'Rumduol',
  sentinel: 'Naga',
  og: 'OG',
  founder: 'Founder',
  krongdev: 'KrongDevs Team'
}
export const wallpapers = {
  angkor: 'Angkor Wat',
  polar: 'Northern Lights',
  mekong: 'Mekong Sunset',
  sakura: 'Sakura Moon',
  cardamom: 'Cardamom Rainforest',
  kohrong: 'Koh Rong Lagoon',
  tonlesap: 'Tonle Sap Lake',
  fuji: 'Mount Fuji Dawn'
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
