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
  Puzzle,
  Settings2,
  ShieldCheck,
  Star,
  Video,
  X
} from 'lucide-react'
import browserLogo from '@/assets/logo-sm.png'

export type StartPageLayout = 'lumora' | 'zen' | 'cutout' | 'classic'
export type StartPageWallpaper = 'aurora' | 'midnight' | 'ocean' | 'sunset' | 'ember' | 'minimal'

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
  { id: 'zen', name: 'Scenic Focus', subtitle: 'Calm scenic minimal' },
  { id: 'cutout', name: 'Cutout Studio', subtitle: 'Twin stats + bento' },
  { id: 'classic', name: 'Notched Dashboard', subtitle: 'Centered 2×2 bento' }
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
    case 'zen':
      return (
        <svg
          viewBox="0 0 64 40"
          className="w-full h-9 rounded-md bg-background/60 dark:bg-black/40 border border-border/50 dark:border-white/[0.08] p-1"
          aria-hidden
        >
          <rect x="2" y="2" width="60" height="36" rx="5" fill={fill} opacity={softOp} />
          <rect x="40" y="2" width="22" height="6" rx="3" fill={fill} opacity={0.65} />
          <rect x="6" y="12" width="28" height="4.5" rx="2" fill={fill} opacity={op} />
          <rect x="6" y="19" width="20" height="3" rx="1.5" fill={fill} opacity={0.5} />
          <rect x="2" y="30" width="24" height="8" rx="3.5" fill={fill} opacity={op} />
          <rect x="41" y="22" width="18" height="13" rx="2.5" fill={fill} opacity={0.5} />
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
  activeMeeting: boolean
  compactMode: boolean
  showClockGreeting: boolean
  showQuickEngines: boolean
  showShortcuts: boolean
  showBento: boolean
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
  onLaunchMeeting: () => void
  headerControls?: React.ReactNode
  customizeTrigger: React.ReactNode
  searchHub: React.ReactNode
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

const LibraryNavBar: React.FC<{ compact?: boolean; paneWidth?: number }> = ({ compact = false, paneWidth = 0 }) => {
  // Hide completely in very narrow panes (3-pane / 4-pane split)
  if (paneWidth > 0 && paneWidth < 600) return null
  const iconOnly = paneWidth > 0 && paneWidth < 1080
  return (
    <nav aria-label="Quick library navigation" className="hidden xl:flex items-center gap-0.5 shrink-0">
      {LIBRARY_LINKS.map(({ label, icon: Icon, event }) => (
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
    <div className="inline-flex items-center flex-wrap justify-center gap-0.5 px-2 py-1.5 rounded-full bg-card/85 dark:bg-[#0e1017]/90 backdrop-blur-2xl border border-border/75 dark:border-white/[0.09] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.2)] dark:shadow-[0_18px_44px_-16px_rgba(0,0,0,0.85)] text-xs">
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
    activeMeeting,
    compactMode,
    showClockGreeting,
    showQuickEngines,
    showShortcuts,
    showBento,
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
    onLaunchMeeting,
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
      {customBgUrl ? (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
          <img
            src={customBgUrl}
            alt=""
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-background transition-opacity duration-300"
            style={{ opacity: Math.min(0.92, Math.max(0.15, bgDim / 100)) }}
          />
        </div>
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
            customBgUrl ? 'bg-card/65 dark:bg-[#09090b]/68' : 'bg-card/95 dark:bg-[#09090b]/95'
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
              <img
                src={browserLogo}
                alt="Kunlong"
                className="w-5 h-5 object-contain shrink-0"
                draggable={false}
              />
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
              <span className="text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.14em] text-foreground whitespace-nowrap truncate max-w-[140px]">
                {spaceName || 'Kunlong'}
              </span>
            </div>

            <LibraryNavBar paneWidth={paneWidth} />

            <div className="flex items-center gap-1.5 shrink-0">
              {headerControls}

              {/* Compact Meeting pill in header */}
              <button
                type="button"
                onClick={onLaunchMeeting}
                className={`h-7 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 border transition-all cursor-pointer shrink-0 ${
                  isPaneCompact ? 'w-7 justify-center px-0' : 'px-2.5'
                } ${
                  activeMeeting
                    ? 'bg-rose-500/15 border-rose-500/35 text-rose-500'
                    : 'bg-muted/60 dark:bg-white/[0.05] hover:bg-muted dark:hover:bg-white/[0.1] border-border/60 dark:border-white/[0.08] text-muted-foreground hover:text-foreground'
                }`}
                title={activeMeeting ? 'Manage active meeting' : 'Launch meeting mode'}
              >
                {activeMeeting ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                ) : (
                  <Video className="w-3 h-3" />
                )}
                {!isPaneCompact && <span className="hidden md:inline">{activeMeeting ? 'Live' : 'Meet'}</span>}
              </button>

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
                <div className="relative flex-1 flex flex-col rounded-[24px] border border-border/70 dark:border-white/[0.09] bg-muted/35 dark:bg-[#11131b]/95 overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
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
                  <div className="absolute bottom-0 right-0 z-20 flex items-center gap-2.5 pl-3.5 pr-3.5 pt-2 pb-2 rounded-tl-[20px] bg-card/95 dark:bg-[#09090b] border-t border-l border-border/50 dark:border-white/[0.08]">
                    {featuredShortcuts.length > 0 && (
                      <div className="flex items-center -space-x-2">
                        {featuredShortcuts.map((s) => (
                          <span
                            key={s.pinned ? s.id : s.origin}
                            className="w-6 h-6 rounded-full bg-muted dark:bg-[#191b25] border-2 border-card dark:border-[#09090b] flex items-center justify-center overflow-hidden"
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
                    <section className="relative flex-1 rounded-[24px] border border-border/70 dark:border-white/[0.08] bg-card/90 dark:bg-[#0e0f14]/90 p-4 sm:p-[18px] shadow-[0_8px_28px_-14px_rgba(0,0,0,0.12)] dark:shadow-[0_14px_38px_-16px_rgba(0,0,0,0.75)] flex flex-col">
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
                          onClick={onLaunchMeeting}
                          className="group flex flex-col justify-between p-3 rounded-2xl border border-border/60 dark:border-white/[0.07] bg-background/50 dark:bg-white/[0.03] hover:bg-muted/70 dark:hover:bg-white/[0.07] text-left transition-all cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className="w-7 h-7 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: `${accent}20`, color: accent }}
                            >
                              <Video className="w-3.5 h-3.5" />
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                          </div>
                          <div className="mt-3">
                            <div className="text-xs font-semibold text-foreground">
                              {activeMeeting ? 'Active meeting' : 'Meeting mode'}
                            </div>
                            <div className="text-[10.5px] text-muted-foreground">
                              Call + Space notes
                            </div>
                          </div>
                        </button>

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
 * 2. ZEN / SCENIC FOCUS (Images 3 & 4) — Polished Glass Edition
 * Calm full-bleed atmospheric frame, refined frosted corner notches,
 * left-aligned hero, bottom-left stats notch, bottom-right tabbed Activity card.
 */
export const ZenStartLayout: React.FC<SharedStartLayoutProps> = (p) => {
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
    shortcuts,
    showClockGreeting,
    showQuickEngines,
    wallpaper,
    customBgUrl,
    bgDim,
    privacyBlockedCount,
    duplicateTabsCount = 0,
    onCleanDuplicates,
    headerControls,
    customizeTrigger,
    searchHub,
    enginePills,
    jumpBackInHeaderTabs,
    jumpBackInContent,
    renderSiteIcon,
    onOpenUrl
  } = p

  const isPaneCompact = paneWidth > 0 && paneWidth < 1050
  const isPaneNarrow = paneWidth > 0 && paneWidth < 680
  const isPaneTiny = paneWidth > 0 && paneWidth < 400
  const wallpaperGrad = getWallpaperGradient(wallpaper, accent, engineColor)

  return (
    <>
      {customBgUrl ? (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
          <img src={customBgUrl} alt="" className="w-full h-full object-cover" />
          <div
            className="absolute inset-0 bg-background transition-opacity duration-300"
            style={{ opacity: Math.min(0.92, Math.max(0.15, bgDim / 100)) }}
          />
        </div>
      ) : wallpaperGrad ? (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
          <div
            className="absolute inset-0 opacity-[0.26] dark:opacity-[0.34] blur-[90px] transition-all duration-700"
            style={{ background: wallpaperGrad }}
          />
        </div>
      ) : null}

      <div className="relative w-full flex-1 flex flex-col p-3 sm:p-5 select-none">
        <div
          className={`relative flex-1 flex flex-col justify-between rounded-[28px] border border-border/75 dark:border-white/[0.12] backdrop-blur-2xl shadow-2xl overflow-hidden ${
            customBgUrl ? 'bg-card/55 dark:bg-[#090a10]/60' : 'bg-card/75 dark:bg-[#090a10]/85'
          }`}
        >
          {/* Top Bar with Refined Frosted Top-Right Notch */}
          <div className="relative z-30 flex items-center justify-between gap-3 px-5 sm:px-7 pt-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="inline-flex items-center gap-2 shrink-0 whitespace-nowrap">
                <img
                  src={browserLogo}
                  alt="Kunlong"
                  className="w-5 h-5 object-contain shrink-0"
                  draggable={false}
                />
                <SpaceDot accent={accent} />
                <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-foreground">
                  {spaceName || 'Kunlong'}
                </span>
              </div>
              <LibraryNavBar compact paneWidth={paneWidth} />
            </div>

            <div className="flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full bg-background/75 dark:bg-white/[0.06] border border-border/70 dark:border-white/[0.1] backdrop-blur-xl shadow-sm shrink-0">
              {headerControls}
              {customizeTrigger}
            </div>
          </div>

          {/* Right-Edge Subtle Vertical Indicator */}
          <div
            className="hidden xl:flex flex-col items-center gap-2 absolute right-6 top-1/2 -translate-y-1/2 z-20 text-[10px] font-bold text-muted-foreground/70 tabular-nums"
            aria-hidden
          >
            <span>01</span>
            <span className="relative w-px h-24 bg-border/80 dark:bg-white/15">
              <span
                className="absolute top-0 left-0 right-0 h-8 rounded-full"
                style={{ backgroundColor: accent }}
              />
            </span>
            <span>04</span>
          </div>

          {/* Spacious Left-Aligned Focal Hero */}
          <div className="relative z-20 w-full max-w-[780px] my-auto px-5 sm:px-10 py-6">
            {showClockGreeting && (
              <div className="mb-5">
                <div className="text-6xl sm:text-[78px] font-extrabold tracking-[-0.048em] tabular-nums leading-[0.9] bg-gradient-to-b from-foreground via-foreground to-foreground/65 bg-clip-text text-transparent">
                  {time}
                </div>
                <h1 className="mt-3 text-sm sm:text-base font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  {greetingText}
                </h1>
              </div>
            )}
            {searchHub}
            {showQuickEngines && (
              <div className="flex items-center flex-wrap gap-1 mt-3">{enginePills}</div>
            )}
            {shortcuts.length > 0 && (
              <div className="flex items-center flex-wrap gap-2 mt-5">
                {shortcuts.slice(0, 6).map((s) => (
                  <button
                    key={s.pinned ? s.id : s.origin}
                    type="button"
                    onClick={(e) => onOpenUrl(s.url, e.ctrlKey || e.metaKey)}
                    className="h-9 px-3 rounded-full bg-background/70 dark:bg-white/[0.06] hover:bg-background dark:hover:bg-white/[0.12] border border-border/60 dark:border-white/[0.1] inline-flex items-center gap-2 text-xs font-medium text-foreground/90 transition-all cursor-pointer capitalize"
                    title={s.url}
                  >
                    {renderSiteIcon(s, 15)}
                    <span className="max-w-[120px] truncate">
                      {s.pinned ? s.title : shortHostLabel(s.host)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Row: Frosted Stats Notch + Floating Tabbed Activity Card */}
          <div className={`relative z-10 flex ${isPaneCompact ? 'flex-col items-stretch' : 'flex-col lg:flex-row lg:items-end'} justify-between gap-4 px-5 sm:px-7 pb-5`}>
            <div className="inline-flex items-center gap-5 px-5 py-3 rounded-[20px] bg-background/80 dark:bg-white/[0.05] border border-border/70 dark:border-white/[0.1] backdrop-blur-2xl shadow-lg w-fit">
              <div>
                <div className="text-base font-extrabold text-foreground tabular-nums leading-none">
                  {openTabsCount}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">
                  Tabs
                </div>
              </div>
              <span className="h-6 w-px bg-border/80 dark:bg-white/15" aria-hidden />
              <div>
                <div className="text-base font-extrabold text-foreground tabular-nums leading-none">
                  {shortcuts.length}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">
                  Sites
                </div>
              </div>
              <span className="h-6 w-px bg-border/80 dark:bg-white/15" aria-hidden />
              <div>
                <div className="text-base font-extrabold text-foreground tabular-nums leading-none">
                  {splitsCount}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">
                  Splits
                </div>
              </div>
              {privacyBlockedCount > 0 && (
                <>
                  <span className="h-6 w-px bg-border/80 dark:bg-white/15" aria-hidden />
                  <div>
                    <div className="text-base font-extrabold text-emerald-500 tabular-nums leading-none flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {formatCompactCount(privacyBlockedCount)}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">
                      Blocked
                    </div>
                  </div>
                </>
              )}
              <span className="h-6 w-px bg-border/80 dark:bg-white/15 hidden sm:block" aria-hidden />
              <div className="hidden sm:block">
                <div className="text-xs font-bold text-foreground tabular-nums leading-none">
                  {date}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">
                  Today
                </div>
              </div>
            </div>

            <div className="w-full lg:w-[440px] rounded-[22px] border border-border/75 dark:border-white/[0.1] bg-background/80 dark:bg-[#0e1017]/85 backdrop-blur-2xl p-4 shadow-xl">
              <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                {jumpBackInHeaderTabs || (
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-foreground/85 flex items-center gap-1.5">
                    <HistoryIcon className="w-3.5 h-3.5" style={{ color: accent }} />
                    Jump back in
                  </span>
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
              {jumpBackInContent}
            </div>
          </div>

          <div className="xl:hidden px-4 pb-4">
            <FloatingLibraryDock />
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
    activeMeeting,
    showClockGreeting,
    showQuickEngines,
    showShortcuts,
    showBento,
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
    onLaunchMeeting,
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
      {customBgUrl ? (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
          <img src={customBgUrl} alt="" className="w-full h-full object-cover" />
          <div
            className="absolute inset-0 bg-background transition-opacity duration-300"
            style={{ opacity: Math.min(0.92, Math.max(0.15, bgDim / 100)) }}
          />
        </div>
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
            <img
              src={browserLogo}
              alt="Kunlong"
              className="w-5 h-5 object-contain shrink-0"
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
          <div className="px-2 py-1 rounded-full bg-card/70 dark:bg-white/[0.04] border border-border/60 dark:border-white/[0.08] hidden xl:block">
            <LibraryNavBar compact paneWidth={paneWidth} />
          </div>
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

          <div className={`${isPaneCompact ? '' : 'lg:col-span-5'} grid ${isPaneTiny ? 'grid-cols-1' : 'grid-cols-2'} gap-3.5`}>
            {/* Stat Card 1: Tabs & Shield */}
            <div className="rounded-[24px] border border-border/75 dark:border-white/[0.1] bg-card/85 dark:bg-[#11131b]/90 p-4 flex flex-col justify-between shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  Workspace
                </span>
                <Layers className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <div className="text-3xl font-extrabold text-foreground tabular-nums my-1">
                {openTabsCount}
                <span className="text-xs font-medium text-muted-foreground ml-1.5">tabs</span>
              </div>
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="text-muted-foreground">
                  {splitsCount} split{splitsCount === 1 ? '' : 's'}
                </span>
                {privacyBlockedCount > 0 && (
                  <span className="text-emerald-500 font-semibold inline-flex items-center gap-1 tabular-nums">
                    <ShieldCheck className="w-3 h-3" />
                    {formatCompactCount(privacyBlockedCount)}
                  </span>
                )}
              </div>
            </div>

            {/* Stat Card 2: Meeting Mode */}
            <div
              className="rounded-[24px] border border-border/70 dark:border-white/[0.1] p-4 flex flex-col justify-between shadow-lg"
              style={{
                background: `linear-gradient(145deg, ${accent}26, ${accent}0a 65%, transparent)`
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-foreground/75">
                  Meeting mode
                </span>
                {activeMeeting ? (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                ) : (
                  <Video className="w-3.5 h-3.5 text-foreground/70" />
                )}
              </div>
              <div className="text-xs font-medium text-foreground/85 leading-snug my-1">
                {activeMeeting ? 'Call live now' : 'Call + Space notes'}
              </div>
              <button
                type="button"
                onClick={onLaunchMeeting}
                className="h-7 px-3 rounded-full text-white text-[10.5px] font-bold inline-flex items-center justify-center gap-1 hover:opacity-90 transition-opacity cursor-pointer w-fit"
                style={{ backgroundColor: accent }}
              >
                {activeMeeting ? 'Manage' : 'Launch'}
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Panoramic Center Block */}
        <div
          className={`relative flex-1 rounded-[28px] border border-border/75 dark:border-white/[0.09] backdrop-blur-2xl p-5 sm:p-6 shadow-2xl flex flex-col gap-5 ${
            customBgUrl ? 'bg-card/65 dark:bg-[#0e1017]/72' : 'bg-card/85 dark:bg-[#0e1017]/95'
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
 * + tabbed Activity & Notes/Tasks grid + compact Meeting/Splits bar + floating dock.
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
    activeMeeting,
    compactMode,
    showClockGreeting,
    showQuickEngines,
    showShortcuts,
    showBento,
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
    onLaunchMeeting,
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
      {customBgUrl ? (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
          <img src={customBgUrl} alt="" className="w-full h-full object-cover" />
          <div
            className="absolute inset-0 bg-background transition-opacity duration-300"
            style={{ opacity: Math.min(0.92, Math.max(0.15, bgDim / 100)) }}
          />
        </div>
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
            customBgUrl ? 'bg-card/65 dark:bg-[#0e1017]/68' : 'bg-card/90 dark:bg-[#0e1017]/95'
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
              <img
                src={browserLogo}
                alt="Kunlong"
                className="w-4 h-4 object-contain shrink-0"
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
                  className={`group relative flex-1 min-w-[138px] h-14 px-3 rounded-2xl bg-card/85 dark:bg-[#10121a] border border-border/70 dark:border-white/[0.08] hover:border-border dark:hover:border-white/[0.18] flex items-center gap-2.5 shadow-2xs transition-all hover:-translate-y-0.5 ${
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
            <section className={`${isPaneCompact ? '' : 'lg:col-span-7'} rounded-[22px] border border-border/75 dark:border-white/[0.08] bg-card/90 dark:bg-[#0e0f14]/90 p-4 flex flex-col`}>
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

            {/* Compact bottom strip: Saved Splits (if any) + Meeting CTA */}
            {splitsCount > 0 && <div className="lg:col-span-7 flex flex-col">{splitsCard}</div>}
            <div className={splitsCount > 0 ? 'lg:col-span-5' : 'lg:col-span-12'}>
              <div className="rounded-[20px] border border-border/70 dark:border-white/[0.08] bg-card/85 dark:bg-[#0e0f14]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${accent}20`, color: accent }}
                  >
                    <Video className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-foreground flex items-center gap-2">
                      Meeting Mode
                      {activeMeeting && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9.5px] font-semibold bg-rose-500/15 text-rose-500">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                          Live
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      Open your call side-by-side with timestamped Space Notes.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onLaunchMeeting}
                  className="h-8 pl-3.5 pr-1.5 rounded-full text-xs font-semibold text-white inline-flex items-center gap-2 shadow-sm hover:opacity-95 transition-opacity cursor-pointer shrink-0"
                  style={{ background: `linear-gradient(135deg, ${accent}, ${accent}cc)` }}
                >
                  <span>{activeMeeting ? 'Manage call' : 'Launch meeting'}</span>
                  <span className="w-5 h-5 rounded-full bg-white text-black flex items-center justify-center">
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                </button>
              </div>
            </div>

            {downloadsCard && <div className="lg:col-span-12">{downloadsCard}</div>}
          </div>
        )}

        <FloatingLibraryDock />
      </div>
    </>
  )
}
