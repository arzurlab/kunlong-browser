import { WallpaperArt } from './RewardArt'
import { isBadge, isWallpaper, type WallpaperId } from '@shared/startPageRewards'
import { useThemeStore } from '@/store/useThemeStore'
import React from 'react'
import {
  ArrowUpRight,
  Columns2,
  Download,
  History as HistoryIcon,
  KeyRound,
  Layers,
  Pin,
  PinOff,
  Pencil,
  Play,
  Puzzle,
  Settings2,
  ShieldCheck,
  Star,
  X
} from 'lucide-react'
import { AppIconImage } from '@/components/AppIconImage'

export type StartPageLayout = 'lumora' | 'cutout' | 'classic' | 'krongdevs'
export type StartPageWallpaper = 'aurora' | 'midnight' | 'ocean' | 'sunset' | 'ember' | 'minimal' | WallpaperId

export const WALLPAPER_OPTIONS: {
  id: StartPageWallpaper
  name: string
  swatch: string
}[] = [
  { id: 'aurora', name: 'Aurora', swatch: 'linear-gradient(135deg, #6366f1, #0ea5e9)' },
  { id: 'midnight', name: 'Midnight', swatch: 'linear-gradient(135deg, #1e293b, #0f172a)' },
  { id: 'ocean', name: 'Ocean', swatch: 'linear-gradient(135deg, #06b6d4, #2563eb)' },
  { id: 'sunset', name: 'Sunset', swatch: 'linear-gradient(135deg, #f43f5e, #f59e0b)' },
  { id: 'ember', name: 'Ember', swatch: 'linear-gradient(135deg, #ea580c, #b91c1c)' },
  { id: 'minimal', name: 'Minimal', swatch: 'linear-gradient(135deg, #52525b, #27272a)' }
]

function Wallpaper({ url, dim, wallpaper }: { url: string; dim: number; wallpaper: StartPageWallpaper }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      {isWallpaper(wallpaper) ? (
        <WallpaperArt id={wallpaper} />
      ) : (
        <img src={url} alt="" className="size-full object-cover" />
      )}
      <div className="absolute inset-0 bg-background transition-opacity duration-300"
        style={{ opacity: Math.min(0.92, Math.max(0.15, dim / 100)) }} />
    </div>
  )
}

export function getWallpaperGradient(
  wallpaper: StartPageWallpaper,
  accent: string,
  engineColor: string
): string | null {
  switch (wallpaper) {
    case 'midnight':
      return 'linear-gradient(120deg, #1e293b 0%, #0f172a 50%, #312e81 100%)'
    case 'ocean':
      return 'linear-gradient(110deg, #0891b2 0%, #2563eb 50%, #0f766e 100%)'
    case 'sunset':
      return 'linear-gradient(110deg, #e11d48 0%, #f97316 50%, #7c3aed 100%)'
    case 'ember':
      return 'linear-gradient(110deg, #ea580c 0%, #dc2626 50%, #9a3412 100%)'
    case 'minimal':
      return null
    case 'aurora':
    default:
      return `linear-gradient(90deg, ${accent}cc 0%, ${engineColor}70 50%, ${accent}cc 100%)`
  }
}

function formatCompactCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}m`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`
  return String(n)
}

/** Clean short label for shortcut tiles: "youtube.com" -> "youtube" */
function shortHostLabel(raw: string): string {
  return raw
    .replace(/^www\./i, '')
    .replace(/\.(com|org|net|io|co|cc|app|dev|ai|gg|tv|me)$/i, '')
}

export const LAYOUT_OPTIONS: {
  id: StartPageLayout
  name: string
  subtitle: string
}[] = [
  { id: 'lumora', name: 'Editorial Split', subtitle: 'Default · Split hero' },
  { id: 'cutout', name: 'Cutout Studio', subtitle: 'Twin stats + bento' },
  { id: 'classic', name: 'Notched Dashboard', subtitle: 'Centered 2×2 bento' },
  { id: 'krongdevs', name: 'KrongDevs Framed', subtitle: 'Corner notches + glass card' }
]

export const LIBRARY_LINKS: {
  label: string
  icon: React.ComponentType<{ className?: string }>
  event: string
}[] = [
  { label: 'History', icon: HistoryIcon, event: 'open-history' },
  { label: 'Bookmarks', icon: Star, event: 'open-bookmarks' },
  { label: 'Downloads', icon: Download, event: 'open-downloads' },
  { label: 'Passwords', icon: KeyRound, event: 'tct:open-passwords' },
  { label: 'Extensions', icon: Puzzle, event: 'tct:open-extensions' },
  { label: 'Settings', icon: Settings2, event: 'open-settings' }
]

export const LayoutPreviewThumb: React.FC<{
  layout: StartPageLayout
  active: boolean
  accent: string
}> = ({ layout, active, accent }) => {
  const fill = active ? accent : 'currentColor'
  const op = active ? 0.9 : 0.35
  const softOp = active ? 0.28 : 0.16
  switch (layout) {
    case 'lumora':
      return (
        <svg
          viewBox="0 0 64 40"
          className="w-full h-9 rounded-md bg-background/60 dark:bg-black/40 border border-border/50 dark:border-white/[0.08] p-1"
          aria-hidden
        >
          <rect x="2" y="2" width="60" height="4" rx="2" fill={fill} opacity={softOp} />
          <rect x="2" y="9" width="24" height="5" rx="2" fill={fill} opacity={op} />
          <rect x="2" y="16" width="16" height="3" rx="1.5" fill={fill} opacity={softOp} />
          <rect x="2" y="21" width="12" height="3.5" rx="1.5" fill={fill} opacity={op} />
          <path
            d="M32 8 H60 A2 2 0 0 1 62 10 V19 A2 2 0 0 1 60 21 H52 A3 3 0 0 0 49 24 H27 A2 2 0 0 1 25 22 V16 A3 3 0 0 0 28 13 H30 A2 2 0 0 1 32 8 Z"
            fill={fill}
            opacity={0.75}
          />
          <rect x="2" y="27" width="18" height="10" rx="2" fill={fill} opacity={softOp} />
          <rect x="23" y="27" width="18" height="10" rx="2" fill={fill} opacity={softOp} />
          <rect x="44" y="27" width="18" height="10" rx="2" fill={fill} opacity={softOp} />
        </svg>
      )
    case 'cutout':
      return (
        <svg
          viewBox="0 0 64 40"
          className="w-full h-9 rounded-md bg-background/60 dark:bg-black/40 border border-border/50 dark:border-white/[0.08] p-1"
          aria-hidden
        >
          <rect x="2" y="2" width="32" height="11" rx="2" fill={fill} opacity={softOp} />
          <rect x="37" y="2" width="11" height="13" rx="2.5" fill={fill} opacity={op} />
          <rect x="50" y="2" width="12" height="13" rx="2.5" fill={fill} opacity={op} />
          <rect x="2" y="16" width="60" height="21" rx="4" fill={fill} opacity={softOp} />
          <rect x="45" y="19" width="15" height="16" rx="2.5" fill={fill} opacity={op} />
        </svg>
      )
    case 'krongdevs':
      return (
        <svg
          viewBox="0 0 64 40"
          className="w-full h-9 rounded-md bg-background/60 dark:bg-black/40 border border-border/50 dark:border-white/[0.08] p-1"
          aria-hidden
        >
          <rect x="2" y="2" width="60" height="36" rx="5" fill={fill} opacity={softOp} />
          {/* Top-left brand + nav links */}
          <circle cx="7" cy="7" r="2.2" fill={fill} opacity={op} />
          <rect x="12" y="6" width="5" height="1.5" rx="0.75" fill={fill} opacity={op} />
          <rect x="12" y="8.2" width="5" height="0.8" rx="0.4" fill={fill} opacity={op} />
          <rect x="19" y="6" width="5" height="1.5" rx="0.75" fill={fill} opacity={0.4} />
          <rect x="26" y="6" width="6" height="1.5" rx="0.75" fill={fill} opacity={0.4} />
          {/* Top-right inverted cutout notch */}
          <path d="M44 2 H62 V9 H47 A3 3 0 0 1 44 6 Z" fill="currentColor" opacity={0.55} />
          <rect x="52" y="3.8" width="8.5" height="3.2" rx="1.6" fill={fill} opacity={op} />
          {/* Left stacked hero typography */}
          <rect x="6" y="13.5" width="22" height="3.2" rx="1.2" fill={fill} opacity={op} />
          <rect x="6" y="18" width="16" height="3.2" rx="1.2" fill={fill} opacity={0.65} />
          <circle cx="8" cy="24.5" r="2" fill={fill} opacity={op} />
          <rect x="11.5" y="23.2" width="10" height="2.6" rx="1.3" fill={fill} opacity={0.45} />
          {/* Right edge rail */}
          <rect x="59.2" y="13.5" width="1" height="11" rx="0.5" fill={fill} opacity={0.45} />
          <rect x="59.2" y="14.5" width="1" height="4" rx="0.5" fill={fill} opacity={op} />
          {/* Bottom-left inverted cutout notch with 3 stats */}
          <path d="M2 31 H21 A3 3 0 0 1 24 34 V38 H2 Z" fill="currentColor" opacity={0.55} />
          <rect x="4.5" y="33.2" width="4.5" height="2.6" rx="0.8" fill={fill} opacity={op} />
          <rect x="11" y="33.2" width="4.5" height="2.6" rx="0.8" fill={fill} opacity={op} />
          <rect x="17.5" y="33.2" width="4.5" height="2.6" rx="0.8" fill={fill} opacity={op} />
          {/* Bottom-right floating glass card */}
          <rect x="40" y="23.5" width="18.5" height="12" rx="2.5" fill={fill} opacity={0.4} />
          <rect x="42.5" y="31.5" width="13.5" height="2.2" rx="1.1" fill={fill} opacity={op} />
        </svg>
      )
    case 'classic':
    default:
      return (
        <svg
          viewBox="0 0 64 40"
          className="w-full h-9 rounded-md bg-background/60 dark:bg-black/40 border border-border/50 dark:border-white/[0.08] p-1"
          aria-hidden
        >
          <rect x="2" y="2" width="60" height="13" rx="3" fill={fill} opacity={op} />
          <rect x="2" y="18" width="13" height="6" rx="1.5" fill={fill} opacity={softOp} />
          <rect x="17" y="18" width="14" height="6" rx="1.5" fill={fill} opacity={softOp} />
          <rect x="33" y="18" width="14" height="6" rx="1.5" fill={fill} opacity={softOp} />
          <rect x="49" y="18" width="13" height="6" rx="1.5" fill={fill} opacity={softOp} />
          <rect x="2" y="27" width="34" height="10" rx="2" fill={fill} opacity={softOp} />
          <rect x="39" y="27" width="23" height="10" rx="2" fill={fill} opacity={softOp} />
        </svg>
      )
  }
}

export interface ShortcutTileData {
  id: string
  origin: string
  host: string
  title: string
  url: string
  favicon?: string | null
  pinned: boolean
}

export interface SharedStartLayoutProps {
  paneWidth?: number
  spaceName?: string
  accent: string
  engineColor: string
  time: string
  date: string
  greetingText: string
  openTabsCount: number
  splitsCount: number
  compactMode: boolean
  showClockGreeting: boolean
  showQuickEngines: boolean
  showShortcuts: boolean
  showBento: boolean
  showNavLinks?: boolean
  hiddenNavLinks?: string[]
  hiddenCount: number
  wallpaper: StartPageWallpaper
  customBgUrl: string
  bgDim: number
  privacyBlockedCount: number
  duplicateTabsCount?: number
  onCleanDuplicates?: () => void
  onReorderPinned?: (fromId: string, toId: string) => void
  onEditPinned?: (s: ShortcutTileData) => void
  shortcuts: ShortcutTileData[]
  renderSiteIcon: (s: ShortcutTileData, size?: number) => React.ReactNode
  onOpenUrl: (url: string, newTab: boolean) => void
  onPinShortcut: (s: ShortcutTileData) => void
  onUnpinShortcut: (id: string) => void
  onHideShortcut: (origin: string) => void
  onRestoreShortcuts: () => void
  headerControls?: React.ReactNode
  customizeTrigger: React.ReactNode
  searchHub: React.ReactNode
  themeScene?: React.ReactNode
  themeSceneLabel?: string
  newYearCountdown?: React.ReactNode
  enginePills: React.ReactNode
  addShortcutButton: React.ReactNode
  jumpBackInHeaderTabs?: React.ReactNode
  jumpBackInContent: React.ReactNode
  notesCard: React.ReactNode
  splitsCard: React.ReactNode
  downloadsCard: React.ReactNode
}

const SpaceDot: React.FC<{ accent: string }> = ({ accent }) => (
  <span className="relative flex h-2 w-2 shrink-0">
    <span
      className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-55"
      style={{ backgroundColor: accent }}
    />
    <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: accent }} />
  </span>
)

const LibraryNavBar: React.FC<{ compact?: boolean; paneWidth?: number; hiddenLinks?: string[] }> = ({
  compact = false,
  paneWidth = 0,
  hiddenLinks = []
}) => {
  const hasBadge = useThemeStore(state => state.rewards.some(isBadge))
  // Hide completely in very narrow panes (3-pane / 4-pane split)
  if (paneWidth > 0 && paneWidth < 600) return null
  const iconOnly = paneWidth > 0 && paneWidth < (hasBadge ? 1360 : 1080)
  const visibleLinks = LIBRARY_LINKS.filter((item) => !hiddenLinks.includes(item.label))
  if (visibleLinks.length === 0) return null
  return (
    <nav aria-label="Quick library navigation" className="hidden xl:flex items-center gap-0.5 shrink-0">
      {visibleLinks.map(({ label, icon: Icon, event }) => (
        <button
          key={label}
          type="button"
          title={label}
          aria-label={label}
          onClick={() => window.dispatchEvent(new CustomEvent(event))}
          className={`flex items-center gap-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/70 dark:hover:bg-white/[0.08] transition-all cursor-pointer whitespace-nowrap ${
            iconOnly
              ? 'w-7 h-7 justify-center p-0'
              : compact
              ? 'px-2.5 py-1 text-[11px]'
              : 'px-2.5 py-1.5 text-xs font-medium'
          }`}
        >
          <Icon className="w-3.5 h-3.5 opacity-80 shrink-0" />
          {!iconOnly && <span>{label}</span>}
        </button>
      ))}
    </nav>
  )
}

const FloatingLibraryDock: React.FC = () => (
  <nav aria-label="Quick library dock" className="mt-auto pt-4 flex items-center justify-center">
    <div className="inline-flex items-center flex-wrap justify-center gap-0.5 px-2 py-1.5 rounded-full bg-card/85 dark:bg-card/90 backdrop-blur-2xl border border-border/75 dark:border-white/[0.09] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.2)] dark:shadow-[0_18px_44px_-16px_rgba(0,0,0,0.85)] text-xs">
      {LIBRARY_LINKS.map(({ label, icon: Icon, event }) => (
        <button
          key={label}
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent(event))}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/75 dark:hover:bg-white/[0.07] transition-all cursor-pointer"
        >
          <Icon className="w-3.5 h-3.5" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  </nav>
)

const CompactShortcutsGrid: React.FC<{
  shortcuts: ShortcutTileData[]
  accent: string
  hiddenCount: number
  renderSiteIcon: SharedStartLayoutProps['renderSiteIcon']
  onOpenUrl: SharedStartLayoutProps['onOpenUrl']
  onPinShortcut: SharedStartLayoutProps['onPinShortcut']
  onUnpinShortcut: SharedStartLayoutProps['onUnpinShortcut']
  onHideShortcut: SharedStartLayoutProps['onHideShortcut']
  onRestoreShortcuts: SharedStartLayoutProps['onRestoreShortcuts']
  addShortcutButton: React.ReactNode
}> = ({
  shortcuts,
  accent,
  hiddenCount,
  renderSiteIcon,
  onOpenUrl,
  onPinShortcut,
  onUnpinShortcut,
  onHideShortcut,
  onRestoreShortcuts,
  addShortcutButton
}) => (
  <div className="flex flex-col flex-1 min-h-0">
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {shortcuts.slice(0, 5).map((s) => (
        <div
          key={s.pinned ? s.id : s.origin}
          role="button"
          tabIndex={0}
          onClick={(e) => onOpenUrl(s.url, e.ctrlKey || e.metaKey)}
          onAuxClick={(e) => {
            if (e.button === 1) {
              e.preventDefault()
              onOpenUrl(s.url, true)
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onOpenUrl(s.url, e.ctrlKey || e.metaKey)
          }}
          className="group relative flex items-center gap-2.5 p-2 rounded-xl bg-background/60 dark:bg-white/[0.04] hover:bg-muted/80 dark:hover:bg-white/[0.08] border border-border/55 dark:border-white/[0.07] transition-all cursor-pointer min-w-0"
          title={`${s.title}\n${s.url}`}
        >
          <span className="w-8 h-8 rounded-lg bg-card dark:bg-white/[0.06] border border-border/60 dark:border-white/[0.09] flex items-center justify-center shrink-0">
            {renderSiteIcon(s, 17)}
          </span>
          <span className="text-[11.5px] font-medium text-foreground/90 truncate flex-1">
            {s.pinned ? s.title : s.host}
          </span>
          {s.pinned ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onUnpinShortcut(s.id)
              }}
              className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive cursor-pointer shrink-0 transition-opacity"
              title="Unpin shortcut"
            >
              <PinOff className="w-2.5 h-2.5" />
            </button>
          ) : (
            <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onPinShortcut(s)
                }}
                className="w-4 h-4 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                title="Pin shortcut"
              >
                <Pin className="w-2.5 h-2.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onHideShortcut(s.origin)
                }}
                className="w-4 h-4 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                title="Remove shortcut"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          )}
          {s.pinned && (
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0 group-hover:hidden"
              style={{ backgroundColor: accent }}
              aria-hidden
            />
          )}
        </div>
      ))}
      {addShortcutButton}
    </div>
    {hiddenCount > 0 && (
      <div className="mt-2 text-right">
        <button
          type="button"
          onClick={onRestoreShortcuts}
          className="text-[10.5px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          Restore {hiddenCount} removed
        </button>
      </div>
    )}
  </div>
)

/**
 * 1. LUMORA (Images 1 & 2) — DEFAULT START PAGE LAYOUT
 * Recreates the exact LUMORA silhouette:
 * - Warm glowing outer frame border
 * - Top nav bar (brand left, centered links, utility + Customize right)
 * - Left bold stacked headline/clock + subtitle + solid rounded-lg accent CTA + search bar
 * - Right STEPPED L-SHAPED panel with curved top-left indent + bottom-right cutout notch holding Space stats chip
 * - Bottom row of 3 equal horizontal "Skyline Villa" style cards (icon thumbnail left + title/meta/arrow right)
 */
export const LumoraStartLayout: React.FC<SharedStartLayoutProps> = (p) => {
  const {
    paneWidth = 0,
    spaceName,
    accent,
    engineColor,
    time,
    date,
    greetingText,
    openTabsCount,
    splitsCount,
    compactMode,
    showClockGreeting,
    showQuickEngines,
    showShortcuts,
    showBento,
    showNavLinks = true,
    hiddenNavLinks = [],
    hiddenCount,
    wallpaper,
    customBgUrl,
    bgDim,
    privacyBlockedCount,
    duplicateTabsCount = 0,
    onCleanDuplicates,
    onReorderPinned,
    onEditPinned,
    shortcuts,
    renderSiteIcon,
    onOpenUrl,
    onPinShortcut,
    onUnpinShortcut,
    onHideShortcut,
    onRestoreShortcuts,
    headerControls,
    customizeTrigger,
    searchHub,
    enginePills,
    addShortcutButton,
    jumpBackInHeaderTabs,
    jumpBackInContent,
    notesCard,
    splitsCard,
    downloadsCard
  } = p

  const featuredShortcuts = shortcuts.slice(0, 3)
  const isPaneCompact = paneWidth > 0 && paneWidth < 1050
  const isPaneNarrow = paneWidth > 0 && paneWidth < 680
  const isPaneTiny = paneWidth > 0 && paneWidth < 400
  const wallpaperGrad = getWallpaperGradient(wallpaper, accent, engineColor)

  return (
    <>
      {/* Custom uploaded background image or ambient wallpaper glow */}
      {customBgUrl || isWallpaper(wallpaper) ? (
        <Wallpaper wallpaper={wallpaper} url={customBgUrl} dim={bgDim} />
      ) : wallpaperGrad ? (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
          <div
            className="absolute -top-28 inset-x-0 h-[380px] opacity-[0.2] dark:opacity-[0.3] blur-[105px] transition-all duration-700"
            style={{ background: wallpaperGrad }}
          />
          <div
            className="absolute -bottom-36 left-1/2 -translate-x-1/2 w-[820px] h-[280px] rounded-full blur-[120px] opacity-[0.09] dark:opacity-[0.16] transition-all duration-700"
            style={{ background: wallpaperGrad }}
          />
        </div>
      ) : null}

      {/* Outer sculptural frame spanning full width */}
      <div
        className={`relative w-full flex-1 flex flex-col px-3 sm:px-5 lg:px-6 select-none ${
          compactMode ? 'py-2.5' : 'py-3.5'
        }`}
      >
        <div
          className={`relative flex-1 flex flex-col rounded-[26px] border border-border/70 dark:border-white/[0.1] backdrop-blur-2xl shadow-[0_24px_80px_-24px_rgba(0,0,0,0.45)] overflow-hidden ${
            isWallpaper(wallpaper) ? 'bg-card/45 dark:bg-background/50 !backdrop-blur-none' : customBgUrl ? 'bg-card/65 dark:bg-background/68' : 'bg-card/95 dark:bg-background/95'
          }`}
          style={{
            boxShadow: `0 0 0 1px ${accent}1c, 0 28px 80px -24px rgba(0,0,0,0.65)`
          }}
        >
          {/* Top Navigation Bar — never truncates Space name */}
          <header
            className={`relative z-30 flex items-center justify-between gap-2 h-14 border-b border-border/50 dark:border-white/[0.07] shrink-0 ${
              isPaneNarrow ? 'px-3.5' : 'px-4 sm:px-6'
            }`}
          >
            <div className="flex items-center gap-2 shrink-0 whitespace-nowrap min-w-0">
              <AppIconImage
                alt="Kunlong"
                className="w-5 h-5 shrink-0"
                draggable={false}
              />
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
              <span className="text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.14em] text-foreground whitespace-nowrap truncate max-w-[140px]">
                {spaceName || 'Kunlong'}
              </span>
            </div>

            {showNavLinks && <LibraryNavBar paneWidth={paneWidth} hiddenLinks={hiddenNavLinks} />}

            <div className="flex items-center gap-1.5 shrink-0">
              {headerControls}

              {!isPaneCompact && (
                <span className="hidden lg:inline-flex h-7 px-2.5 rounded-full bg-muted/60 dark:bg-white/[0.05] border border-border/60 dark:border-white/[0.08] text-[11px] font-medium text-muted-foreground tabular-nums items-center whitespace-nowrap">
                  {date}
                </span>
              )}
              {customizeTrigger}
            </div>
          </header>

          {/* Main Balanced Inner Body (vertically centered when wide, top-aligned in split panes) */}
          <div
            data-lumora-body
            className={`relative flex-1 flex flex-col gap-5 ${
              isPaneCompact
                ? isPaneNarrow
                  ? 'justify-start px-3.5 py-4 gap-4'
                  : 'justify-start px-5 py-5 gap-4'
                : 'justify-center px-6 sm:px-8 py-5 sm:py-6'
            }`}
          >
            {/* 1. CLEAN SPLIT HERO: Left Clock + Search + Shortcuts | Right Jump Back In */}
            <div
              className={`grid gap-5 items-stretch ${
                isPaneCompact ? 'grid-cols-1 gap-4' : 'grid-cols-1 lg:grid-cols-12 lg:gap-6'
              }`}
            >
              {/* Left Focal Column */}
              <div className={`${isPaneCompact ? '' : 'lg:col-span-6'} flex flex-col justify-center gap-4 min-w-0`}>
                {showClockGreeting && (
                  <div>
                    <div
                      className={`font-extrabold tracking-[-0.045em] tabular-nums leading-[0.94] bg-gradient-to-b from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent ${
                        isPaneNarrow
                          ? 'text-4xl'
                          : compactMode || isPaneCompact
                          ? 'text-4xl sm:text-5xl'
                          : 'text-5xl sm:text-[64px]'
                      }`}
                    >
                      {time}
                    </div>
                    <h1 className="mt-2 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.22em] text-muted-foreground/85">
                      {greetingText}
                    </h1>
                  </div>
                )}

                <div className="w-full space-y-2.5">
                  {searchHub}
                  {showQuickEngines && (
                    <div className="flex items-center flex-wrap gap-1 pt-0.5">{enginePills}</div>
                  )}
                </div>

                {/* Clean single-row Shortcuts right under search (no orphan Add site!) */}
                {showShortcuts && (
                  <div className="pt-1">
                    <div className="flex items-center justify-between mb-2 px-0.5">
                      <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/80">
                        Quick access
                      </span>
                      {hiddenCount > 0 && (
                        <button
                          type="button"
                          onClick={onRestoreShortcuts}
                          className="text-[10.5px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        >
                          Restore {hiddenCount} hidden
                        </button>
                      )}
                    </div>
                    <div
                      className={`grid gap-2 ${
                        isPaneNarrow
                          ? 'grid-cols-2'
                          : isPaneCompact
                          ? 'grid-cols-3'
                          : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-4'
                      }`}
                    >
                      {shortcuts.slice(0, 5).map((s) => (
                        <div
                          key={s.pinned ? s.id : s.origin}
                          role="button"
                          tabIndex={0}
                          draggable={s.pinned && !!onReorderPinned}
                          onDragStart={(e) => {
                            if (!s.pinned) return
                            e.dataTransfer.setData('text/plain', s.id)
                            e.dataTransfer.effectAllowed = 'move'
                          }}
                          onDragOver={(e) => {
                            if (!s.pinned || !onReorderPinned) return
                            e.preventDefault()
                            e.dataTransfer.dropEffect = 'move'
                          }}
                          onDrop={(e) => {
                            if (!s.pinned || !onReorderPinned) return
                            e.preventDefault()
                            const fromId = e.dataTransfer.getData('text/plain')
                            if (fromId && fromId !== s.id) onReorderPinned(fromId, s.id)
                          }}
                          onClick={(e) => onOpenUrl(s.url, e.ctrlKey || e.metaKey)}
                          onAuxClick={(e) => {
                            if (e.button === 1) {
                              e.preventDefault()
                              onOpenUrl(s.url, true)
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') onOpenUrl(s.url, e.ctrlKey || e.metaKey)
                          }}
                          className={`group relative h-11 px-2.5 rounded-xl bg-muted/45 dark:bg-white/[0.04] hover:bg-muted/80 dark:hover:bg-white/[0.08] border border-border/60 dark:border-white/[0.08] hover:border-border dark:hover:border-white/[0.16] flex items-center gap-2 transition-all min-w-0 ${
                            s.pinned && onReorderPinned ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                          }`}
                          title={`${s.title}\n${s.url}${s.pinned ? '\n(Drag to reorder)' : ''}`}
                        >
                          <span className="w-7 h-7 rounded-lg bg-background/80 dark:bg-white/[0.06] border border-border/50 dark:border-white/[0.08] flex items-center justify-center shrink-0">
                            {renderSiteIcon(s, 15)}
                          </span>
                          <span className="text-[12px] font-medium text-foreground/90 truncate flex-1 capitalize">
                            {s.pinned ? s.title : shortHostLabel(s.host)}
                          </span>
                          {s.pinned ? (
                            <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                              {onEditPinned && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    onEditPinned(s)
                                  }}
                                  className="w-4 h-4 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                                  title="Edit shortcut"
                                >
                                  <Pencil className="w-2.5 h-2.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onUnpinShortcut(s.id)
                                }}
                                className="w-4 h-4 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive cursor-pointer"
                                title="Unpin shortcut"
                              >
                                <PinOff className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                onHideShortcut(s.origin)
                              }}
                              className="opacity-0 group-hover:opacity-100 w-4 h-4 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer shrink-0 transition-opacity"
                              title="Remove shortcut"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                      ))}
                      <div className="[&>button]:h-11 [&>button]:min-h-0 [&>button]:w-full">
                        {addShortcutButton}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Clean Elevated Jump Back In Panel (no awkward black corner bite!) */}
              <div className={`${isPaneCompact ? '' : 'lg:col-span-6'} relative flex flex-col min-w-0`}>
                <div className="relative flex-1 flex flex-col rounded-[24px] border border-border/70 dark:border-white/[0.09] bg-muted/35 dark:bg-card/95 overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  {/* Subtle ambient bottom glow */}
                  <div
                    className="pointer-events-none absolute -bottom-20 left-1/2 -translate-x-1/2 w-[80%] h-[150px] rounded-full blur-[80px] opacity-[0.2] dark:opacity-[0.3]"
                    style={{
                      background: `radial-gradient(ellipse at center, ${accent}, ${engineColor} 55%, transparent 82%)`
                    }}
                    aria-hidden
                  />

                  {/* Clean Flush Panel Header with Tabbed Switcher */}
                  <div
                    className={`relative z-10 flex items-center justify-between gap-2 pt-4 pb-2.5 shrink-0 flex-wrap ${
                      isPaneNarrow ? 'px-3.5' : 'px-5'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-wrap">
                      <h2 className="text-[11px] uppercase tracking-[0.12em] font-bold text-foreground/85 flex items-center gap-2 shrink-0">
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${accent}24`, color: accent }}
                        >
                          <HistoryIcon className="w-3.5 h-3.5" />
                        </span>
                        {!isPaneNarrow && <span className="hidden sm:inline">Activity</span>}
                      </h2>
                      {jumpBackInHeaderTabs}
                      {duplicateTabsCount > 0 && onCleanDuplicates && (
                        <button
                          type="button"
                          onClick={onCleanDuplicates}
                          className="h-5 px-2 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-semibold text-amber-500 hover:bg-amber-500/25 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                          title="Open Tab Tidy to clean duplicate tabs"
                        >
                          {duplicateTabsCount} dup · Tidy
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('open-history'))}
                      className="h-6 pl-2.5 pr-1 rounded-full bg-background/70 dark:bg-white/[0.08] hover:bg-background dark:hover:bg-white/[0.14] text-[10.5px] font-semibold text-foreground/85 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      <span>Timeline</span>
                      <span className="w-4 h-4 rounded-full bg-foreground text-background flex items-center justify-center">
                        <ArrowUpRight className="w-2.5 h-2.5" />
                      </span>
                    </button>
                  </div>

                  {/* Live Jump Back In / Open Tabs / Reading List Rows */}
                  <div className="relative z-10 flex-1 min-h-0 px-3.5 sm:px-4 pb-12 flex flex-col justify-center">
                    {jumpBackInContent}
                  </div>

                  {/* Clean Bottom-Right Stats Notch with Privacy Shield Count */}
                  <div className="absolute bottom-0 right-0 z-20 flex items-center gap-2.5 pl-3.5 pr-3.5 pt-2 pb-2 rounded-tl-[20px] bg-card/95 dark:bg-background border-t border-l border-border/50 dark:border-white/[0.08]">
                    {featuredShortcuts.length > 0 && (
                      <div className="flex items-center -space-x-2">
                        {featuredShortcuts.map((s) => (
                          <span
                            key={s.pinned ? s.id : s.origin}
                            className="w-6 h-6 rounded-full bg-muted border-2 border-card dark:border-background flex items-center justify-center overflow-hidden"
                            title={s.title}
                          >
                            {renderSiteIcon(s, 12)}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-foreground/90 tabular-nums whitespace-nowrap">
                      {privacyBlockedCount > 0 && (
                        <>
                          <span
                            className="inline-flex items-center gap-1 text-emerald-500"
                            title={`${privacyBlockedCount.toLocaleString()} ads, trackers & probes blocked`}
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {formatCompactCount(privacyBlockedCount)}
                          </span>
                          <span className="text-muted-foreground/50">·</span>
                        </>
                      )}
                      <span>
                        {openTabsCount} tab{openTabsCount === 1 ? '' : 's'}
                        <span className="text-muted-foreground font-normal">
                          {' '}
                          · {splitsCount} split{splitsCount === 1 ? '' : 's'}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. BALANCED BOTTOM ROW: Notes (7 cols) + Split Layouts / Quick Actions (5 cols) */}
            {showBento && (
              <div
                className={`grid gap-4 items-stretch ${
                  isPaneCompact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                }`}
              >
                <div className={`${isPaneCompact ? '' : 'lg:col-span-7'} flex flex-col min-w-0`}>{notesCard}</div>

                <div className={`${isPaneCompact ? '' : 'lg:col-span-5'} flex flex-col min-w-0`}>
                  {splitsCount > 0 ? (
                    splitsCard
                  ) : (
                    <section className="relative flex-1 rounded-[24px] border border-border/70 dark:border-white/[0.08] bg-card/90 dark:bg-card/90 p-4 sm:p-[18px] shadow-[0_8px_28px_-14px_rgba(0,0,0,0.12)] dark:shadow-[0_14px_38px_-16px_rgba(0,0,0,0.75)] flex flex-col">
                      <header className="flex items-center justify-between gap-2 mb-3 shrink-0">
                        <h2 className="text-[11px] uppercase tracking-[0.09em] font-bold text-foreground/80 flex items-center gap-2">
                          <span
                            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 border border-border/50 dark:border-white/[0.08]"
                            style={{ backgroundColor: `${accent}1f`, color: accent }}
                          >
                            <Layers className="w-3.5 h-3.5" />
                          </span>
                          Quick actions
                        </h2>
                      </header>
                      <div className={`grid gap-2.5 flex-1 ${isPaneTiny ? 'grid-cols-1' : 'grid-cols-2'}`}>
                        <button
                          type="button"
                          onClick={() => window.dispatchEvent(new CustomEvent('open-bookmarks'))}
                          className="group flex flex-col justify-between p-3 rounded-2xl border border-border/60 dark:border-white/[0.07] bg-background/50 dark:bg-white/[0.03] hover:bg-muted/70 dark:hover:bg-white/[0.07] text-left transition-all cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <span className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-500 flex items-center justify-center">
                              <Star className="w-3.5 h-3.5" />
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                          </div>
                          <div className="mt-3">
                            <div className="text-xs font-semibold text-foreground">Bookmarks</div>
                            <div className="text-[10.5px] text-muted-foreground">
                              Saved sites & lists
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => window.dispatchEvent(new CustomEvent('open-downloads'))}
                          className="group flex flex-col justify-between p-3 rounded-2xl border border-border/60 dark:border-white/[0.07] bg-background/50 dark:bg-white/[0.03] hover:bg-muted/70 dark:hover:bg-white/[0.07] text-left transition-all cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <span className="w-7 h-7 rounded-lg bg-sky-500/15 text-sky-500 flex items-center justify-center">
                              <Download className="w-3.5 h-3.5" />
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                          </div>
                          <div className="mt-3">
                            <div className="text-xs font-semibold text-foreground">Downloads</div>
                            <div className="text-[10.5px] text-muted-foreground">
                              Recent saved files
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            window.dispatchEvent(
                              new CustomEvent('open-settings', { detail: { tab: 'general' } })
                            )
                          }
                          className="group flex flex-col justify-between p-3 rounded-2xl border border-border/60 dark:border-white/[0.07] bg-background/50 dark:bg-white/[0.03] hover:bg-muted/70 dark:hover:bg-white/[0.07] text-left transition-all cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <span className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                              <Settings2 className="w-3.5 h-3.5" />
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                          </div>
                          <div className="mt-3">
                            <div className="text-xs font-semibold text-foreground">Settings</div>
                            <div className="text-[10.5px] text-muted-foreground">
                              Theme, search & sync
                            </div>
                          </div>
                        </button>
                      </div>
                    </section>
                  )}
                </div>
              </div>
            )}

            {showBento && downloadsCard}

            <div className="xl:hidden">
              <FloatingLibraryDock />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

/**
 * 3. CUTOUT STUDIO (Images 5 & 6) — Refined Dark-Glass Edition
 * Clean header → Left bold clock + Right twin glass utility cards
 * → Panoramic center bento with Quick Access, tabbed Activity, Notes/Tasks & Splits.
 */
export const CutoutStartLayout: React.FC<SharedStartLayoutProps> = (p) => {
  const {
    paneWidth = 0,
    spaceName,
    accent,
    engineColor,
    time,
    date,
    greetingText,
    openTabsCount,
    splitsCount,
    showClockGreeting,
    showQuickEngines,
    showShortcuts,
    showBento,
    showNavLinks = true,
    hiddenNavLinks = [],
    hiddenCount,
    wallpaper,
    customBgUrl,
    bgDim,
    privacyBlockedCount,
    duplicateTabsCount = 0,
    onCleanDuplicates,
    onReorderPinned,
    onEditPinned,
    shortcuts,
    renderSiteIcon,
    onOpenUrl,
    onPinShortcut,
    onUnpinShortcut,
    onHideShortcut,
    onRestoreShortcuts,
    headerControls,
    customizeTrigger,
    searchHub,
    enginePills,
    addShortcutButton,
    jumpBackInHeaderTabs,
    jumpBackInContent,
    notesCard,
    splitsCard,
    downloadsCard
  } = p

  const isPaneCompact = paneWidth > 0 && paneWidth < 1050
  const isPaneNarrow = paneWidth > 0 && paneWidth < 680
  const isPaneTiny = paneWidth > 0 && paneWidth < 400
  const wallpaperGrad = getWallpaperGradient(wallpaper, accent, engineColor)

  return (
    <>
      {customBgUrl || isWallpaper(wallpaper) ? (
        <Wallpaper wallpaper={wallpaper} url={customBgUrl} dim={bgDim} />
      ) : wallpaperGrad ? (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
          <div
            className="absolute -top-32 left-[18%] w-[740px] h-[380px] rounded-full blur-[120px] opacity-[0.16] dark:opacity-[0.24]"
            style={{ background: wallpaperGrad }}
          />
          <div
            className="absolute -bottom-32 right-[10%] w-[520px] h-[360px] rounded-full blur-[110px] opacity-[0.1] dark:opacity-[0.16]"
            style={{ background: wallpaperGrad }}
          />
        </div>
      ) : null}

      <div className="relative w-full flex-1 flex flex-col px-3 sm:px-5 lg:px-6 py-3.5 gap-4 select-none">
        {/* Top Header */}
        <header className="relative z-30 flex items-center justify-between gap-3 px-2">
          <div className="inline-flex items-center gap-2 shrink-0 whitespace-nowrap">
            <AppIconImage
              alt="Kunlong"
              className="w-5 h-5 shrink-0"
              draggable={false}
            />
            <SpaceDot accent={accent} />
            <span className="text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.14em] text-foreground">
              {spaceName || 'Kunlong'}
            </span>
            <span className="text-[11px] text-muted-foreground tabular-nums hidden sm:inline">
              · {date}
            </span>
          </div>
          {showNavLinks && (
            <div className="px-2 py-1 rounded-full bg-card/70 dark:bg-white/[0.04] border border-border/60 dark:border-white/[0.08] hidden xl:block">
              <LibraryNavBar compact paneWidth={paneWidth} hiddenLinks={hiddenNavLinks} />
            </div>
          )}
          <div className="flex items-center gap-1.5 shrink-0">
            {headerControls}
            {customizeTrigger}
          </div>
        </header>

        {/* Top Row: Left Display Clock + Right Twin Refined Glass Cards */}
        <div className={`grid gap-4 items-stretch ${isPaneCompact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
          <div className={`${isPaneCompact ? '' : 'lg:col-span-7'} flex flex-col justify-center px-2 py-1`}>
            {showClockGreeting && (
              <>
                <div className="text-5xl sm:text-[66px] font-extrabold tracking-[-0.045em] tabular-nums leading-[0.94] bg-gradient-to-b from-foreground via-foreground to-foreground/65 bg-clip-text text-transparent">
                  {time}
                </div>
                <h1 className="mt-2 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  {greetingText}
                </h1>
              </>
            )}
          </div>

          <div className={`${isPaneCompact ? '' : 'lg:col-span-5'} flex items-stretch`}>
            {/* Workspace Stats Card */}
            <div
              className={`w-full rounded-[22px] border border-border/70 dark:border-white/[0.1] ring-1 ring-inset ring-white/[0.04] p-4 sm:px-5 sm:py-4 flex flex-col justify-between gap-3.5 shadow-lg shadow-black/5 dark:shadow-black/30 ${
                isWallpaper(wallpaper)
                  ? 'bg-card/55 dark:bg-background/60'
                  : customBgUrl
                    ? 'bg-card/65 dark:bg-card/70 backdrop-blur-xl'
                    : 'bg-card/85 dark:bg-card/90 backdrop-blur-xl'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <span
                    className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border border-border/50 dark:border-white/[0.08]"
                    style={{ backgroundColor: `${accent}1f`, color: accent }}
                  >
                    <Layers className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-foreground/80">
                    Workspace
                  </span>
                </div>
                {privacyBlockedCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 tabular-nums">
                    <ShieldCheck className="w-3 h-3" />
                    {formatCompactCount(privacyBlockedCount)} blocked
                  </span>
                )}
              </div>

              <div
                className={`grid ${isPaneTiny ? 'grid-cols-1 gap-3' : 'grid-cols-2 divide-x divide-border/60 dark:divide-white/[0.08]'}`}
              >
                <div className={isPaneTiny ? '' : 'pr-4'}>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold leading-none text-foreground tabular-nums">
                      {openTabsCount}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {openTabsCount === 1 ? 'tab' : 'tabs'}
                    </span>
                  </div>
                  <div className="mt-1.5 text-[10.5px] font-medium text-muted-foreground/80">
                    Open right now
                  </div>
                </div>

                <div className={isPaneTiny ? 'pt-3 border-t border-border/60 dark:border-white/[0.08]' : 'pl-4'}>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold leading-none text-foreground tabular-nums">
                      {splitsCount}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {splitsCount === 1 ? 'split' : 'splits'}
                    </span>
                  </div>
                  <div className="mt-1.5 text-[10.5px] font-medium text-muted-foreground/80">
                    Saved layouts
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Panoramic Center Block */}
        <div
          className={`relative flex-1 rounded-[28px] border border-border/75 dark:border-white/[0.09] backdrop-blur-2xl p-5 sm:p-6 shadow-2xl flex flex-col gap-5 ${
            isWallpaper(wallpaper) ? 'bg-card/45 dark:bg-background/50 !backdrop-blur-none' : customBgUrl ? 'bg-card/65 dark:bg-card/72' : 'bg-card/85 dark:bg-card/95'
          }`}
        >
          <div className="w-full max-w-[920px] mx-auto space-y-2.5">
            {searchHub}
            {showQuickEngines && (
              <div className="flex items-center justify-center flex-wrap gap-1">{enginePills}</div>
            )}
          </div>

          <div className={`grid gap-4 flex-1 items-stretch ${isPaneCompact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
            <div className={`${isPaneCompact ? '' : 'lg:col-span-7'} flex flex-col gap-4`}>
              {showShortcuts && (
                <section className="rounded-[22px] border border-border/65 dark:border-white/[0.08] bg-background/55 dark:bg-white/[0.03] p-4">
                  <header className="flex items-center justify-between mb-2.5">
                    <h2 className="text-[11px] uppercase tracking-[0.09em] font-bold text-foreground/80 flex items-center gap-2">
                      <Star className="w-3.5 h-3.5" style={{ color: accent }} />
                      Quick access
                    </h2>
                    {hiddenCount > 0 && (
                      <button
                        type="button"
                        onClick={onRestoreShortcuts}
                        className="text-[10.5px] text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        Restore {hiddenCount}
                      </button>
                    )}
                  </header>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {shortcuts.slice(0, 5).map((s) => (
                      <div
                        key={s.pinned ? s.id : s.origin}
                        role="button"
                        tabIndex={0}
                        draggable={s.pinned && !!onReorderPinned}
                        onDragStart={(e) => {
                          if (s.pinned) e.dataTransfer.setData('text/plain', s.id)
                        }}
                        onDragOver={(e) => {
                          if (s.pinned && onReorderPinned) e.preventDefault()
                        }}
                        onDrop={(e) => {
                          if (!s.pinned || !onReorderPinned) return
                          e.preventDefault()
                          const fromId = e.dataTransfer.getData('text/plain')
                          if (fromId && fromId !== s.id) onReorderPinned(fromId, s.id)
                        }}
                        onClick={(e) => onOpenUrl(s.url, e.ctrlKey || e.metaKey)}
                        className={`group relative flex items-center gap-2 p-2 rounded-xl bg-background/60 dark:bg-white/[0.04] hover:bg-muted/80 dark:hover:bg-white/[0.08] border border-border/55 dark:border-white/[0.07] transition-all min-w-0 ${
                          s.pinned && onReorderPinned ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                        }`}
                        title={s.url}
                      >
                        <span className="w-7 h-7 rounded-lg bg-card dark:bg-white/[0.06] border border-border/60 dark:border-white/[0.09] flex items-center justify-center shrink-0">
                          {renderSiteIcon(s, 15)}
                        </span>
                        <span className="text-[12px] font-medium text-foreground/90 truncate flex-1 capitalize">
                          {s.pinned ? s.title : shortHostLabel(s.host)}
                        </span>
                        {s.pinned ? (
                          <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                            {onEditPinned && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onEditPinned(s)
                                }}
                                className="w-4 h-4 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                              >
                                <Pencil className="w-2.5 h-2.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                onUnpinShortcut(s.id)
                              }}
                              className="w-4 h-4 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive cursor-pointer"
                            >
                              <PinOff className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onHideShortcut(s.origin)
                            }}
                            className="opacity-0 group-hover:opacity-100 w-4 h-4 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <div className="[&>button]:h-[46px] [&>button]:min-h-0 [&>button]:w-full">
                      {addShortcutButton}
                    </div>
                  </div>
                </section>
              )}

              {showBento && (
                <section className="rounded-[22px] border border-border/65 dark:border-white/[0.08] bg-background/55 dark:bg-white/[0.03] p-4 flex-1">
                  <header className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      {jumpBackInHeaderTabs || (
                        <h2 className="text-[11px] uppercase tracking-[0.09em] font-bold text-foreground/80 flex items-center gap-2">
                          <HistoryIcon className="w-3.5 h-3.5" style={{ color: accent }} />
                          Activity
                        </h2>
                      )}
                      {duplicateTabsCount > 0 && onCleanDuplicates && (
                        <button
                          type="button"
                          onClick={onCleanDuplicates}
                          className="h-5 px-2 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-semibold text-amber-500 cursor-pointer"
                        >
                          {duplicateTabsCount} dup · Tidy
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('open-history'))}
                      className="text-[10.5px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Timeline
                    </button>
                  </header>
                  {jumpBackInContent}
                </section>
              )}
            </div>

            {showBento && (
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="flex-1 flex flex-col">{notesCard}</div>
                <div className="flex flex-col">{splitsCard}</div>
              </div>
            )}
          </div>

          {showBento && downloadsCard}
        </div>

        <div className="xl:hidden">
          <FloatingLibraryDock />
        </div>
      </div>
    </>
  )
}

/**
 * 4. CLASSIC / NOTCHED DASHBOARD — Redesigned Modern Edition
 * Full-width notched hero (no stray side dots) + aligned shortcut row
 * + tabbed Activity & Notes/Tasks grid + Saved Splits + floating dock.
 */
export const ClassicStartLayout: React.FC<SharedStartLayoutProps> = (p) => {
  const {
    paneWidth = 0,
    spaceName,
    accent,
    engineColor,
    time,
    date,
    greetingText,
    openTabsCount,
    splitsCount,
    compactMode,
    showClockGreeting,
    showQuickEngines,
    showShortcuts,
    showBento,
    showNavLinks = true,
    hiddenNavLinks = [],
    hiddenCount,
    wallpaper,
    customBgUrl,
    bgDim,
    privacyBlockedCount,
    duplicateTabsCount = 0,
    onCleanDuplicates,
    onReorderPinned,
    onEditPinned,
    shortcuts,
    renderSiteIcon,
    onOpenUrl,
    onPinShortcut,
    onUnpinShortcut,
    onHideShortcut,
    onRestoreShortcuts,
    headerControls,
    customizeTrigger,
    searchHub,
    enginePills,
    addShortcutButton,
    jumpBackInHeaderTabs,
    jumpBackInContent,
    notesCard,
    splitsCard,
    downloadsCard
  } = p

  const isPaneCompact = paneWidth > 0 && paneWidth < 1050
  const isPaneNarrow = paneWidth > 0 && paneWidth < 680
  const isPaneTiny = paneWidth > 0 && paneWidth < 400
  const wallpaperGrad = getWallpaperGradient(wallpaper, accent, engineColor)

  return (
    <>
      {customBgUrl || isWallpaper(wallpaper) ? (
        <Wallpaper wallpaper={wallpaper} url={customBgUrl} dim={bgDim} />
      ) : wallpaperGrad ? (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
          <div
            className="absolute -top-36 left-1/2 -translate-x-1/2 w-[1080px] h-[420px] rounded-full blur-[120px] opacity-[0.18] dark:opacity-[0.26] transition-all duration-700"
            style={{ background: wallpaperGrad }}
          />
        </div>
      ) : (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
          <div
            className="absolute inset-0 text-foreground opacity-[0.03] dark:opacity-[0.045]"
            style={{
              backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
              backgroundSize: '26px 26px'
            }}
          />
        </div>
      )}

      <div
        className={`relative w-full px-4 sm:px-6 lg:px-7 flex-1 flex flex-col gap-3.5 select-none ${
          compactMode ? 'py-2.5' : 'py-3.5'
        }`}
      >
        {/* Clean Notched Hero Stage */}
        <section
          className={`relative z-20 rounded-[26px] border border-border/75 dark:border-white/[0.09] backdrop-blur-2xl shadow-[0_20px_56px_-24px_rgba(0,0,0,0.4)] ${
            isWallpaper(wallpaper) ? 'bg-card/45 dark:bg-background/50 !backdrop-blur-none' : customBgUrl ? 'bg-card/65 dark:bg-card/68' : 'bg-card/90 dark:bg-card/95'
          } ${compactMode ? 'px-5 sm:px-8 pt-9 pb-4' : 'px-5 sm:px-8 pt-10 pb-5'}`}
        >
          {/* Clipped inner aurora + subtle grid */}
          <div className="pointer-events-none absolute inset-0 rounded-[26px] overflow-hidden" aria-hidden>
            <div
              className="absolute -top-32 left-1/2 -translate-x-1/2 w-[820px] h-[340px] rounded-full blur-[95px] opacity-[0.18] dark:opacity-[0.26]"
              style={{ background: `radial-gradient(ellipse at center, ${accent}, transparent 68%)` }}
            />
            <div
              className="absolute inset-0 text-foreground opacity-[0.035] dark:opacity-[0.05]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
                backgroundSize: '42px 42px',
                maskImage: 'radial-gradient(ellipse 72% 80% at 50% 45%, black 10%, transparent 92%)',
                WebkitMaskImage: 'radial-gradient(ellipse 72% 80% at 50% 45%, black 10%, transparent 92%)'
              }}
            />
          </div>

          {/* Top-center inverted Space notch */}
          <div className="absolute -top-px left-1/2 -translate-x-1/2 z-30">
            <div className="h-7 px-3.5 rounded-b-[16px] bg-background border-x border-b border-border/75 dark:border-white/[0.09] flex items-center gap-2 shadow-2xs whitespace-nowrap">
              <AppIconImage
                alt="Kunlong"
                className="w-4 h-4 shrink-0"
                draggable={false}
              />
              <SpaceDot accent={accent} />
              <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground">
                {spaceName || 'Kunlong'}
              </span>
            </div>
          </div>

          {/* Left status pill: Date + Tabs + Shield */}
          <div className="absolute top-3 left-4 sm:left-5 z-30 flex items-center gap-1.5">
            <span className="h-7 px-2.5 rounded-full bg-background/60 dark:bg-white/[0.05] border border-border/60 dark:border-white/[0.08] text-[11px] font-medium text-muted-foreground tabular-nums inline-flex items-center gap-1.5 whitespace-nowrap">
              <span>{date}</span>
              <span className="text-border dark:text-white/15">·</span>
              <span className="inline-flex items-center gap-1">
                <Layers className="w-3 h-3 opacity-75" />
                {openTabsCount}
              </span>
              {privacyBlockedCount > 0 && (
                <>
                  <span className="text-border dark:text-white/15 hidden sm:inline">·</span>
                  <span className="hidden sm:inline-flex items-center gap-1 text-emerald-500 font-semibold">
                    <ShieldCheck className="w-3 h-3" />
                    {formatCompactCount(privacyBlockedCount)}
                  </span>
                </>
              )}
            </span>
          </div>

          {/* Right controls: Theme, Audio, Focus, Customize */}
          <div className="absolute top-3 right-4 sm:right-5 z-30 flex items-center gap-1.5">
            {headerControls}
            {customizeTrigger}
          </div>

          {/* Centered Clock + Search + Engine Pills */}
          {showClockGreeting && (
            <header className={`relative text-center ${compactMode ? 'mb-3' : 'mb-4'}`}>
              <div
                className={`font-extrabold tracking-[-0.045em] tabular-nums leading-[0.95] bg-gradient-to-b from-foreground via-foreground to-foreground/65 bg-clip-text text-transparent ${
                  compactMode ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-[56px]'
                }`}
              >
                {time}
              </div>
              <h1 className="mt-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground/85">
                {greetingText}
              </h1>
            </header>
          )}

          <div className="relative z-20 max-w-[820px] mx-auto space-y-2.5">
            {searchHub}
            {showQuickEngines && (
              <div className="flex items-center justify-center flex-wrap gap-1">{enginePills}</div>
            )}
          </div>
        </section>

        {/* Clean Aligned Shortcut Row */}
        {showShortcuts && (
          <section className="w-full">
            <div className="flex flex-wrap items-stretch gap-2.5">
              {shortcuts.slice(0, 7).map((s) => (
                <div
                  key={s.pinned ? s.id : s.origin}
                  role="button"
                  tabIndex={0}
                  draggable={s.pinned && !!onReorderPinned}
                  onDragStart={(e) => {
                    if (s.pinned) e.dataTransfer.setData('text/plain', s.id)
                  }}
                  onDragOver={(e) => {
                    if (s.pinned && onReorderPinned) e.preventDefault()
                  }}
                  onDrop={(e) => {
                    if (!s.pinned || !onReorderPinned) return
                    e.preventDefault()
                    const fromId = e.dataTransfer.getData('text/plain')
                    if (fromId && fromId !== s.id) onReorderPinned(fromId, s.id)
                  }}
                  onClick={(e) => onOpenUrl(s.url, e.ctrlKey || e.metaKey)}
                  onAuxClick={(e) => {
                    if (e.button === 1) {
                      e.preventDefault()
                      onOpenUrl(s.url, true)
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onOpenUrl(s.url, e.ctrlKey || e.metaKey)
                  }}
                  className={`group relative flex-1 min-w-[138px] h-14 px-3 rounded-2xl bg-card/85 dark:bg-card border border-border/70 dark:border-white/[0.08] hover:border-border dark:hover:border-white/[0.18] flex items-center gap-2.5 shadow-2xs transition-all hover:-translate-y-0.5 ${
                    s.pinned && onReorderPinned ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                  }`}
                  title={`${s.title}\n${s.url}`}
                >
                  <span className="w-8 h-8 rounded-xl bg-background/80 dark:bg-white/[0.06] border border-border/55 dark:border-white/[0.08] flex items-center justify-center shrink-0">
                    {renderSiteIcon(s, 17)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-foreground/95 truncate capitalize">
                      {s.pinned ? s.title : shortHostLabel(s.host)}
                    </div>
                  </div>
                  {s.pinned ? (
                    <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                      {onEditPinned && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onEditPinned(s)
                          }}
                          className="w-5 h-5 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onUnpinShortcut(s.id)
                        }}
                        className="w-5 h-5 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive cursor-pointer"
                      >
                        <PinOff className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onPinShortcut(s)
                        }}
                        className="w-5 h-5 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <Pin className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onHideShortcut(s.origin)
                        }}
                        className="w-5 h-5 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/50 group-hover:text-foreground group-hover:hidden shrink-0 transition-colors" />
                </div>
              ))}
              <div className="flex-1 min-w-[128px] max-w-[190px] [&>button]:h-14 [&>button]:min-h-0 [&>button]:w-full [&>button]:rounded-2xl">
                {addShortcutButton}
              </div>
            </div>
            {hiddenCount > 0 && (
              <div className="mt-1 text-right">
                <button
                  type="button"
                  onClick={onRestoreShortcuts}
                  className="text-[10.5px] text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Restore {hiddenCount} removed
                </button>
              </div>
            )}
          </section>
        )}

        {/* Balanced Bento Grid: Tabbed Activity (7 cols) + Notes/Tasks (5 cols) */}
        {showBento && (
          <div className={`grid gap-3.5 flex-1 items-stretch ${isPaneCompact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
            <section className={`${isPaneCompact ? '' : 'lg:col-span-7'} rounded-[22px] border border-border/75 dark:border-white/[0.08] bg-card/90 dark:bg-card/90 p-4 flex flex-col`}>
              <header className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  {jumpBackInHeaderTabs || (
                    <h2 className="text-[11px] uppercase tracking-[0.09em] font-bold text-foreground/80 flex items-center gap-2">
                      <HistoryIcon className="w-3.5 h-3.5" style={{ color: accent }} />
                      Activity
                    </h2>
                  )}
                  {duplicateTabsCount > 0 && onCleanDuplicates && (
                    <button
                      type="button"
                      onClick={onCleanDuplicates}
                      className="h-5 px-2 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-semibold text-amber-500 cursor-pointer"
                    >
                      {duplicateTabsCount} dup · Tidy
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-history'))}
                  className="h-6 pl-2.5 pr-1 rounded-full bg-muted/70 dark:bg-white/[0.06] hover:bg-muted dark:hover:bg-white/[0.11] text-[10.5px] font-semibold text-foreground/80 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Timeline</span>
                  <span className="w-4 h-4 rounded-full bg-foreground text-background flex items-center justify-center">
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </span>
                </button>
              </header>
              <div className="flex-1 flex flex-col justify-center">{jumpBackInContent}</div>
            </section>

            <div className={`${isPaneCompact ? '' : 'lg:col-span-5'} flex flex-col`}>{notesCard}</div>

            {/* Compact bottom strip: Saved Splits (if any) */}
            {splitsCount > 0 && <div className="lg:col-span-12 flex flex-col">{splitsCard}</div>}

            {downloadsCard && <div className="lg:col-span-12">{downloadsCard}</div>}
          </div>
        )}

        <FloatingLibraryDock />
      </div>
    </>
  )
}

/**
 * 5. KRONGDEVS FRAMED — Inspired by https://www.krongdevs.org/
 * Full-bleed rounded hero frame with inverted top-right & bottom-left corner cutouts,
 * left stacked uppercase display hero (white + accent highlight), right vertical 01/02 rail,
 * bottom-left stats notch, bottom-right floating glass card, and below-the-fold workspace bento.
 */
export const KrongDevsStartLayout: React.FC<SharedStartLayoutProps> = (p) => {
  const {
    paneWidth = 0,
    spaceName,
    accent,
    engineColor,
    time,
    date,
    greetingText,
    openTabsCount,
    splitsCount,
    compactMode,
    showClockGreeting,
    showQuickEngines,
    showShortcuts,
    showBento,
    showNavLinks = true,
    hiddenNavLinks = [],
    hiddenCount,
    wallpaper,
    customBgUrl,
    bgDim,
    privacyBlockedCount,
    duplicateTabsCount = 0,
    onCleanDuplicates,
    onReorderPinned,
    onEditPinned,
    shortcuts,
    renderSiteIcon,
    onOpenUrl,
    onPinShortcut,
    onUnpinShortcut,
    onHideShortcut,
    onRestoreShortcuts,
    headerControls,
    customizeTrigger,
    searchHub,
    themeScene,
    themeSceneLabel = 'Browser Base Theme',
    newYearCountdown,
    enginePills,
    addShortcutButton,
    jumpBackInHeaderTabs,
    jumpBackInContent,
    notesCard,
    splitsCard,
    downloadsCard
  } = p

  const isPaneCompact = paneWidth > 0 && paneWidth < 1050
  const isPaneNarrow = paneWidth > 0 && paneWidth < 680
  const wallpaperGrad = getWallpaperGradient(wallpaper, accent, engineColor)
  // Blend small accent text toward the theme foreground for bright and muted presets.
  const accentText = `color-mix(in srgb, ${accent} 45%, hsl(var(--foreground)))`
  const heroRef = React.useRef<HTMLElement>(null)
  const workspaceRef = React.useRef<HTMLElement>(null)
  const [rightCardTab, setRightCardTab] = React.useState<'activity' | 'notes'>('activity')
  const [rightCardPaused, setRightCardPaused] = React.useState(false)

  // Automatically rotate between Activity and Notes inside the bottom-right glass card
  React.useEffect(() => {
    if (!showBento || rightCardPaused) return
    const timer = window.setInterval(() => {
      setRightCardTab((prev) => (prev === 'activity' ? 'notes' : 'activity'))
    }, 8000)
    return () => window.clearInterval(timer)
  }, [showBento, rightCardPaused])

  // Split greeting so the final word pops in the accent color, matching the KrongDevs hero rhythm
  const greetingWords = greetingText.trim().split(/\s+/).filter(Boolean)
  const greetingLead = greetingWords.length > 1 ? greetingWords.slice(0, -1).join(' ') : ''
  const greetingTail = greetingWords.length > 0 ? greetingWords[greetingWords.length - 1] : ''

  // Split 12h clock time into display digits + subtle AM/PM period pill (no-op for 24h strings)
  const timeParts = time.trim().split(/\s+/)
  const timeDigits = timeParts[0] ?? time
  const timePeriod = timeParts.slice(1).join(' ')

  const hasCustomWallpaper = Boolean(customBgUrl || isWallpaper(wallpaper))
  const statCount = privacyBlockedCount > 0 ? formatCompactCount(privacyBlockedCount) : String(shortcuts.length)
  const statLabel = privacyBlockedCount > 0 ? 'Blocked Trackers' : 'Quick Sites'

  const scrollToWorkspace = (): void => {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      {hasCustomWallpaper && <Wallpaper wallpaper={wallpaper} url={customBgUrl} dim={bgDim} />}

      <div className="relative w-full flex-1 flex flex-col gap-5 px-2.5 sm:px-4 py-2.5 sm:py-3.5 select-none bg-background/0">
        {/* Framed Full-Bleed Hero Canvas */}
        <section
          ref={heroRef}
          className={`relative w-full flex-1 flex flex-col justify-between rounded-[26px] sm:rounded-[30px] overflow-hidden shadow-[0_20px_60px_-28px_rgba(15,23,42,0.24)] dark:shadow-[0_28px_80px_-28px_rgba(0,0,0,0.6)] ${
            compactMode ? 'min-h-[540px]' : 'min-h-[620px]'
          } ${
            hasCustomWallpaper
              ? 'bg-card/35 dark:bg-[#090b11]/45'
              : 'bg-card dark:bg-[#090b11]'
          }`}
        >
          {/* Keep the center light behind the search engine labels. */}
          {!hasCustomWallpaper && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
              <div
                className="absolute inset-0 dark:hidden"
                style={{
                  background: wallpaperGrad
                    ? `radial-gradient(ellipse 95% 58% at 58% 12%, ${accent}24, transparent 70%), radial-gradient(ellipse 80% 42% at 62% 94%, ${engineColor}18, transparent 70%), linear-gradient(180deg, #edf2fa, #fafbfe 48%, #f2f4f9)`
                    : 'linear-gradient(180deg, #eef1f6, #fafbfc 48%, #eef1f6)'
                }}
              />
              {/* Twilight sky-to-water reflection wash */}
              <div
                className="absolute inset-0 hidden dark:block"
                style={{
                  background: wallpaperGrad
                    ? `radial-gradient(ellipse 95% 58% at 58% 18%, ${accent}38 0%, transparent 62%), radial-gradient(ellipse 80% 42% at 62% 84%, ${engineColor}2e 0%, transparent 66%), linear-gradient(180deg, rgba(145,112,126,0.28) 0%, rgba(18,16,24,0.88) 44%, rgba(5,6,10,0.96) 58%, rgba(132,102,118,0.24) 100%)`
                    : 'linear-gradient(180deg, rgba(145,112,126,0.22) 0%, rgba(15,17,24,0.92) 48%, rgba(5,6,10,0.98) 100%)'
                }}
              />
              {/* Subtle left vignette for crisp typography contrast */}
              <div
                className="absolute inset-0 hidden dark:block dark:opacity-90"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(8,10,16,0.86) 0%, rgba(8,10,16,0.52) 44%, rgba(8,10,16,0.14) 76%, rgba(8,10,16,0.4) 100%)'
                }}
              />
            </div>
          )}

          {/* Subtle readability scrim when custom wallpaper is active */}
          {hasCustomWallpaper && (
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/70 via-background/55 via-[55%] to-background/30 dark:from-[#080a10]/[0.72] dark:via-[#080a10]/[0.34] dark:to-[#080a10]/[0.28]"
              aria-hidden
            />
          )}

          {/* TOP-RIGHT INVERTED CORNER NOTCH (signature KrongDevs cutout) */}
          <div className="absolute top-0 right-0 z-30 flex items-center gap-1.5 pl-4 pr-4 sm:pr-5 pt-2.5 pb-2.5 rounded-bl-[24px] bg-background">
            {/* Top-left concave fillet */}
            <svg
              className="pointer-events-none absolute top-0 right-full w-5 h-5 text-background"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden
            >
              <path d="M 20 0 L 0 0 A 20 20 0 0 1 20 20 Z" />
            </svg>
            {/* Bottom-right concave fillet */}
            <svg
              className="pointer-events-none absolute top-full right-0 w-5 h-5 text-background"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden
            >
              <path d="M 20 0 L 0 0 A 20 20 0 0 1 20 20 Z" />
            </svg>

            {headerControls}
            {customizeTrigger}
          </div>

          {/* TOP-LEFT BRAND & NAV BAR */}
          <header
            className={`relative z-20 flex items-center gap-5 pt-4 sm:pt-5 ${
              isPaneNarrow ? 'pl-4 pr-36' : 'pl-6 sm:pl-8 pr-56'
            }`}
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 border bg-background/55 dark:bg-black/45 backdrop-blur-md shadow-sm"
              style={{ borderColor: `${accent}88` }}
            >
              <AppIconImage alt="Kunlong" className="w-5 h-5 shrink-0" draggable={false} />
            </div>

            {showNavLinks && (() => {
              const visibleNavLinks = isPaneCompact
                ? []
                : LIBRARY_LINKS.slice(0, 4).filter((item) => !hiddenNavLinks.includes(item.label))
              const hasLinks = visibleNavLinks.length > 0

              if (!hasLinks) {
                return (
                  <div className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }}
                    />
                    <span className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.16em] text-foreground/90 whitespace-nowrap">
                      {spaceName || 'Home'}
                    </span>
                  </div>
                )
              }

              return (
                <nav
                  aria-label="KrongDevs start navigation"
                  className="flex items-center gap-3.5 min-w-0"
                >
                  {/* Active space: clean architectural label with glowing bottom indicator */}
                  <span className="relative inline-flex items-center gap-2 py-1 text-xs font-bold uppercase tracking-[0.18em] text-foreground whitespace-nowrap">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }}
                    />
                    {spaceName || 'Home'}
                    <span
                      className="pointer-events-none absolute left-0 right-0 -bottom-0.5 h-[1.5px] rounded-full"
                      style={{
                        background: `linear-gradient(90deg, ${accent}, ${accent}33)`
                      }}
                      aria-hidden
                    />
                  </span>

                  <span
                    className="hidden lg:block h-4 w-px bg-foreground/15 shrink-0"
                    aria-hidden
                  />

                  {/* Minimal rounded-xl glass link strip (no nested pill borders) */}
                  <div className="hidden lg:flex items-center gap-0.5 p-1 rounded-xl border border-border/50 dark:border-white/[0.08] bg-background/40 dark:bg-[#090c14]/50 backdrop-blur-md">
                    {visibleNavLinks.map(({ label, icon: Icon, event }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => window.dispatchEvent(new CustomEvent(event))}
                        className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-medium text-foreground/65 hover:text-foreground hover:bg-foreground/[0.06] dark:hover:bg-white/[0.08] transition-all duration-150 cursor-pointer whitespace-nowrap"
                      >
                        <Icon className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </nav>
              )
            })()}
          </header>

          {/* RIGHT-EDGE VERTICAL SECTION RAIL (01 / 02 — synced with Activity / Notes) */}
          <div
            className="hidden lg:flex flex-col items-center gap-2 absolute right-5 top-1/2 -translate-y-1/2 z-20 text-[10px] font-bold tabular-nums"
          >
            <button
              type="button"
              onClick={() => {
                setRightCardTab('activity')
                heroRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
              className={`px-1 py-0.5 rounded-sm outline-none focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30 transition-colors cursor-pointer ${
                rightCardTab === 'activity' ? '' : 'text-foreground/80 hover:text-foreground'
              }`}
              style={rightCardTab === 'activity' ? { color: accentText } : undefined}
              title="Switch to Activity"
              aria-pressed={rightCardTab === 'activity'}
            >
              01
            </button>
            <span className="relative w-px h-28 bg-border/60 dark:bg-white/20">
              <span
                className="absolute top-0 left-[-0.5px] w-[2px] h-11 rounded-full transition-transform duration-300 ease-out"
                style={{
                  backgroundColor: accent,
                  transform: rightCardTab === 'notes' ? 'translateY(68px)' : 'translateY(0)'
                }}
              />
            </span>
            <button
              type="button"
              onClick={() => {
                if (showBento) {
                  setRightCardTab('notes')
                } else if (splitsCount > 0 || downloadsCard) {
                  scrollToWorkspace()
                }
              }}
              className={`px-1 py-0.5 rounded-sm outline-none focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30 transition-colors ${
                showBento || splitsCount > 0 || downloadsCard
                  ? 'cursor-pointer'
                  : 'cursor-default opacity-50'
              } ${
                rightCardTab === 'notes' ? '' : 'text-foreground/80 hover:text-foreground'
              }`}
              style={rightCardTab === 'notes' ? { color: accentText } : undefined}
              title={showBento ? 'Switch to Notes' : undefined}
              aria-pressed={rightCardTab === 'notes'}
            >
              02
            </button>
          </div>

          {/* CENTER HERO STAGE */}
          <div className="relative z-20 my-auto flex flex-col gap-5 py-8">
            <div
              className={`flex items-center justify-between gap-6 ${
                isPaneNarrow ? 'px-4' : 'px-6 sm:px-10 lg:px-12'
              }`}
            >
              <div className="flex flex-col gap-4 max-w-[680px] min-w-0">
                {showClockGreeting && (
                  <div className="relative pl-5 sm:pl-6">
                    {/* Crisp vertical accent rail */}
                    <span
                      className="pointer-events-none absolute left-0 top-1 bottom-1 w-[2px] rounded-full"
                      style={{
                        background: `linear-gradient(180deg, ${accent}, ${accent}40 70%, transparent)`
                      }}
                      aria-hidden
                    />

                    {/* Quiet uppercase greeting kicker above the clock */}
                    <h1 className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] leading-none mb-3">
                      {greetingLead && (
                        <span className="text-foreground/60 mr-1.5">{greetingLead}</span>
                      )}
                      <span className="font-bold" style={{ color: accentText }}>
                        {greetingTail}
                      </span>
                    </h1>

                    {/* Swiss-editorial clock row: light display digits + hairline + stacked period/date */}
                    <div className="flex items-stretch gap-4 sm:gap-5">
                      <div
                        className={`font-extralight tracking-[-0.05em] leading-[0.84] text-foreground tabular-nums drop-shadow-[0_4px_20px_rgba(0,0,0,0.3)] ${
                          isPaneNarrow
                            ? 'text-5xl'
                            : compactMode
                            ? 'text-6xl sm:text-[70px]'
                            : 'text-[66px] sm:text-[82px] xl:text-[94px]'
                        }`}
                      >
                        {timeDigits}
                      </div>

                      {(timePeriod || date) && (
                        <div className="flex flex-col justify-between py-1 pl-4 border-l border-foreground/15">
                          {timePeriod ? (
                            <span
                              className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] leading-none"
                              style={{ color: accentText }}
                            >
                              {timePeriod}
                            </span>
                          ) : (
                            <span />
                          )}
                          {date && (
                            <span className="text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.16em] text-foreground/60 whitespace-nowrap leading-none tabular-nums">
                              {date}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {newYearCountdown && (
                  <div className="w-fit">{newYearCountdown}</div>
                )}
              </div>

              {/* Collector / Seasonal ThemeScene — Architectural showcase frame balanced opposite the clock */}
              {themeScene && !isPaneCompact && (
                <div
                  className="hidden lg:flex items-center justify-end shrink-0 w-[440px] xl:w-[560px] 2xl:w-[620px] mr-4"
                  style={{ '--kd-accent': accent } as React.CSSProperties}
                >
                  <div className="group relative w-full transition-transform duration-500 ease-out hover:-translate-y-0.5">
                    {/* Ambient accent halo behind the showcase frame */}
                    <div
                      className="pointer-events-none absolute -inset-3 rounded-[28px] blur-2xl opacity-25 transition-opacity duration-500 group-hover:opacity-45"
                      style={{
                        background: `radial-gradient(65% 80% at 30% 50%, ${accent}66, transparent 70%), radial-gradient(55% 75% at 80% 45%, ${accent}33, transparent 72%)`
                      }}
                      aria-hidden
                    />

                    {/* Outer beveled dark-glass chassis */}
                    <div className="relative rounded-[22px] border border-border/60 dark:border-white/[0.12] bg-background/45 dark:bg-[#07090f]/60 backdrop-blur-xl p-2 shadow-[0_22px_54px_-18px_rgba(0,0,0,0.45)] dark:shadow-[0_28px_68px_-20px_rgba(0,0,0,0.8)] ring-1 ring-inset ring-white/[0.05]">
                      {/* Top specular edge highlight */}
                      <div
                        className="pointer-events-none absolute inset-x-10 top-0 h-px opacity-75"
                        style={{
                          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`
                        }}
                        aria-hidden
                      />

                      {/* Signature architectural corner brackets (radius matched to outer rounded-[22px]) */}
                      <span
                        className="pointer-events-none absolute top-0 left-0 w-6 h-6 rounded-tl-[22px] border-t-[1.5px] border-l-[1.5px] opacity-85"
                        style={{ borderColor: accent }}
                        aria-hidden
                      />
                      <span
                        className="pointer-events-none absolute top-0 right-0 w-6 h-6 rounded-tr-[22px] border-t-[1.5px] border-r-[1.5px] opacity-85"
                        style={{ borderColor: accent }}
                        aria-hidden
                      />
                      <span
                        className="pointer-events-none absolute bottom-0 left-0 w-6 h-6 rounded-bl-[22px] border-b-[1.5px] border-l-[1.5px] opacity-85"
                        style={{ borderColor: accent }}
                        aria-hidden
                      />
                      <span
                        className="pointer-events-none absolute bottom-0 right-0 w-6 h-6 rounded-br-[22px] border-b-[1.5px] border-r-[1.5px] opacity-85"
                        style={{ borderColor: accent }}
                        aria-hidden
                      />

                      {/* Micro header strip */}
                      <div className="flex items-center justify-between px-2 pb-1.5">
                        <div className="inline-flex items-center gap-1.5">
                          <span
                            className="w-1.5 h-1.5 rounded-full animate-pulse"
                            style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }}
                          />
                          <span className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-foreground/75">
                            {themeSceneLabel}
                          </span>
                        </div>
                        <span
                          className="text-[9px] font-semibold uppercase tracking-[0.16em] px-2 py-0.5 rounded-full border"
                          style={{
                            color: accentText,
                            borderColor: `${accent}45`,
                            backgroundColor: `${accent}14`
                          }}
                        >
                          Active Theme
                        </span>
                      </div>

                      {/* Inner framed theme banner (fixed 560/128 height so switching themes never jumps layout) */}
                      <div className="relative aspect-[560/128] flex items-center justify-center overflow-hidden rounded-[15px] border border-border/50 dark:border-white/[0.1] bg-black/20 shadow-inner [&_.theme-scene]:!max-w-full [&_.theme-scene]:!max-h-full [&_.theme-scene]:!w-full [&_.theme-scene]:!rounded-[14px] [&_.theme-scene]:!shadow-none [&_.theme-scene]:transition-transform [&_.theme-scene]:duration-700 [&_.theme-scene]:ease-out group-hover:[&_.theme-scene]:scale-[1.02]">
                        {themeScene}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Centered 80%-width Search Bar & Engine Strip */}
            <div
              className="w-[80%] mx-auto space-y-2.5"
              style={{ '--kd-accent': accent } as React.CSSProperties}
            >
              <div className="[&>form]:mb-0 [&>form]:max-w-none [&>form>div:nth-of-type(1)]:rounded-full [&>form>div:nth-of-type(2)]:rounded-full [&>form>div:nth-of-type(3)]:rounded-full [&>form>div:nth-of-type(3)]:h-[52px] [&>form>div:nth-of-type(3)]:bg-background/92 dark:[&>form>div:nth-of-type(3)]:bg-[#0e1018]/92 [&>form>div:nth-of-type(3)]:border-border/60 dark:[&>form>div:nth-of-type(3)]:border-white/[0.12] [&>form>div:nth-of-type(3)]:shadow-none [&>form>div:nth-of-type(3)>div:first-child]:hidden">
                {searchHub}
              </div>

              {showQuickEngines && (
                <div className="flex items-center justify-center flex-wrap gap-x-5 gap-y-1 [&_button]:!h-6 [&_button]:!px-0 [&_button]:!bg-transparent [&_button]:!border-0 [&_button]:!rounded-none [&_button]:!shadow-none [&_button]:text-[11px] [&_button]:font-medium [&_button]:!text-foreground/80 [&_button:hover]:!text-foreground [&_button]:transition-colors [&_button[aria-pressed='true']]:!text-foreground [&_button[aria-pressed='true']]:font-semibold [&_button[aria-pressed='true']]:relative [&_button[aria-pressed='true']]:after:content-[''] [&_button[aria-pressed='true']]:after:absolute [&_button[aria-pressed='true']]:after:left-0 [&_button[aria-pressed='true']]:after:right-0 [&_button[aria-pressed='true']]:after:-bottom-0.5 [&_button[aria-pressed='true']]:after:h-[1.5px] [&_button[aria-pressed='true']]:after:rounded-full [&_button[aria-pressed='true']]:after:bg-[var(--kd-accent)]">
                  {enginePills}
                </div>
              )}
            </div>

            {/* Unified, architectural glass Hero Action Dock (centered under search bar) */}
            <div className="flex items-center justify-center px-4 pt-1.5">
              <div className="relative inline-flex items-center flex-wrap justify-center gap-2 p-1.5 rounded-2xl border border-border/60 dark:border-white/[0.12] bg-background/50 dark:bg-[#090c14]/70 backdrop-blur-xl shadow-[0_16px_40px_-16px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white/[0.05]">
                {/* Subtle top specular hairline */}
                <div
                  className="pointer-events-none absolute inset-x-6 top-0 h-px opacity-60"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${accent}, transparent)`
                  }}
                  aria-hidden
                />

                {/* Cohesive Timeline CTA with crisp accent icon tile */}
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-history'))}
                  className="group h-9 pl-1.5 pr-3 rounded-xl inline-flex items-center gap-2.5 hover:bg-foreground/[0.06] dark:hover:bg-white/[0.07] transition-all duration-200 cursor-pointer shrink-0"
                  title="Open browsing timeline"
                >
                  <span
                    className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 shadow-sm"
                    style={{
                      backgroundColor: accent,
                      color: '#0b0e14',
                      boxShadow: `0 0 14px ${accent}55`
                    }}
                  >
                    <Play className="w-3 h-3 fill-current ml-0.5" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/90 group-hover:text-foreground whitespace-nowrap">
                    Timeline
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/60 transition-all duration-200 group-hover:text-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>

                {showShortcuts && (
                  <>
                    <span
                      className="h-5 w-px bg-border/60 dark:bg-white/[0.12] shrink-0"
                      aria-hidden
                    />

                    <div className="flex items-center gap-1.5 pr-0.5">
                      {shortcuts.slice(0, 6).map((s) => {
                        const label = s.pinned ? s.title : shortHostLabel(s.host)
                        return (
                          <div
                            key={s.pinned ? s.id : s.origin}
                            role="button"
                            tabIndex={0}
                            draggable={s.pinned && !!onReorderPinned}
                            onDragStart={(e) => {
                              if (s.pinned) e.dataTransfer.setData('text/plain', s.id)
                            }}
                            onDragOver={(e) => {
                              if (s.pinned && onReorderPinned) e.preventDefault()
                            }}
                            onDrop={(e) => {
                              if (!s.pinned || !onReorderPinned) return
                              e.preventDefault()
                              const fromId = e.dataTransfer.getData('text/plain')
                              if (fromId && fromId !== s.id) onReorderPinned(fromId, s.id)
                            }}
                            onClick={(e) => onOpenUrl(s.url, e.ctrlKey || e.metaKey)}
                            onAuxClick={(e) => {
                              if (e.button === 1) {
                                e.preventDefault()
                                onOpenUrl(s.url, true)
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') onOpenUrl(s.url, e.ctrlKey || e.metaKey)
                            }}
                            className={`group relative w-9 h-9 rounded-xl bg-foreground/[0.04] dark:bg-white/[0.05] border border-border/50 dark:border-white/[0.08] hover:bg-foreground/[0.09] dark:hover:bg-white/[0.12] hover:border-border/80 dark:hover:border-white/[0.2] hover:-translate-y-0.5 flex items-center justify-center transition-all duration-200 shadow-sm ${
                              s.pinned && onReorderPinned ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                            }`}
                            title={`${label}\n${s.url}`}
                            aria-label={label}
                          >
                            {renderSiteIcon(s, 17)}

                            {s.pinned ? (
                              <div className="opacity-0 group-hover:opacity-100 absolute -top-2 -right-2 flex items-center gap-0.5 transition-opacity z-10">
                                {onEditPinned && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      onEditPinned(s)
                                    }}
                                    className="w-4 h-4 rounded-full bg-popover border border-border/80 flex items-center justify-center text-muted-foreground hover:text-foreground shadow-sm cursor-pointer"
                                    title="Edit shortcut"
                                  >
                                    <Pencil className="w-2 h-2" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    onUnpinShortcut(s.id)
                                  }}
                                  className="w-4 h-4 rounded-full bg-popover border border-border/80 flex items-center justify-center text-muted-foreground hover:text-destructive shadow-sm cursor-pointer"
                                  title="Unpin shortcut"
                                >
                                  <PinOff className="w-2 h-2" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onHideShortcut(s.origin)
                                }}
                                className="opacity-0 group-hover:opacity-100 absolute -top-2 -right-2 w-4 h-4 rounded-full bg-popover border border-border/80 flex items-center justify-center text-muted-foreground hover:text-foreground shadow-sm cursor-pointer transition-opacity z-10"
                                title="Remove shortcut"
                              >
                                <X className="w-2 h-2" />
                              </button>
                            )}
                          </div>
                        )
                      })}

                      <div className="[&>button]:!w-9 [&>button]:!h-9 [&>button]:!min-h-0 [&>button]:!p-0 [&>button]:!gap-0 [&>button]:!rounded-xl [&>button]:!border [&>button]:!border-dashed [&>button]:!border-border/70 dark:[&>button]:!border-white/[0.18] [&>button]:!bg-transparent [&>button]:hover:!bg-foreground/[0.06] dark:[&>button]:hover:!bg-white/[0.08] [&>button]:hover:!border-solid [&>button]:!transition-all [&>button>span]:sr-only">
                        {addShortcutButton}
                      </div>

                      {hiddenCount > 0 && (
                        <button
                          type="button"
                          onClick={onRestoreShortcuts}
                          className="h-9 px-2.5 rounded-xl border border-border/50 dark:border-white/[0.08] bg-foreground/[0.04] dark:bg-white/[0.04] text-[10.5px] font-semibold text-muted-foreground/85 hover:text-foreground hover:bg-foreground/[0.09] dark:hover:bg-white/[0.1] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          +{hiddenCount}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* BOTTOM ROW: Bottom-Left Inverted Stats Notch + Bottom-Right Floating Glass Card */}
          <div className={`relative z-20 flex items-end justify-between gap-4 ${isPaneCompact ? 'flex-col items-stretch' : 'flex-row'}`}>
            {/* Spacer for the absolutely positioned bottom-left notch on desktop */}
            <div className="hidden lg:block w-[360px] h-[68px] shrink-0" aria-hidden />

            {/* Mobile/compact inline stats pill */}
            <div className="lg:hidden flex items-center gap-5 px-4 py-3 mx-4 rounded-2xl bg-background/90 border border-border/60 dark:border-white/10 w-fit">
              <div>
                <div className="text-sm font-extrabold tabular-nums leading-none" style={{ color: accentText }}>
                  {openTabsCount}
                </div>
                <div className="text-[10px] text-muted-foreground mt-1">Open Tabs</div>
              </div>
              <span className="h-6 w-px bg-border/60 dark:bg-white/15" aria-hidden />
              <div>
                <div className="text-sm font-extrabold tabular-nums leading-none" style={{ color: accentText }}>
                  {splitsCount}
                </div>
                <div className="text-[10px] text-muted-foreground mt-1">Splits</div>
              </div>
              <span className="h-6 w-px bg-border/60 dark:bg-white/15" aria-hidden />
              <div>
                <div className="text-sm font-extrabold tabular-nums leading-none" style={{ color: accentText }}>
                  {statCount}
                </div>
                <div className="text-[10px] text-muted-foreground mt-1">{statLabel}</div>
              </div>
            </div>

            {/* Bottom-Right Floating Glass Card (echoing "EXPLORE KRONGDEVS" card) */}
            <div
              className={`w-full flex flex-col gap-2.5 ${
                isPaneCompact ? 'px-4 pb-4' : 'lg:w-[390px] xl:w-[420px] pr-6 sm:pr-8 pb-6 sm:pb-7'
              }`}
            >
              <div
                className="rounded-[22px] border border-border/65 dark:border-white/[0.12] bg-card/[0.88] dark:bg-[#11131d]/[0.82] backdrop-blur-2xl p-4 sm:p-5 shadow-[0_16px_40px_-18px_rgba(15,23,42,0.24)] dark:shadow-[0_20px_50px_-18px_rgba(0,0,0,0.75)] flex flex-col gap-3"
                onMouseEnter={() => setRightCardPaused(true)}
                onMouseLeave={() => setRightCardPaused(false)}
                onFocusCapture={() => setRightCardPaused(true)}
                onBlurCapture={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setRightCardPaused(false)
                  }
                }}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className="text-[10.5px] font-bold uppercase tracking-[0.18em]"
                    style={{ color: accentText }}
                  >
                    Explore {spaceName || 'Kunlong'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {duplicateTabsCount > 0 && onCleanDuplicates && rightCardTab === 'activity' && (
                      <button
                        type="button"
                        onClick={onCleanDuplicates}
                        className="h-5 px-2 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-semibold text-amber-500 cursor-pointer"
                      >
                        {duplicateTabsCount} dup · Tidy
                      </button>
                    )}
                    {showBento && (
                      <div
                        className="inline-flex items-center p-0.5 rounded-full bg-muted/65 dark:bg-white/[0.06] border border-border/50 dark:border-white/[0.08]"
                        role="tablist"
                        aria-label="Card view switcher"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={rightCardTab === 'activity'}
                          onClick={() => setRightCardTab('activity')}
                          className={`h-5 px-2.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer outline-none focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30 ${
                            rightCardTab === 'activity'
                              ? 'bg-background dark:bg-white/[0.16] text-foreground shadow-2xs'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          Activity
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={rightCardTab === 'notes'}
                          onClick={() => setRightCardTab('notes')}
                          className={`h-5 px-2.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer outline-none focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30 ${
                            rightCardTab === 'notes'
                              ? 'bg-background dark:bg-white/[0.16] text-foreground shadow-2xs'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          Notes
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Fixed-height body slot so switching/auto-rotating never resizes the card */}
                <div className="h-[196px] flex flex-col min-h-0 overflow-hidden">
                  {!showBento || rightCardTab === 'activity' ? (
                    <div className="flex flex-col h-full min-h-0 gap-2.5">
                      {jumpBackInHeaderTabs && (
                        <div className="flex items-center flex-wrap gap-1.5 shrink-0">
                          {jumpBackInHeaderTabs}
                        </div>
                      )}
                      <div className="flex-1 min-h-0 overflow-y-auto pr-0.5" data-lenis-prevent>
                        {jumpBackInContent}
                      </div>
                    </div>
                  ) : (
                    <div
                      className="flex flex-col h-full min-h-0 [&>section]:h-full [&>section]:min-h-0 [&>section]:flex [&>section]:flex-col [&>section]:!p-0 [&>section]:!border-0 [&>section]:!bg-transparent [&>section]:!shadow-none [&>section]:!rounded-none [&>section]:!backdrop-blur-none [&>section>div[aria-hidden]]:hidden [&>section>header]:mb-2 [&>section>header]:shrink-0 [&>section>header]:gap-1.5 [&>section>header_h2]:text-[10px] [&>section>header_h2]:tracking-[0.08em] [&_textarea]:flex-1 [&_textarea]:!min-h-0 [&_textarea]:!h-full [&_textarea]:resize-none [&_textarea]:rounded-xl [&_textarea]:!bg-background/40 dark:[&_textarea]:!bg-black/25 [&_textarea]:!border-border/45 dark:[&_textarea]:!border-white/[0.08]"
                      data-lenis-prevent
                    >
                      {notesCard}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    showBento && (splitsCount > 0 || downloadsCard)
                      ? scrollToWorkspace()
                      : window.dispatchEvent(new CustomEvent('open-bookmarks'))
                  }
                  className="w-full h-9 rounded-full border text-xs font-semibold tracking-wide transition-all cursor-pointer hover:opacity-95"
                  style={{
                    borderColor: `${accent}75`,
                    color: accentText,
                    backgroundColor: `${accent}0f`
                  }}
                >
                  {showBento && (splitsCount > 0 || downloadsCard)
                    ? 'Explore Workspace'
                    : 'Explore Bookmarks'}
                </button>
              </div>
            </div>
          </div>

          {/* BOTTOM-LEFT INVERTED CORNER NOTCH (signature KrongDevs cutout with inner bordered stats pill) */}
          <div className="hidden lg:flex items-center absolute bottom-0 left-0 z-30 pl-3 pr-4 pt-3 pb-3 rounded-tr-[28px] bg-background">
            {/* Top-left concave fillet */}
            <svg
              className="pointer-events-none absolute bottom-full left-0 w-5 h-5 text-background"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden
            >
              <path d="M 0 20 L 0 0 A 20 20 0 0 0 20 20 Z" />
            </svg>
            {/* Bottom-right concave fillet */}
            <svg
              className="pointer-events-none absolute bottom-0 left-full w-5 h-5 text-background"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden
            >
              <path d="M 0 20 L 0 0 A 20 20 0 0 0 20 20 Z" />
            </svg>

            <div className="flex items-center gap-6 px-6 py-3 rounded-full border border-border/70 dark:border-white/[0.14] bg-muted/40 dark:bg-white/[0.04]">
              <div>
                <div className="text-base font-extrabold tabular-nums leading-none" style={{ color: accentText }}>
                  {openTabsCount}+
                </div>
                <div className="text-[10px] text-muted-foreground mt-1 whitespace-nowrap">
                  Open Tabs
                </div>
              </div>
              <span className="h-7 w-px bg-border/70 dark:bg-white/[0.14]" aria-hidden />
              <div>
                <div className="text-base font-extrabold tabular-nums leading-none" style={{ color: accentText }}>
                  {splitsCount}
                </div>
                <div className="text-[10px] text-muted-foreground mt-1 whitespace-nowrap">
                  Active Splits
                </div>
              </div>
              <span className="h-7 w-px bg-border/70 dark:bg-white/[0.14]" aria-hidden />
              <div>
                <div className="text-base font-extrabold tabular-nums leading-none" style={{ color: accentText }}>
                  {statCount}
                </div>
                <div className="text-[10px] text-muted-foreground mt-1 whitespace-nowrap">
                  {statLabel}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 02: Remaining Workspace Bento below the hero frame (Splits & Downloads) */}
        {showBento && (splitsCount > 0 || downloadsCard) && (
          <section
            ref={workspaceRef}
            id="krongdevs-workspace-section"
            className="grid gap-4 items-stretch grid-cols-1"
          >
            {splitsCount > 0 && <div className="flex flex-col min-w-0">{splitsCard}</div>}
            {downloadsCard && <div className="flex flex-col min-w-0">{downloadsCard}</div>}
          </section>
        )}

        <div className="xl:hidden">
          <FloatingLibraryDock />
        </div>
      </div>
    </>
  )
}
