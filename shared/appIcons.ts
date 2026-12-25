export const APP_ICONS = [
  'bright-vibe',
  'aqua-frost',
  'kouprey',
  'obsidian-gold',
  'pixel-art',
  'pop-art-comic'
] as const

export type AppIconId = (typeof APP_ICONS)[number]

export const DEFAULT_APP_ICON: AppIconId = 'bright-vibe'

export interface AppIconMeta {
  id: AppIconId
  label: string
  /** Source file basename under resources/app-icons/ (without extension) */
  file: string
  /** Original source logo filename under resources/ */
  sourceFile: string
}

export const APP_ICON_META: Record<AppIconId, AppIconMeta> = {
  'bright-vibe': {
    id: 'bright-vibe',
    label: 'Bright (default)',
    file: 'bright-vibe',
    sourceFile: 'bright-vibe-logo.png'
  },
  'aqua-frost': {
    id: 'aqua-frost',
    label: 'Aqua',
    file: 'aqua-frost',
    sourceFile: 'aqua-frost-logo.png'
  },
  kouprey: {
    id: 'kouprey',
    label: 'Kouprey',
    file: 'kouprey',
    sourceFile: 'kouprey-logo.png'
  },
  'obsidian-gold': {
    id: 'obsidian-gold',
    label: 'Obsidian',
    file: 'obsidian-gold',
    sourceFile: 'obsidian-gold-logo.png'
  },
  'pixel-art': {
    id: 'pixel-art',
    label: 'Pixel',
    file: 'pixel-art',
    sourceFile: 'pixel-art-logo.png'
  },
  'pop-art-comic': {
    id: 'pop-art-comic',
    label: 'Comic',
    file: 'pop-art-comic',
    sourceFile: 'pop-art-comic-logo.png'
  }
}

export function resolveAppIcon(value: unknown): AppIconId {
  return APP_ICONS.find((id) => id === value) ?? DEFAULT_APP_ICON
}
