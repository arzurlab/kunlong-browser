import { APP_ICONS, APP_ICON_META, DEFAULT_APP_ICON, resolveAppIcon, type AppIconId } from '@shared/appIcons'
import { useBrowserStore } from '@/store/useBrowserStore'
import brightVibeIcon from '@/assets/app-icons/bright-vibe.png'
import aquaFrostIcon from '@/assets/app-icons/aqua-frost.png'
import koupreyIcon from '@/assets/app-icons/kouprey.png'
import obsidianGoldIcon from '@/assets/app-icons/obsidian-gold.png'
import pixelArtIcon from '@/assets/app-icons/pixel-art.png'
import popArtComicIcon from '@/assets/app-icons/pop-art-comic.png'

export const APP_ICON_SRC: Record<AppIconId, string> = {
  'bright-vibe': brightVibeIcon,
  'aqua-frost': aquaFrostIcon,
  kouprey: koupreyIcon,
  'obsidian-gold': obsidianGoldIcon,
  'pixel-art': pixelArtIcon,
  'pop-art-comic': popArtComicIcon
}

export { APP_ICONS, APP_ICON_META, DEFAULT_APP_ICON, resolveAppIcon, type AppIconId }

let preloaded = false

/**
 * Preload all app icon images once so switching icons feels instant with no flicker.
 */
export function preloadAppIcons(): void {
  if (preloaded || typeof Image === 'undefined') return
  preloaded = true
  for (const id of APP_ICONS) {
    const img = new Image()
    img.decoding = 'async'
    img.src = APP_ICON_SRC[id]
  }
}

export function getAppIconSrc(value: unknown): string {
  return APP_ICON_SRC[resolveAppIcon(value)]
}

export function useAppIconId(): AppIconId {
  return useBrowserStore((state) => resolveAppIcon(state.settings?.appIcon))
}

export function useAppIcon(): string {
  const id = useAppIconId()
  return APP_ICON_SRC[id]
}
