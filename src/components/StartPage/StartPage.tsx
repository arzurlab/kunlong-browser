import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Search,
  Columns2,
  FileText,
  Download,
  Video,
  X,
  History as HistoryIcon,
  Settings2,
  SlidersHorizontal,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Star,
  Plus,
  Pin,
  PinOff,
  Check,
  Clock,
  KeyRound,
  Puzzle,
  PanelRightOpen,
  Layers,
  Globe,
  FolderOpen,
  Headphones,
  Timer,
  Pause,
  Play,
  BookOpen,
  Trash2,
  CheckSquare,
  Square,
  ImagePlus,
  Sun,
  Moon,
  RotateCcw,
  Keyboard,
  Terminal
} from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'
import { useBrowserStore } from '@/store/useBrowserStore'
import { useSavedSplits } from '@/hooks/useSavedSplits'
import { api } from '@/lib/ipc'
import {
  SEARCH_ENGINES,
  DEFAULT_ENGINE,
  isSearchEngineId,
  isUrl,
  normalizeUrl,
  parseSearchBang,
  evaluateQuickAnswer,
  type SearchEngineId
} from '@/lib/searchEngines'
import {
  navigateFromStartPage,
  openStartSearchInNewTab,
  isStartPageUrl
} from '@/lib/startPage'
import { useSearchSuggestions } from '@/hooks/useSearchSuggestions'
import { openSavedSplit, removeSavedSplit } from '@/lib/savedSplits'
import { useMeetingStore } from '@/store/useMeetingStore'
import { usePomodoroStore } from '@/store/usePomodoroStore'
import { resolveIsDark } from '@/lib/theme'
import { useThemeStore } from '@/store/useThemeStore'
import { NewYearCountdown } from '@/components/NewYearCountdown'
import { ThemeScene } from '@/components/ThemeScene'
import { RewardBadge, WallpaperArt } from './RewardArt'
import { badges, wallpapers, isBadge, isWallpaper, type BadgeId } from '@shared/startPageRewards'
import { KhmerCornerArt } from '@/components/KhmerVillage'
import { LionDance } from '@/components/LionDance'
import { SeasonalEffects } from '@/components/SeasonalEffects'
import { soundscape, type SoundscapeType } from '@/lib/soundscapes'
import type { BookmarkItem, DownloadRecord, HistoryEntry, Tab } from '@/types/api'
import {
  EngineBrandGlyph,
  EngineSwitcherPopover,
  QuickAnswerCard,
  QUICK_SCOPE_ENGINES,
  DISPATCH_FOOTER_ENGINES,
  bangActionLabel
} from './SearchEngineCatalog'
import {
  LumoraStartLayout,
  ZenStartLayout,
  CutoutStartLayout,
  ClassicStartLayout,
  LAYOUT_OPTIONS,
  WALLPAPER_OPTIONS,
  LayoutPreviewThumb,
  type StartPageLayout,
  type StartPageWallpaper,
  type ShortcutTileData
} from './StartPageLayouts'

interface StartPageProps {
  // An empty space shows the same page before it has a tab to navigate.
  tab: { spaceId: string; id?: string }
  isActive: boolean
  paneStyle?: React.CSSProperties
  onFocusPane?: () => void
}

interface Shortcut {
  origin: string
  host: string
  title: string
  url: string
  favicon?: string | null
  score: number
}

interface PinnedShortcut {
  id: string
  title: string
  url: string
  origin: string
  host: string
}

interface RecentSearchItem {
  query: string
  engineId?: SearchEngineId
  timestamp: number
}

interface StartPageTask {
  id: string
  text: string
  done: boolean
}

interface StartPagePrefs {
  layout: StartPageLayout
  wallpaper: StartPageWallpaper
  badge: BadgeId | 'none' | 'auto'
  greetingName: string
  customBgUrl: string
  bgDim: number
  clock24h: boolean
  showSeconds: boolean
  showClockGreeting: boolean
  showQuickEngines: boolean
  showShortcuts: boolean
  showBento: boolean
  compactMode: boolean
}

interface LocalMatch {
  id: string
  kind: 'tab' | 'bookmark' | 'history'
  title: string
  url: string
  host: string
  origin: string
  favicon?: string | null
  tabId?: string
}

type SelectableRow =
  | { type: 'quick-answer'; value: string }
  | { type: 'local-match'; match: LocalMatch }
  | { type: 'suggestion'; text: string }
  | { type: 'recent-search'; item: RecentSearchItem }

const EMPTY_TABS: Tab[] = []

const HIDDEN_KEY = 'tct_start_hidden_shortcuts'
const PINNED_KEY = 'tct_start_pinned_shortcuts'
const RECENT_SEARCHES_KEY = 'tct_start_recent_searches'
const PREFS_KEY = 'tct_start_page_prefs'
const TASKS_KEY_PREFIX = 'tct_start_tasks_'

const DEFAULT_PREFS: StartPagePrefs = {
  layout: 'lumora',
  wallpaper: 'aurora',
  badge: 'auto',
  greetingName: '',
  customBgUrl: '',
  bgDim: 55,
  clock24h: false,
  showSeconds: false,
  showClockGreeting: true,
  showQuickEngines: true,
  showShortcuts: true,
  showBento: true,
  compactMode: false
}

function greeting(hour: number): string {
  if (hour < 5) return 'Good night'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

const AVATAR_COLORS = [
  '#6366f1',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
  '#8b5cf6',
  '#14b8a6'
]

function avatarColor(text: string): string {
  let h = 0
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

/** Site icon: the page's favicon, else a colored letter avatar */
const SiteIcon: React.FC<{
  origin: string
  host: string
  favicon?: string | null
  size?: number
}> = ({ origin, host, favicon, size = 22 }) => {
  const sources = useMemo(
    () => [
      ...new Set(
        [favicon, origin ? `${origin}/favicon.ico` : null].filter(
          (s): s is string => !!s && /^https?:|^data:/.test(s)
        )
      )
    ],
    [favicon, origin]
  )
  const [idx, setIdx] = useState(0)

  if (idx >= sources.length) {
    return (
      <span
        className="flex items-center justify-center rounded-lg text-white font-bold shadow-2xs shrink-0"
        style={{
          width: size,
          height: size,
          backgroundColor: avatarColor(host || '?'),
          fontSize: Math.max(10, size * 0.48)
        }}
      >
        {(host || '?').charAt(0).toUpperCase()}
      </span>
    )
  }

  return (
    <img
      key={sources[idx]}
      src={sources[idx]}
      alt=""
      style={{ width: size, height: size }}
      className="object-contain rounded-sm shrink-0"
      onError={() => setIdx((i) => i + 1)}
    />
  )
}

function loadHidden(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '[]')
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function saveHidden(list: string[]) {
  try {
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(list.slice(-200)))
  } catch {}
}

function loadPinnedShortcuts(): PinnedShortcut[] {
  try {
    const raw = JSON.parse(localStorage.getItem(PINNED_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return raw
      .filter(
        (x): x is PinnedShortcut =>
          !!x &&
          typeof x === 'object' &&
          typeof x.url === 'string' &&
          typeof x.origin === 'string'
      )
      .slice(0, 24)
  } catch {
    return []
  }
}

function savePinnedShortcuts(list: PinnedShortcut[]) {
  try {
    localStorage.setItem(PINNED_KEY, JSON.stringify(list.slice(0, 24)))
  } catch {}
}

function loadRecentSearches(): RecentSearchItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    const parsed: RecentSearchItem[] = []
    for (const entry of raw) {
      if (typeof entry === 'string' && entry.trim()) {
        parsed.push({ query: entry.trim(), timestamp: Date.now() })
      } else if (entry && typeof entry === 'object' && typeof entry.query === 'string' && entry.query.trim()) {
        parsed.push({
          query: entry.query.trim(),
          engineId: isSearchEngineId(entry.engineId) ? entry.engineId : undefined,
          timestamp: typeof entry.timestamp === 'number' ? entry.timestamp : Date.now()
        })
      }
    }
    return parsed.slice(0, 8)
  } catch {
    return []
  }
}

function saveRecentSearches(list: RecentSearchItem[]) {
  try {
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(list.slice(0, 8)))
  } catch {}
}

function isStartPageLayout(value: unknown): value is StartPageLayout {
  return value === 'lumora' || value === 'zen' || value === 'cutout' || value === 'classic'
}

function isStartPageWallpaper(value: unknown): value is StartPageWallpaper {
  return (
    isWallpaper(value) ||
    value === 'aurora' ||
    value === 'midnight' ||
    value === 'ocean' ||
    value === 'sunset' ||
    value === 'ember' ||
    value === 'minimal'
  )
}

function loadTasks(spaceId: string): StartPageTask[] {
  try {
    const raw = JSON.parse(localStorage.getItem(`${TASKS_KEY_PREFIX}${spaceId}`) || '[]')
    if (!Array.isArray(raw)) return []
    return raw.filter(
      (x): x is StartPageTask =>
        !!x && typeof x.id === 'string' && typeof x.text === 'string' && typeof x.done === 'boolean'
    )
  } catch {
    return []
  }
}

function saveTasks(spaceId: string, tasks: StartPageTask[]) {
  try {
    localStorage.setItem(`${TASKS_KEY_PREFIX}${spaceId}`, JSON.stringify(tasks.slice(0, 50)))
  } catch {}
}

function formatTimer(seconds: number): string {
  const m = Math.floor(Math.max(0, seconds) / 60)
  const s = Math.max(0, seconds) % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function loadPrefs(): StartPagePrefs {
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')
    if (!raw || typeof raw !== 'object') return DEFAULT_PREFS
    return {
      layout: isStartPageLayout(raw.layout) ? raw.layout : DEFAULT_PREFS.layout,
      badge: isBadge(raw.badge) || raw.badge === 'none' ? raw.badge : 'auto',
      wallpaper: isStartPageWallpaper(raw.wallpaper) ? raw.wallpaper : DEFAULT_PREFS.wallpaper,
      greetingName: typeof raw.greetingName === 'string' ? raw.greetingName : '',
      customBgUrl: typeof raw.customBgUrl === 'string' ? raw.customBgUrl : '',
      bgDim: typeof raw.bgDim === 'number' && Number.isFinite(raw.bgDim) ? raw.bgDim : DEFAULT_PREFS.bgDim,
      clock24h: typeof raw.clock24h === 'boolean' ? raw.clock24h : DEFAULT_PREFS.clock24h,
      showSeconds: typeof raw.showSeconds === 'boolean' ? raw.showSeconds : DEFAULT_PREFS.showSeconds,
      showClockGreeting:
        typeof raw.showClockGreeting === 'boolean' ? raw.showClockGreeting : DEFAULT_PREFS.showClockGreeting,
      showQuickEngines:
        typeof raw.showQuickEngines === 'boolean' ? raw.showQuickEngines : DEFAULT_PREFS.showQuickEngines,
      showShortcuts:
        typeof raw.showShortcuts === 'boolean' ? raw.showShortcuts : DEFAULT_PREFS.showShortcuts,
      showBento: typeof raw.showBento === 'boolean' ? raw.showBento : DEFAULT_PREFS.showBento,
      compactMode: typeof raw.compactMode === 'boolean' ? raw.compactMode : DEFAULT_PREFS.compactMode
    }
  } catch {
    return DEFAULT_PREFS
  }
}

function savePrefs(prefs: StartPagePrefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {}
}

/** "youtube.com" from "m.youtube.com"; hosts like localhost / IPs stay as they are */
function baseDomain(host: string): string {
  if (/^[\d.]+$/.test(host) || !host.includes('.')) return host
  return host.split('.').slice(-2).join('.')
}

/** Only trust a favicon served from the same site as the shortcut */
function faviconFor(favicon: string | null | undefined, u: URL): string | null {
  if (!favicon) return null
  if (favicon.startsWith('data:')) return favicon
  try {
    return baseDomain(new URL(favicon).hostname) === baseDomain(u.hostname) ? favicon : null
  } catch {
    return null
  }
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

const originOf = (url: string) => {
  try {
    return new URL(url).origin
  } catch {
    return ''
  }
}

function formatRelativeTime(iso: string | Date | undefined, nowMs: number): string {
  if (!iso) return ''
  const ts = typeof iso === 'string' ? Date.parse(iso) : iso.getTime()
  if (!Number.isFinite(ts)) return ''
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000))
  if (diffSec < 60) return 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay === 1) return 'Yesterday'
  if (diffDay < 7) return `${diffDay}d ago`
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function formatBytes(bytes: number | undefined): string {
  if (!bytes || bytes <= 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

function normalizeShortcutInputUrl(raw: string): URL | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const withProto = normalizeUrl(trimmed)
  try {
    const parsed = new URL(withProto)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
    if (!parsed.hostname) return null
    return parsed
  } catch {
    return null
  }
}

const BentoCard: React.FC<{
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  title: string
  accent?: string
  action?: React.ReactNode
  className?: string
  children: React.ReactNode
}> = ({ icon: Icon, title, accent, action, className = '', children }) => (
  <section
    className={`relative rounded-[24px] border border-border/75 dark:border-white/[0.08] bg-card/90 dark:bg-card/90 p-4 sm:p-[18px] shadow-[0_8px_28px_-14px_rgba(0,0,0,0.12)] dark:shadow-[0_14px_38px_-16px_rgba(0,0,0,0.75)] hover:border-border dark:hover:border-white/[0.15] transition-all duration-200 overflow-hidden flex flex-col ${className}`}
  >
    {/* Subtle top-edge accent gleam */}
    <div
      className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] opacity-80"
      style={{
        background: `linear-gradient(90deg, transparent, ${accent || 'currentColor'}65, transparent)`
      }}
      aria-hidden
    />
    <header className="relative flex items-center justify-between gap-2 mb-3 shrink-0">
      <h2 className="text-[11px] uppercase tracking-[0.09em] font-bold text-foreground/80 flex items-center gap-2 min-w-0">
        <span
          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 border border-border/50 dark:border-white/[0.08]"
          style={accent ? { backgroundColor: `${accent}1f`, color: accent } : undefined}
        >
          <Icon className="w-3.5 h-3.5" />
        </span>
        <span className="truncate">{title}</span>
      </h2>
      {action}
    </header>
    <div className="relative flex-1 min-h-0 flex flex-col">{children}</div>
  </section>
)

/**
 * Kunlong Start Page: atmospheric multi-engine search hub, pinned + smart shortcuts,
 * and inline workspace Bento grid (recent activity, live space scratchpad, split layouts, meetings, downloads).
 */
export const StartPage: React.FC<StartPageProps> = ({ tab, isActive, paneStyle, onFocusPane }) => {
  const settings = useBrowserStore((s) => s.settings)
  const space = useBrowserStore((s) => s.spaces.find((sp) => sp.id === tab.spaceId))
  const spaceTabs = useBrowserStore((s) => s.tabsBySpace[tab.spaceId] || EMPTY_TABS)
  const notesDrawerOpen = useBrowserStore((s) => s.notesDrawerOpen)
  const activeMeeting = useMeetingStore((s) => s.active)
  const setMeetingOpen = useMeetingStore((s) => s.setDialogOpen)

  const [now, setNow] = useState(() => new Date())
  const [prefs, setPrefs] = useState<StartPagePrefs>(loadPrefs)
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const layoutRef = useRef<HTMLDivElement>(null)
  const [paneWidth, setPaneWidth] = useState(0)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const update = () => {
      setPaneWidth(el.clientWidth)
      el.style.setProperty('--pane-height', `${el.clientHeight}px`)
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const isPaneCompact = paneWidth > 0 && paneWidth < 1050

  // Search state
  const [query, setQuery] = useState('')
  const [sessionEngine, setSessionEngine] = useState<SearchEngineId | null>(null)
  const [enginePopoverOpen, setEnginePopoverOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [selected, setSelected] = useState(-1)
  const [previewFromKeyboard, setPreviewFromKeyboard] = useState(false)
  const [recentSearches, setRecentSearches] = useState<RecentSearchItem[]>(loadRecentSearches)
  const [quickAnswerCopied, setQuickAnswerCopied] = useState(false)

  // Shortcuts state
  const [allShortcuts, setAllShortcuts] = useState<Shortcut[]>([])
  const [pinnedShortcuts, setPinnedShortcuts] = useState<PinnedShortcut[]>(loadPinnedShortcuts)
  const [hidden, setHidden] = useState<string[]>(loadHidden)
  const [addShortcutOpen, setAddShortcutOpen] = useState(false)
  const [editingShortcutId, setEditingShortcutId] = useState<string | null>(null)
  const [newShortcutTitle, setNewShortcutTitle] = useState('')
  const [newShortcutUrl, setNewShortcutUrl] = useState('')
  const [shortcutError, setShortcutError] = useState('')
  const [shortcutsHelpOpen, setShortcutsHelpOpen] = useState(false)

  // Local workspace data
  const [historyPool, setHistoryPool] = useState<HistoryEntry[]>([])
  const [bookmarksPool, setBookmarksPool] = useState<BookmarkItem[]>([])
  const [recent, setRecent] = useState<HistoryEntry[]>([])
  const [notes, setNotes] = useState('')
  const [notesSaveStatus, setNotesSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [downloads, setDownloads] = useState<DownloadRecord[]>([])
  const { splits } = useSavedSplits(isActive)

  // New modern widget state
  const [privacyBlockedCount, setPrivacyBlockedCount] = useState(0)
  const [activityTab, setActivityTab] = useState<'recent' | 'tabs' | 'reading'>('recent')
  const [notesMode, setNotesMode] = useState<'notes' | 'tasks'>('notes')
  const [tasks, setTasks] = useState<StartPageTask[]>(() => loadTasks(tab.spaceId))
  const [newTaskText, setNewTaskText] = useState('')
  const [soundMenuOpen, setSoundMenuOpen] = useState(false)
  const [activeSoundscape, setActiveSoundscape] = useState<SoundscapeType>(() =>
    soundscape.getCurrentType()
  )

  // Real Focus / Pomodoro store
  const pomodoroTimeLeft = usePomodoroStore((s) => s.timeLeft)
  const pomodoroRunning = usePomodoroStore((s) => s.isRunning)
  const pomodoroMode = usePomodoroStore((s) => s.mode)
  const togglePomodoro = usePomodoroStore((s) => s.toggleRunning)
  const setPomodoroOpen = usePomodoroStore((s) => s.setIsOpen)

  const inputRef = useRef<HTMLInputElement>(null)
  const searchWrapRef = useRef<HTMLFormElement>(null)
  const programmaticFocusRef = useRef(false)
  const notesTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingNotesRef = useRef<{ spaceId: string; text: string } | null>(null)

  const rawDefaultEngine = settings?.defaultSearchEngine
  const defaultEngine: SearchEngineId = isSearchEngineId(rawDefaultEngine)
    ? rawDefaultEngine
    : DEFAULT_ENGINE

  const detectedBang = useMemo(() => parseSearchBang(query), [query])
  const baseEngine: SearchEngineId =
    sessionEngine && isSearchEngineId(sessionEngine) ? sessionEngine : defaultEngine
  const rewards = useThemeStore(state => state.rewards)
  const availableBadges = rewards.filter(isBadge)
  const availableWallpapers = rewards.filter(isWallpaper)
  const badge = prefs.badge === 'auto' ? availableBadges[0] : prefs.badge
  const activeBadge = isBadge(badge) && availableBadges.includes(badge) ? badge : undefined
  const wallpaper = isWallpaper(prefs.wallpaper) && !availableWallpapers.includes(prefs.wallpaper)
    ? 'aurora' : prefs.wallpaper
  const activeAccent = useThemeStore(state => state.accent)
  const fitStartPage = activeAccent === 'ide-khmer-new-year'
  React.useLayoutEffect(() => {
    const pane = rootRef.current
    const layout = layoutRef.current
    if (!fitStartPage || !isActive || !pane || !layout) return

    // Measure the dashboard alone so the garland and corner art stay full size.
    const fit = () => {
      const available = pane.clientHeight - parseFloat(getComputedStyle(pane).paddingTop)
      if (available <= 0) return
      let scale = 1
      layout.style.zoom = '1'
      // Text wrapping and grid columns can change as the layout scales.
      for (let pass = 0; pass < 4; pass++) {
        const height = layout.getBoundingClientRect().height
        if (height <= available + 0.5) break
        scale *= (available - 1) / height
        layout.style.zoom = String(scale)
      }
    }
    fit()
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    })
    observer.observe(pane)
    observer.observe(layout)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      layout.style.removeProperty('zoom')
    }
  }, [fitStartPage, isActive, prefs.layout, paneWidth])
  const effectiveEngine: SearchEngineId = detectedBang ? detectedBang.engineId : baseEngine
  const effectiveEngineMeta = SEARCH_ENGINES[effectiveEngine] || SEARCH_ENGINES[DEFAULT_ENGINE]
  const effectiveQuery = detectedBang ? detectedBang.cleanQuery : query
  const themeAccent = useThemeStore((state) => {
    const theme = state.themes.find((item) => item.id === state.accent)
    return state.resolved === 'dark' ? theme?.darkPrimary : theme?.lightPrimary
  })
  const accent = themeAccent || space?.color || settings?.accentColor || '#6366f1'

  const quickEngines = useMemo<SearchEngineId[]>(() => {
    const list: SearchEngineId[] = [defaultEngine]
    for (const id of QUICK_SCOPE_ENGINES) {
      if (!list.includes(id)) list.push(id)
    }
    return list.slice(0, 7)
  }, [defaultEngine])

  const updatePref = <K extends keyof StartPagePrefs>(key: K, value: StartPagePrefs[K]) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'customBgUrl' && value && isWallpaper(prev.wallpaper)) next.wallpaper = 'aurora'
      savePrefs(next)
      return next
    })
  }

  // Clock: ticks every second if showSeconds is enabled, else every 15s
  useEffect(() => {
    if (!isActive) return
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), prefs.showSeconds ? 1_000 : 15_000)
    return () => clearInterval(id)
  }, [isActive, prefs.showSeconds])

  // A second tab click can begin before the delayed focus runs.
  useEffect(() => {
    if (!isActive) return
    const t = setTimeout(() => {
      programmaticFocusRef.current = true
      inputRef.current?.focus({ preventScroll: true })
      programmaticFocusRef.current = false
    }, 60)
    const cancelFocus = () => clearTimeout(t)
    window.addEventListener('pointerdown', cancelFocus, { capture: true, once: true })
    return () => {
      cancelFocus()
      window.removeEventListener('pointerdown', cancelFocus, true)
    }
  }, [isActive])

  useEffect(() => {
    if (!isActive) return
    const onKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault()
        inputRef.current?.focus()
        setSearchFocused(true)
        setDropdownOpen(true)
      } else if (e.key === '?' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault()
        setShortcutsHelpOpen((v) => !v)
      } else if (e.key === 'Escape' && shortcutsHelpOpen) {
        e.preventDefault()
        setShortcutsHelpOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isActive, shortcutsHelpOpen])

  // Close search dropdown when clicking outside the search container
  useEffect(() => {
    if (!dropdownOpen && !searchFocused) return
    const onDocMouseDown = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
        setSearchFocused(false)
        setSelected(-1)
        setPreviewFromKeyboard(false)
      }
    }
    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [dropdownOpen, searchFocused])

  // Refresh local history, bookmarks, downloads, and recent searches whenever page is shown
  useEffect(() => {
    if (!isActive) return
    let cancelled = false
    setRecentSearches(loadRecentSearches())
    setPinnedShortcuts(loadPinnedShortcuts())

    Promise.all([
      api.history
        ?.getHistory({ limit: 600 })
        .catch(() => ({ entries: [] as HistoryEntry[], total: 0 })),
      api.bookmarks?.list().catch(() => [] as BookmarkItem[])
    ]).then(([hist, bookmarks]) => {
      if (cancelled) return
      const entries = hist?.entries || []
      const bmList = bookmarks || []
      setHistoryPool(entries)
      setBookmarksPool(bmList)

      const byOrigin = new Map<string, Shortcut>()
      const add = (
        url: string,
        title: string,
        favicon: string | null | undefined,
        score: number
      ) => {
        let u: URL
        try {
          u = new URL(url)
        } catch {
          return
        }
        if (u.protocol !== 'https:' && u.protocol !== 'http:') return
        const icon = faviconFor(favicon, u)
        const cur = byOrigin.get(u.origin)
        if (cur) {
          cur.score += score
          if (!cur.favicon && icon) cur.favicon = icon
        } else {
          byOrigin.set(u.origin, {
            origin: u.origin,
            host: u.host.replace(/^www\./, ''),
            title: title || u.host,
            url: u.origin,
            favicon: icon,
            score
          })
        }
      }

      for (const e of entries) add(e.url, e.title, e.favicon, e.visitCount || 1)
      for (const b of bmList.filter((b) => !b.isReadingList).slice(0, 40)) {
        add(b.url, b.title, b.favicon, 5)
      }
      setAllShortcuts([...byOrigin.values()].sort((a, b) => b.score - a.score).slice(0, 40))

      const seen = new Set<string>()
      setRecent(
        entries
          .filter((e) => /^https?:/.test(e.url) && !seen.has(e.url) && seen.add(e.url))
          .slice(0, 5)
      )
    })

    api.downloads
      ?.list()
      .then(
        (list) =>
          !cancelled &&
          setDownloads((list || []).filter((d) => d.state === 'completed').slice(0, 4))
      )
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [isActive, tab.spaceId])

  // Sync space notes on activation, space switch, drawer close, and external clip/append events
  const refreshSpaceNotes = useCallback(() => {
    if (pendingNotesRef.current) return
    api.notes
      ?.get(tab.spaceId)
      .then((loaded) => {
        if (!pendingNotesRef.current) setNotes(loaded || '')
      })
      .catch(() => {})
  }, [tab.spaceId])

  useEffect(() => {
    if (!isActive) return
    refreshSpaceNotes()
  }, [isActive, tab.spaceId, notesDrawerOpen, refreshSpaceNotes])

  // Sync per-space checklist tasks
  useEffect(() => {
    setTasks(loadTasks(tab.spaceId))
  }, [tab.spaceId])

  // Sync real Privacy Shield stats
  useEffect(() => {
    if (!isActive) return
    let mounted = true
    const applyStats = (st?: {
      adsBlockedTotal?: number
      trackersBlockedTotal?: number
      fingerprintProbesBlockedTotal?: number
    }) => {
      if (!st || !mounted) return
      const total =
        (st.adsBlockedTotal || 0) +
        (st.trackersBlockedTotal || 0) +
        (st.fingerprintProbesBlockedTotal || 0)
      setPrivacyBlockedCount(total)
    }
    api.privacy
      ?.getState?.()
      .then((state) => applyStats(state?.stats))
      .catch(() => {})
    const unsub = api.privacy?.onStateChanged?.((state) => applyStats(state?.stats))
    return () => {
      mounted = false
      unsub?.()
    }
  }, [isActive])

  // Keep activeSoundscape synced when popover opens
  useEffect(() => {
    if (soundMenuOpen) setActiveSoundscape(soundscape.getCurrentType())
  }, [soundMenuOpen])

  const handleSetSoundscape = (type: SoundscapeType) => {
    soundscape.setSoundscape(type)
    setActiveSoundscape(type)
  }

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newTaskText.trim()
    if (!clean) return
    const next: StartPageTask[] = [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: clean, done: false },
      ...tasks
    ].slice(0, 50)
    setTasks(next)
    saveTasks(tab.spaceId, next)
    setNewTaskText('')
  }

  const handleToggleTask = (id: string) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    setTasks(next)
    saveTasks(tab.spaceId, next)
  }

  const handleDeleteTask = (id: string) => {
    const next = tasks.filter((t) => t.id !== id)
    setTasks(next)
    saveTasks(tab.spaceId, next)
  }

  useEffect(() => {
    const onExternalNotes = () => {
      setTimeout(refreshSpaceNotes, 120)
    }
    window.addEventListener('tct:clip-to-notes', onExternalNotes)
    window.addEventListener('tct:append-to-notes', onExternalNotes)
    return () => {
      window.removeEventListener('tct:clip-to-notes', onExternalNotes)
      window.removeEventListener('tct:append-to-notes', onExternalNotes)
    }
  }, [refreshSpaceNotes])

  // Flush pending note save helper
  const flushPendingNotes = useCallback(async () => {
    if (notesTimerRef.current) {
      clearTimeout(notesTimerRef.current)
      notesTimerRef.current = null
    }
    const pending = pendingNotesRef.current
    if (!pending) return
    pendingNotesRef.current = null
    try {
      await api.notes?.save(pending.spaceId, pending.text)
      setNotesSaveStatus('saved')
      setTimeout(() => setNotesSaveStatus('idle'), 1400)
    } catch {
      setNotesSaveStatus('idle')
    }
  }, [])

  useEffect(() => {
    return () => {
      void flushPendingNotes()
    }
  }, [flushPendingNotes])

  const handleNotesChange = (nextText: string) => {
    setNotes(nextText)
    setNotesSaveStatus('saving')
    pendingNotesRef.current = { spaceId: tab.spaceId, text: nextText }
    if (notesTimerRef.current) clearTimeout(notesTimerRef.current)
    notesTimerRef.current = setTimeout(() => {
      void flushPendingNotes()
    }, 380)
  }

  const handleOpenNotesDrawer = async () => {
    await flushPendingNotes()
    window.dispatchEvent(new CustomEvent('tct:toggle-notes'))
  }

  // Record a non-URL search query in localStorage (non-private StartPage only)
  const recordRecentSearch = useCallback(
    (rawInput: string, engineId: SearchEngineId) => {
      const bang = parseSearchBang(rawInput)
      const cleaned = (bang ? bang.cleanQuery : rawInput).trim()
      if (!cleaned || isUrl(cleaned)) return
      const usedEngine = bang ? bang.engineId : engineId
      setRecentSearches((prev) => {
        const next: RecentSearchItem[] = [
          { query: cleaned, engineId: usedEngine, timestamp: Date.now() },
          ...prev.filter((item) => item.query.toLowerCase() !== cleaned.toLowerCase())
        ].slice(0, 8)
        saveRecentSearches(next)
        return next
      })
    },
    []
  )

  const removeRecentSearch = (targetQuery: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((item) => item.query !== targetQuery)
      saveRecentSearches(next)
      return next
    })
  }

  const clearAllRecentSearches = () => {
    setRecentSearches([])
    saveRecentSearches([])
  }

  const executeSearch = useCallback(
    (rawInput: string, opts?: { engineOverride?: SearchEngineId; inNewTab?: boolean }) => {
      const trimmed = rawInput.trim()
      if (!trimmed) return
      const override = opts?.engineOverride ?? (sessionEngine || undefined)
      recordRecentSearch(trimmed, override || effectiveEngine)
      setDropdownOpen(false)
      setSelected(-1)
      setPreviewFromKeyboard(false)
      if (opts?.inNewTab) {
        void openStartSearchInNewTab(trimmed, override, false)
      } else {
        void navigateFromStartPage(tab.id, trimmed, override)
      }
    },
    [sessionEngine, effectiveEngine, recordRecentSearch, tab.id]
  )

  const handlePinDefaultEngine = async (id: SearchEngineId) => {
    setSessionEngine(id)
    const cur = useBrowserStore.getState().settings
    if (cur) {
      useBrowserStore.getState().setSettings({ ...cur, defaultSearchEngine: id })
    }
    try {
      const updated = await api.settings?.update?.({ defaultSearchEngine: id })
      if (updated) useBrowserStore.getState().setSettings(updated)
    } catch {}
  }

  // Shortcuts: pinned + auto-discovered
  const pinnedOrigins = useMemo(
    () => new Set(pinnedShortcuts.map((p) => p.origin)),
    [pinnedShortcuts]
  )

  const autoShortcuts = useMemo(() => {
    const maxAuto = Math.max(0, 11 - pinnedShortcuts.length)
    return allShortcuts
      .filter((s) => !hidden.includes(s.origin) && !pinnedOrigins.has(s.origin))
      .slice(0, maxAuto)
  }, [allShortcuts, hidden, pinnedOrigins, pinnedShortcuts.length])

  const hideShortcut = (origin: string) => {
    const next = [...hidden.filter((h) => h !== origin), origin]
    setHidden(next)
    saveHidden(next)
  }

  const restoreShortcuts = () => {
    setHidden([])
    saveHidden([])
  }

  const pinAutoShortcut = (s: Shortcut) => {
    const entry: PinnedShortcut = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: s.host,
      url: s.url,
      origin: s.origin,
      host: s.host
    }
    setPinnedShortcuts((prev) => {
      if (prev.some((p) => p.origin === s.origin)) return prev
      const next = [...prev, entry]
      savePinnedShortcuts(next)
      return next
    })
  }

  const unpinShortcut = (id: string) => {
    setPinnedShortcuts((prev) => {
      const next = prev.filter((p) => p.id !== id)
      savePinnedShortcuts(next)
      return next
    })
  }

  const handleToggleTheme = async () => {
    const cur = useBrowserStore.getState().settings
    const nextTheme = resolveIsDark(cur?.theme) ? 'light' : 'dark'
    if (cur) {
      useBrowserStore.getState().setSettings({ ...cur, theme: nextTheme })
    }
    try {
      const updated = await api.settings?.update?.({ theme: nextTheme })
      if (updated) useBrowserStore.getState().setSettings(updated)
    } catch {}
  }

  const handleReorderPinned = (fromId: string, toId: string) => {
    setPinnedShortcuts((prev) => {
      const fromIdx = prev.findIndex((p) => p.id === fromId)
      const toIdx = prev.findIndex((p) => p.id === toId)
      if (fromIdx === -1 || toIdx === -1) return prev
      const next = [...prev]
      const [moved] = next.splice(fromIdx, 1)
      next.splice(toIdx, 0, moved)
      savePinnedShortcuts(next)
      return next
    })
  }

  const handleEditPinned = (s: ShortcutTileData) => {
    setEditingShortcutId(s.id)
    setNewShortcutTitle(s.title)
    setNewShortcutUrl(s.url)
    setShortcutError('')
    setAddShortcutOpen(true)
  }

  const handleResetPrefs = () => {
    setPrefs(DEFAULT_PREFS)
    savePrefs(DEFAULT_PREFS)
  }

  const handleAddPinnedShortcut = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = normalizeShortcutInputUrl(newShortcutUrl)
    if (!parsed) {
      setShortcutError('Enter a valid website address (e.g. github.com)')
      return
    }
    const cleanHost = parsed.host.replace(/^www\./, '')
    const cleanTitle = newShortcutTitle.trim() || cleanHost
    if (editingShortcutId) {
      setPinnedShortcuts((prev) => {
        const next = prev.map((p) =>
          p.id === editingShortcutId
            ? { ...p, title: cleanTitle, url: parsed.href, origin: parsed.origin, host: cleanHost }
            : p
        )
        savePinnedShortcuts(next)
        return next
      })
      setEditingShortcutId(null)
    } else {
      const entry: PinnedShortcut = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: cleanTitle,
        url: parsed.href,
        origin: parsed.origin,
        host: cleanHost
      }
      setPinnedShortcuts((prev) => {
        const filtered = prev.filter((p) => p.url !== entry.url)
        const next = [entry, ...filtered].slice(0, 24)
        savePinnedShortcuts(next)
        return next
      })
    }
    setNewShortcutTitle('')
    setNewShortcutUrl('')
    setShortcutError('')
    setAddShortcutOpen(false)
  }

  const removeRecent = (entry: HistoryEntry) => {
    setRecent((list) => list.filter((e) => e.url !== entry.url))
    setHistoryPool((list) => list.filter((e) => e.url !== entry.url))
    void api.history?.deleteByUrl(entry.url).catch(() => {})
  }

  const hiddenCount = allShortcuts.filter((s) => hidden.includes(s.origin)).length

  // Instant quick answer (math, unit conversion, hex/rgb color)
  const quickAnswer = useMemo(() => {
    const direct = evaluateQuickAnswer(query)
    if (direct) return direct
    if (detectedBang?.cleanQuery) return evaluateQuickAnswer(detectedBang.cleanQuery)
    return null
  }, [query, detectedBang])

  // Local matches across open tabs in space, bookmarks, and history
  const localMatches = useMemo<LocalMatch[]>(() => {
    const q = effectiveQuery.trim().toLowerCase()
    if (q.length < 2) return []

    const matches: { item: LocalMatch; rank: number }[] = []
    const seenUrls = new Set<string>()

    const scoreText = (title: string, url: string, baseRank: number): number | null => {
      const t = title.toLowerCase()
      const u = url.toLowerCase()
      const h = hostOf(url).toLowerCase()
      if (h.startsWith(q) || t.startsWith(q)) return baseRank + 30
      if (t.includes(q) || h.includes(q)) return baseRank + 20
      if (u.includes(q)) return baseRank + 10
      return null
    }

    // 1. Open tabs in current space
    for (const t of spaceTabs) {
      if (t.id === tab.id || t.isPrivate || !t.url || isStartPageUrl(t.url)) continue
      const rank = scoreText(t.title || '', t.url, 100)
      if (rank !== null && !seenUrls.has(t.url)) {
        seenUrls.add(t.url)
        let icon: string | null = null
        try {
          icon = faviconFor(t.favicon, new URL(t.url))
        } catch {}
        matches.push({
          rank,
          item: {
            id: `tab-${t.id}`,
            kind: 'tab',
            title: t.title || hostOf(t.url),
            url: t.url,
            host: hostOf(t.url),
            origin: originOf(t.url),
            favicon: icon,
            tabId: t.id
          }
        })
      }
    }

    // 2. Bookmarks
    for (const b of bookmarksPool) {
      if (!b.url || !/^https?:/.test(b.url) || seenUrls.has(b.url)) continue
      const rank = scoreText(b.title || '', b.url, 60)
      if (rank !== null) {
        seenUrls.add(b.url)
        let icon: string | null = null
        try {
          icon = faviconFor(b.favicon, new URL(b.url))
        } catch {}
        matches.push({
          rank,
          item: {
            id: `bm-${b.id}`,
            kind: 'bookmark',
            title: b.title || hostOf(b.url),
            url: b.url,
            host: hostOf(b.url),
            origin: originOf(b.url),
            favicon: icon
          }
        })
      }
    }

    // 3. Recent history
    for (const h of historyPool) {
      if (!h.url || !/^https?:/.test(h.url) || seenUrls.has(h.url)) continue
      const rank = scoreText(h.title || '', h.url, 30)
      if (rank !== null) {
        seenUrls.add(h.url)
        let icon: string | null = null
        try {
          icon = faviconFor(h.favicon, new URL(h.url))
        } catch {}
        matches.push({
          rank,
          item: {
            id: `hist-${h.id}`,
            kind: 'history',
            title: h.title || hostOf(h.url),
            url: h.url,
            host: hostOf(h.url),
            origin: originOf(h.url),
            favicon: icon
          }
        })
      }
    }

    return matches
      .sort((a, b) => b.rank - a.rank)
      .slice(0, 3)
      .map((m) => m.item)
  }, [effectiveQuery, spaceTabs, tab.id, bookmarksPool, historyPool])

  // Live autocomplete suggestions from the active/bang search engine
  const rawSuggestions = useSearchSuggestions(effectiveQuery, effectiveEngine, {
    enabled: isActive && (searchFocused || dropdownOpen)
  })
  const searchSuggestions = useMemo(() => rawSuggestions.slice(0, 6), [rawSuggestions])

  const trimmedQuery = query.trim()
  const isEmptyQuery = trimmedQuery.length === 0
  const queryLooksLikeUrl = !detectedBang && isUrl(trimmedQuery)

  // Flat list of keyboard-selectable rows in visual top-to-bottom order
  const selectableRows = useMemo<SelectableRow[]>(() => {
    const rows: SelectableRow[] = []
    if (!isEmptyQuery) {
      if (quickAnswer) {
        rows.push({ type: 'quick-answer', value: quickAnswer.value })
      }
      for (const match of localMatches) {
        rows.push({ type: 'local-match', match })
      }
      for (const text of searchSuggestions) {
        rows.push({ type: 'suggestion', text })
      }
    } else {
      for (const item of recentSearches) {
        rows.push({ type: 'recent-search', item })
      }
    }
    return rows
  }, [isEmptyQuery, quickAnswer, localMatches, searchSuggestions, recentSearches])

  const hasDropdownContent =
    (!isEmptyQuery &&
      (!!quickAnswer ||
        localMatches.length > 0 ||
        searchSuggestions.length > 0 ||
        trimmedQuery.length > 0)) ||
    (isEmptyQuery && recentSearches.length > 0)

  const showDropdown = dropdownOpen && hasDropdownContent

  useEffect(() => {
    setSelected(-1)
    setPreviewFromKeyboard(false)
  }, [query, effectiveEngine])

  const selectedRow =
    selected >= 0 && selected < selectableRows.length ? selectableRows[selected] : null

  const displayQuery = useMemo(() => {
    if (!dropdownOpen || !previewFromKeyboard || !selectedRow) return query
    if (selectedRow.type === 'suggestion') {
      return detectedBang ? `${detectedBang.bang} ${selectedRow.text}` : selectedRow.text
    }
    if (selectedRow.type === 'recent-search') {
      return selectedRow.item.query
    }
    if (selectedRow.type === 'local-match') {
      return selectedRow.match.url
    }
    return query
  }, [dropdownOpen, previewFromKeyboard, selectedRow, query, detectedBang])

  const activateRow = (row: SelectableRow, inNewTab: boolean) => {
    if (row.type === 'quick-answer') {
      void navigator.clipboard?.writeText(row.value).catch(() => {})
      setQuickAnswerCopied(true)
      setTimeout(() => setQuickAnswerCopied(false), 1600)
      return
    }
    if (row.type === 'local-match') {
      setDropdownOpen(false)
      setSelected(-1)
      setPreviewFromKeyboard(false)
      if (row.match.kind === 'tab' && row.match.tabId && !inNewTab) {
        useBrowserStore.getState().setActiveTabId(row.match.tabId)
        return
      }
      if (inNewTab) {
        void openStartSearchInNewTab(row.match.url, undefined, false)
      } else {
        void navigateFromStartPage(tab.id, row.match.url)
      }
      return
    }
    if (row.type === 'suggestion') {
      executeSearch(row.text, { engineOverride: effectiveEngine, inNewTab })
      return
    }
    if (row.type === 'recent-search') {
      executeSearch(row.item.query, {
        engineOverride: row.item.engineId ?? (sessionEngine || undefined),
        inNewTab
      })
    }
  }

  const cycleQuickEngine = (reverse: boolean) => {
    const current = effectiveEngine
    const idx = quickEngines.indexOf(current)
    const nextIdx =
      idx === -1
        ? 0
        : reverse
          ? (idx - 1 + quickEngines.length) % quickEngines.length
          : (idx + 1) % quickEngines.length
    const nextEngine = quickEngines[nextIdx]
    if (detectedBang) {
      setQuery(detectedBang.cleanQuery)
    }
    setSessionEngine(nextEngine)
  }

  const isCommandMode = query.trimStart().startsWith('>')
  const commandQuery = isCommandMode ? query.trimStart().slice(1).trim().toLowerCase() : ''
  const browserCommands = useMemo(() => {
    const all = [
      { id: 'focus', label: 'Toggle Focus Timer', hint: 'Start / pause Pomodoro', run: () => togglePomodoro() },
      { id: 'rain', label: 'Soundscape: Soft Rain', hint: 'Play gentle rain audio', run: () => handleSetSoundscape('rain') },
      { id: 'cafe', label: 'Soundscape: Cafe Ambience', hint: 'Play cafe background audio', run: () => handleSetSoundscape('cafe') },
      { id: 'noise', label: 'Soundscape: White Noise', hint: 'Play soft white noise', run: () => handleSetSoundscape('white-noise') },
      { id: 'mute', label: 'Soundscape: Off', hint: 'Stop ambient audio', run: () => handleSetSoundscape('none') },
      { id: 'meeting', label: 'Launch Meeting Mode', hint: 'Call + Space Notes', run: () => setMeetingOpen(true) },
      { id: 'notes', label: 'Toggle Space Notes Drawer', hint: 'Open full notes panel', run: () => window.dispatchEvent(new CustomEvent('tct:toggle-notes')) },
      { id: 'theme', label: 'Toggle Dark / Light Theme', hint: 'Switch browser appearance', run: () => void handleToggleTheme() },
      { id: 'bookmarks', label: 'Open Bookmarks', hint: 'Saved sites & reading list', run: () => window.dispatchEvent(new CustomEvent('open-bookmarks')) },
      { id: 'history', label: 'Open History', hint: 'Timeline & recall', run: () => window.dispatchEvent(new CustomEvent('open-history')) },
      { id: 'downloads', label: 'Open Downloads', hint: 'Saved files', run: () => window.dispatchEvent(new CustomEvent('open-downloads')) },
      { id: 'passwords', label: 'Open Passwords', hint: 'Password vault', run: () => window.dispatchEvent(new CustomEvent('tct:open-passwords')) },
      { id: 'extensions', label: 'Open Extensions', hint: 'Manage extensions', run: () => window.dispatchEvent(new CustomEvent('tct:open-extensions')) },
      { id: 'tidy', label: 'Open Tab Tidy', hint: 'Clean up duplicate tabs', run: () => window.dispatchEvent(new CustomEvent('open-tab-tidy')) },
      { id: 'settings', label: 'Open Settings', hint: 'Preferences & sync', run: () => window.dispatchEvent(new CustomEvent('open-settings')) }
    ]
    if (!commandQuery) return all.slice(0, 7)
    return all.filter(
      (c) =>
        c.id.includes(commandQuery) ||
        c.label.toLowerCase().includes(commandQuery) ||
        c.hint.toLowerCase().includes(commandQuery)
    )
  }, [commandQuery])

  const duplicateTabsCount = useMemo(() => {
    const seen = new Set<string>()
    let dups = 0
    for (const t of spaceTabs) {
      if (t.isPrivate || !t.url || isStartPageUrl(t.url)) continue
      if (seen.has(t.url)) dups++
      else seen.add(t.url)
    }
    return dups
  }, [spaceTabs])

  const openTabsCount = useMemo(
    () => spaceTabs.filter((t) => !t.isPrivate && !isStartPageUrl(t.url)).length,
    [spaceTabs]
  )
  const time = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    ...(prefs.showSeconds ? { second: '2-digit' } : {}),
    hour12: !prefs.clock24h
  })
  const date = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
  const nowMs = now.getTime()

  // Row index offsets for keyboard selection highlighting
  const quickAnswerIdx = !isEmptyQuery && quickAnswer ? 0 : -1
  const localMatchesStartIdx = !isEmptyQuery ? (quickAnswer ? 1 : 0) : -1
  const suggestionsStartIdx = !isEmptyQuery
    ? (quickAnswer ? 1 : 0) + localMatches.length
    : -1

  const searchHub = (
    <form
      ref={searchWrapRef}
      onSubmit={(e) => {
        e.preventDefault()
        if (isCommandMode && browserCommands[0]) {
          browserCommands[0].run()
          setQuery('')
          setDropdownOpen(false)
          return
        }
        if (selected >= 0 && selectableRows[selected]) {
          activateRow(selectableRows[selected], false)
          return
        }
        executeSearch(query)
      }}
      className={`relative z-20 max-w-[960px] mx-auto ${prefs.showQuickEngines ? 'mb-3' : 'mb-0'}`}
    >
    {/* Search capsule ambient focus halo */}
    <div
      className="pointer-events-none absolute -inset-[1.5px] rounded-[22px] opacity-0 transition-opacity duration-300"
      style={{
        opacity: searchFocused ? 1 : 0,
        background: `linear-gradient(125deg, ${
          detectedBang ? effectiveEngineMeta.color : accent
        }a0, ${effectiveEngineMeta.color}45 50%, transparent 88%)`
      }}
      aria-hidden
    />
    <div
      className="pointer-events-none absolute -inset-3 rounded-[28px] blur-2xl transition-opacity duration-500"
      style={{
        opacity: searchFocused ? 0.22 : 0.08,
        background: `radial-gradient(ellipse at center, ${
          detectedBang ? effectiveEngineMeta.color : accent
        }, transparent 70%)`
      }}
      aria-hidden
    />

    {/* Elevated Glass Search Capsule */}
    <div className="relative flex items-center h-14 sm:h-[58px] rounded-[20px] bg-card/85 dark:bg-card/85 backdrop-blur-2xl border border-border/80 dark:border-white/[0.1] shadow-[0_12px_40px_-14px_rgba(0,0,0,0.18)] dark:shadow-[0_18px_48px_-16px_rgba(0,0,0,0.75)] transition-all">
      {/* Specular inner top edge */}
      <div
        className="pointer-events-none absolute inset-x-10 top-0 h-px opacity-50"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)'
        }}
        aria-hidden
      />
      {/* Left Interactive Engine Switcher */}
      <EngineSwitcherPopover
        activeEngine={effectiveEngine}
        defaultEngine={defaultEngine}
        onSelectEngine={(id) => {
          if (detectedBang) setQuery(detectedBang.cleanQuery)
          setSessionEngine(id)
          setTimeout(() => inputRef.current?.focus(), 20)
        }}
        onPinDefaultEngine={(id) => void handlePinDefaultEngine(id)}
        open={enginePopoverOpen}
        onOpenChange={setEnginePopoverOpen}
      />

      {/* Live !bang Detection Chip */}
      {detectedBang && (
        <span
          className="ml-2 px-2.5 py-1 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1.5 shrink-0 border animate-in fade-in zoom-in-95 duration-150"
          style={{
            backgroundColor: `${effectiveEngineMeta.color}18`,
            borderColor: `${effectiveEngineMeta.color}45`,
            color: effectiveEngineMeta.color
          }}
        >
          <EngineBrandGlyph engineId={detectedBang.engineId} className="w-3.5 h-3.5" />
          <span>{bangActionLabel(detectedBang.engineId)}</span>
          <code className="text-[10px] opacity-75 font-mono">{detectedBang.bang}</code>
        </span>
      )}

      {/* Main Search Input */}
      <input
        ref={inputRef}
        value={displayQuery}
        onChange={(e) => {
          setQuery(e.target.value)
          setSelected(-1)
          setPreviewFromKeyboard(false)
          setDropdownOpen(true)
        }}
        onFocus={() => {
          setSearchFocused(true)
          if (!programmaticFocusRef.current) {
            setDropdownOpen(true)
          }
        }}
        onClick={() => {
          setSearchFocused(true)
          setDropdownOpen(true)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Tab' && !e.altKey && !e.ctrlKey && !e.metaKey) {
            e.preventDefault()
            cycleQuickEngine(e.shiftKey)
            return
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            if (!dropdownOpen) {
              setDropdownOpen(true)
              return
            }
            if (selectableRows.length === 0) return
            e.preventDefault()
            const max = selectableRows.length - 1
            setPreviewFromKeyboard(true)
            setSelected((i) =>
              e.key === 'ArrowDown'
                ? i >= max
                  ? -1
                  : i + 1
                : i <= -1
                  ? max
                  : i - 1
            )
            return
          }
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault()
            if (selected >= 0 && selectableRows[selected]) {
              activateRow(selectableRows[selected], true)
            } else {
              executeSearch(query, { inNewTab: true })
            }
            return
          }
          if (e.key === 'Escape') {
            if (dropdownOpen) {
              e.preventDefault()
              setSelected(-1)
              setPreviewFromKeyboard(false)
              setDropdownOpen(false)
            } else if (query) {
              e.preventDefault()
              setQuery('')
            }
          }
        }}
        placeholder={`Search ${effectiveEngineMeta.name}, !bang, math, or URL…`}
        className="flex-1 min-w-0 h-full px-3 bg-transparent text-[14px] sm:text-[15px] text-foreground placeholder:text-muted-foreground/75 outline-none select-text"
      />

      {/* Right Controls: Clear button, idle shortcut hints, or Submit CTA */}
      {displayQuery ? (
        <div className="mr-2 flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setSelected(-1)
              setPreviewFromKeyboard(false)
              inputRef.current?.focus()
            }}
            className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-pointer"
            title="Clear search"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <button
            type="submit"
            className="h-10 px-4 rounded-2xl text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm hover:opacity-95 transition-all cursor-pointer"
            style={{
              backgroundColor: detectedBang || sessionEngine ? effectiveEngineMeta.color : accent
            }}
          >
            {queryLooksLikeUrl ? (
              <>
                Open <ArrowUpRight className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Go <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      ) : !isPaneCompact ? (
        <div className="mr-3 hidden sm:flex items-center gap-1.5 shrink-0 text-muted-foreground/80">
          <span className="text-[10.5px] flex items-center gap-1">
            <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded-md border border-border/80 bg-muted/50">
              Tab
            </kbd>
            <span className="hidden xl:inline text-[10.5px]">engine</span>
          </span>
          <kbd className="text-[10.5px] font-mono px-1.5 py-0.5 rounded-md border border-border/80 bg-muted/50">
            /
          </kbd>
        </div>
      ) : null}
    </div>

    {/* Smart Multi-Source Dropdown (or > Browser Commands) */}
    {showDropdown && (
      <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl bg-popover/95 backdrop-blur-2xl border border-border/85 shadow-2xl overflow-hidden z-40 animate-in fade-in slide-in-from-top-1 duration-150">
        {isCommandMode ? (
          <div className="py-1.5">
            <div className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Terminal className="w-3 h-3" style={{ color: accent }} />
              Browser Commands
            </div>
            {browserCommands.length === 0 ? (
              <div className="px-4 py-3 text-xs text-muted-foreground">
                No matching command for “&gt;{commandQuery}”
              </div>
            ) : (
              browserCommands.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    cmd.run()
                    setQuery('')
                    setDropdownOpen(false)
                  }}
                  className="w-full flex items-center justify-between gap-3 px-4 py-2 text-left text-xs hover:bg-accent/80 transition-colors cursor-pointer"
                >
                  <span className="font-medium text-foreground flex items-center gap-2">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      &gt;{cmd.id}
                    </span>
                    {cmd.label}
                  </span>
                  <span className="text-[11px] text-muted-foreground hidden sm:inline">
                    {cmd.hint}
                  </span>
                </button>
              ))
            )}
          </div>
        ) : (
        <>
        {/* 1. Instant Quick Answer Card */}
        {!isEmptyQuery && quickAnswer && (
          <QuickAnswerCard
            answer={quickAnswer}
            isSelected={selected === quickAnswerIdx}
            externalCopied={quickAnswerCopied}
            onMouseEnter={() => {
              setPreviewFromKeyboard(false)
              setSelected(quickAnswerIdx)
            }}
            accentColor={accent}
          />
        )}

        {/* 2. Local Matches (Open Tabs, Bookmarks & History) */}
        {!isEmptyQuery && localMatches.length > 0 && (
          <div className="py-1 border-b border-border/50">
            <div className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Jump Straight To
            </div>
            {localMatches.map((m, idx) => {
              const rowIdx = localMatchesStartIdx + idx
              const isRowSelected = selected === rowIdx
              return (
                <button
                  key={m.id}
                  type="button"
                  onMouseEnter={() => {
                    setPreviewFromKeyboard(false)
                    setSelected(rowIdx)
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    activateRow(
                      { type: 'local-match', match: m },
                      e.ctrlKey || e.metaKey || e.button === 1
                    )
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isRowSelected ? 'bg-accent' : 'hover:bg-accent/70'
                  }`}
                >
                  <SiteIcon origin={m.origin} host={m.host} favicon={m.favicon} size={18} />
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <span className="font-medium text-foreground truncate">{m.title}</span>
                    <span className="text-[11px] text-muted-foreground truncate hidden sm:inline">
                      {m.host}
                    </span>
                  </div>
                  {m.kind === 'tab' ? (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 shrink-0"
                      style={{
                        backgroundColor: `${accent}1f`,
                        color: accent
                      }}
                    >
                      <Layers className="w-2.5 h-2.5" />
                      Switch to tab
                    </span>
                  ) : m.kind === 'bookmark' ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center gap-1 shrink-0">
                      <Star className="w-2.5 h-2.5" />
                      Bookmark
                    </span>
                  ) : (
                    <span className="text-[10.5px] text-muted-foreground shrink-0 flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      Visited
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}

        {/* 3. Live Search Engine Suggestions */}
        {!isEmptyQuery && searchSuggestions.length > 0 && (
          <div className="py-1">
            <div className="px-4 py-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <span>{effectiveEngineMeta.name} Suggestions</span>
            </div>
            {searchSuggestions.map((text, idx) => {
              const rowIdx = suggestionsStartIdx + idx
              const isRowSelected = selected === rowIdx
              const typed = effectiveQuery.trim()
              const startsWith =
                typed.length > 0 && text.toLowerCase().startsWith(typed.toLowerCase())
              return (
                <button
                  key={text}
                  type="button"
                  onMouseEnter={() => {
                    setPreviewFromKeyboard(false)
                    setSelected(rowIdx)
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    executeSearch(text, {
                      engineOverride: effectiveEngine,
                      inNewTab: e.ctrlKey || e.metaKey || e.button === 1
                    })
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2 text-left text-sm transition-colors cursor-pointer ${
                    isRowSelected ? 'bg-accent' : 'hover:bg-accent/70'
                  }`}
                >
                  <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span className="truncate text-foreground flex-1">
                    {startsWith ? (
                      <>
                        {text.slice(0, typed.length)}
                        <strong className="font-semibold">{text.slice(typed.length)}</strong>
                      </>
                    ) : (
                      text
                    )}
                  </span>
                  {isRowSelected && (
                    <span className="text-[10.5px] text-muted-foreground font-mono shrink-0">
                      {effectiveEngineMeta.shortName} ↵
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}

        {/* 4. Recent Searches (only when query is empty) */}
        {isEmptyQuery && recentSearches.length > 0 && (
          <div className="py-1.5">
            <div className="px-4 py-1 flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Clock className="w-3 h-3" />
                Recent Searches
              </span>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  clearAllRecentSearches()
                }}
                className="text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                Clear all
              </button>
            </div>
            {recentSearches.map((item, idx) => {
              const isRowSelected = selected === idx
              const itemEngine =
                item.engineId && SEARCH_ENGINES[item.engineId]
                  ? SEARCH_ENGINES[item.engineId]
                  : null
              return (
                <div
                  key={`${item.query}-${idx}`}
                  onMouseEnter={() => {
                    setPreviewFromKeyboard(false)
                    setSelected(idx)
                  }}
                  className={`group/rec flex items-center gap-2 px-4 py-1.5 transition-colors ${
                    isRowSelected ? 'bg-accent' : 'hover:bg-accent/70'
                  }`}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault()
                      activateRow(
                        { type: 'recent-search', item },
                        e.ctrlKey || e.metaKey || e.button === 1
                      )
                    }}
                    className="flex-1 min-w-0 flex items-center gap-3 text-left text-sm py-0.5 cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate text-foreground flex-1">{item.query}</span>
                    {itemEngine && (
                      <span className="text-[10.5px] text-muted-foreground flex items-center gap-1 shrink-0">
                        <EngineBrandGlyph
                          engineId={itemEngine.id}
                          className="w-3 h-3"
                        />
                        {itemEngine.shortName}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      removeRecentSearch(item.query)
                    }}
                    className="w-5 h-5 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted opacity-0 group-hover/rec:opacity-100 transition-opacity cursor-pointer shrink-0"
                    title="Remove from recent searches"
                    aria-label={`Remove ${item.query}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {/* 5. Multi-Engine Instant Dispatch Footer when query is non-empty */}
        {!isEmptyQuery && (
          <div className="px-3.5 py-2.5 bg-muted/35 border-t border-border/60 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] text-muted-foreground truncate max-w-[45%]">
                Search{' '}
                <span className="font-medium text-foreground">
                  “{(effectiveQuery.trim() || trimmedQuery).slice(0, 32)}
                  {(effectiveQuery.trim() || trimmedQuery).length > 32 ? '…' : ''}”
                </span>{' '}
                with:
              </span>
              <div className="flex items-center gap-1 flex-wrap">
                {DISPATCH_FOOTER_ENGINES.map((engId) => {
                  const eng = SEARCH_ENGINES[engId]
                  if (!eng) return null
                  const isCurrent = engId === effectiveEngine
                  const dispatchQuery = effectiveQuery.trim() || trimmedQuery
                  return (
                    <button
                      key={engId}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault()
                        executeSearch(dispatchQuery, {
                          engineOverride: engId,
                          inNewTab: e.ctrlKey || e.metaKey || e.button === 1
                        })
                      }}
                      className={`h-7 px-2 rounded-lg flex items-center gap-1.5 text-[11px] font-medium border transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-background border-border text-foreground shadow-2xs'
                          : 'bg-background/55 hover:bg-background border-border/60 text-muted-foreground hover:text-foreground'
                      }`}
                      title={`Search with ${eng.name} (${eng.bangs[0] || ''}) · Ctrl+Click for new tab`}
                    >
                      <EngineBrandGlyph engineId={engId} className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{eng.shortName}</span>
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] text-muted-foreground/80 font-mono">
              <span>Enter search · &gt; commands · Tab engine</span>
              <span>Esc close</span>
            </div>
          </div>
        )}
        </>
        )}
      </div>
    )}
        </form>
  )

  const combinedShortcuts: ShortcutTileData[] = useMemo(
    () => [
      ...pinnedShortcuts.map((p) => ({
        id: p.id,
        origin: p.origin,
        host: p.host,
        title: p.title,
        url: p.url,
        favicon: null,
        pinned: true
      })),
      ...autoShortcuts.map((s) => ({
        id: s.origin,
        origin: s.origin,
        host: s.host,
        title: s.title,
        url: s.url,
        favicon: s.favicon,
        pinned: false
      }))
    ],
    [pinnedShortcuts, autoShortcuts]
  )

  const layoutPickerSection = (
    <div className="pb-2.5 mb-2.5 border-b border-border/60 space-y-3">
      <div>
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Start Page Layout
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {LAYOUT_OPTIONS.map((opt) => {
            const active = prefs.layout === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => updatePref('layout', opt.id)}
                className={`group flex flex-col gap-1 p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-accent/90 border-primary/60 shadow-2xs'
                    : 'bg-background/40 border-border/55 hover:border-border hover:bg-muted/60'
                }`}
                style={active ? { borderColor: `${accent}95` } : undefined}
                title={opt.subtitle}
              >
                <LayoutPreviewThumb layout={opt.id} active={active} accent={accent} />
                <div className="px-0.5">
                  <div className="text-[10.5px] font-semibold text-foreground leading-tight truncate">
                    {opt.name}
                  </div>
                  <div className="text-[9px] text-muted-foreground leading-tight truncate">
                    {opt.subtitle}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Wallpaper Ambient Theme Swatches */}
      <div>
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
          Ambient Glow Theme
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {WALLPAPER_OPTIONS.map((wp) => {
            const active = prefs.wallpaper === wp.id
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => updatePref('wallpaper', wp.id)}
                className={`h-7 rounded-lg border transition-all cursor-pointer relative ${
                  active
                    ? 'border-foreground scale-105 shadow-sm'
                    : 'border-border/60 hover:scale-105 opacity-80 hover:opacity-100'
                }`}
                style={{ background: wp.swatch }}
                title={wp.name}
                aria-label={`${wp.name} theme`}
              >
                {active && (
                  <Check className="w-3 h-3 text-white absolute inset-0 m-auto drop-shadow" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {availableBadges.length > 0 && (
        <fieldset>
          <legend className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Profile badge</legend>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" aria-pressed={!activeBadge} onClick={() => updatePref('badge', 'none')}
              className="rounded-full border px-2 text-xs aria-pressed:border-primary">None</button>
            {availableBadges.map(id => (
              <button key={id} type="button" aria-label={badges[id] + ' badge'}
                aria-pressed={activeBadge === id} onClick={() => updatePref('badge', id)}
                className="rounded-full border border-transparent p-0.5 opacity-80 hover:opacity-100 aria-pressed:border-primary aria-pressed:opacity-100">
                <RewardBadge badge={id} />
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {availableWallpapers.length > 0 && (
        <fieldset>
          <legend className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Exclusive wallpapers</legend>
          <div className="grid grid-cols-2 gap-2">
            {availableWallpapers.map(id => (
              <button key={id} type="button" aria-pressed={wallpaper === id}
                onClick={() => updatePref('wallpaper', wallpaper === id ? 'aurora' : id)}
                className="overflow-hidden rounded-lg border bg-card text-left text-[11px] font-medium hover:bg-muted aria-pressed:border-primary">
                <span className="block aspect-video"><WallpaperArt id={id} /></span>
                <span className="flex items-center px-2 py-1">
                  {wallpapers[id]}
                  {wallpaper === id && <Check size={13} className="ml-auto text-primary" />}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {/* Optional Custom Background Image Upload + Dim Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Custom Wallpaper
          </span>
          {prefs.customBgUrl && (
            <button
              type="button"
              onClick={() => updatePref('customBgUrl', '')}
              className="text-[10px] text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <label className="w-full h-8 px-2.5 rounded-lg border border-dashed border-border/80 hover:border-border bg-background/60 hover:bg-muted/60 text-xs text-muted-foreground hover:text-foreground inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
          <ImagePlus className="w-3.5 h-3.5" />
          <span>{prefs.customBgUrl ? 'Change image…' : 'Upload image…'}</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (!file) return
              const reader = new FileReader()
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  updatePref('customBgUrl', reader.result)
                }
              }
              reader.readAsDataURL(file)
            }}
          />
        </label>
        {(prefs.customBgUrl || isWallpaper(wallpaper)) && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground shrink-0">Dim</span>
            <input
              type="range"
              min={15}
              max={90}
              value={prefs.bgDim}
              onChange={(e) => updatePref('bgDim', Number(e.target.value))}
              className="flex-1 h-1 accent-primary cursor-pointer"
            />
            <span className="text-[10px] text-muted-foreground tabular-nums w-7 text-right">
              {prefs.bgDim}%
            </span>
          </div>
        )}
      </div>

      {/* Optional Personalized Greeting Name */}
      <div>
        <label className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
          Greeting Name (optional)
        </label>
        <input
          value={prefs.greetingName}
          onChange={(e) => updatePref('greetingName', e.target.value)}
          placeholder="e.g. Arzur"
          maxLength={28}
          className="w-full h-8 px-2.5 rounded-lg bg-background/70 border border-border/70 focus:border-primary/60 text-xs text-foreground outline-none select-text"
        />
      </div>
    </div>
  )

  const customizeTriggerNode = (
    <Popover open={customizeOpen} onOpenChange={setCustomizeOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="group h-7 pl-3 pr-1 rounded-full flex items-center gap-1.5 text-[11px] font-semibold text-foreground/90 bg-background/70 dark:bg-white/[0.07] hover:bg-background dark:hover:bg-white/[0.12] backdrop-blur-md border border-border/70 dark:border-white/[0.1] shadow-2xs transition-all cursor-pointer"
          title="Customize Start Page"
          aria-label="Customize Start Page"
        >
          <span className="hidden sm:inline">Customize</span>
          <span className="w-5 h-5 rounded-full bg-foreground text-background flex items-center justify-center group-hover:rotate-45 transition-transform duration-200">
            <SlidersHorizontal className="w-2.5 h-2.5" />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        data-lenis-prevent
        className="w-80 max-h-[var(--radix-popover-content-available-height)] overflow-y-auto overscroll-contain p-3.5 rounded-2xl bg-popover/95 backdrop-blur-2xl border-border/80 shadow-2xl select-none"
      >
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-border/60">
          <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
            Customize Start Page
          </span>
        </div>

        {layoutPickerSection}

        <div className="space-y-2.5">
          {(
            [
              ['showClockGreeting', 'Show Clock & Greeting'],
              ['clock24h', '24-Hour Clock'],
              ['showSeconds', 'Show Seconds'],
              ['showQuickEngines', 'Show Quick Engines Bar'],
              ['showShortcuts', 'Show Shortcuts'],
              ['showBento', 'Show Workspace Cards'],
              ['compactMode', 'Compact Mode']
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between gap-2 text-xs text-foreground/90 cursor-pointer py-0.5"
            >
              <span>{label}</span>
              <Switch
                checked={prefs[key]}
                onCheckedChange={(checked) => updatePref(key, checked)}
              />
            </label>
          ))}
        </div>

        <div className="mt-3 pt-2.5 border-t border-border/60 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => {
              setCustomizeOpen(false)
              window.dispatchEvent(
                new CustomEvent('open-settings', { detail: { tab: 'search' } })
              )
            }}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
          >
            <span>Search engine settings</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomizeOpen(false)
              window.dispatchEvent(
                new CustomEvent('open-settings', { detail: { tab: 'startup' } })
              )
            }}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Settings2 className="w-3.5 h-3.5" />
              Full startup settings
            </span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomizeOpen(false)
              setShortcutsHelpOpen(true)
            }}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5" />
              Keyboard shortcuts
            </span>
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted">?</kbd>
          </button>
          <button
            type="button"
            onClick={handleResetPrefs}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" />
              Reset start page defaults
            </span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )

  const enginePillsNode = (
    <>
      {quickEngines.map((engId) => {
        const eng = SEARCH_ENGINES[engId]
        if (!eng) return null
        const active = engId === effectiveEngine
        return (
          <button
            key={engId}
            type="button"
            onClick={(e) => {
              const qToRun = effectiveQuery.trim() || query.trim()
              if (qToRun) {
                executeSearch(qToRun, {
                  engineOverride: engId,
                  inNewTab: e.ctrlKey || e.metaKey
                })
              } else {
                setSessionEngine(engId)
                inputRef.current?.focus()
              }
            }}
            onAuxClick={(e) => {
              if (e.button === 1) {
                const qToRun = effectiveQuery.trim() || query.trim()
                if (qToRun) {
                  e.preventDefault()
                  executeSearch(qToRun, { engineOverride: engId, inNewTab: true })
                }
              }
            }}
            className={`h-7 px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 border transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
              active
                ? 'bg-background/95 dark:bg-white/[0.1] text-foreground shadow-xs'
                : 'bg-transparent hover:bg-background/60 dark:hover:bg-white/[0.05] border-transparent hover:border-border/50 dark:hover:border-white/[0.08] text-muted-foreground/85 hover:text-foreground'
            }`}
            style={
              active
                ? {
                    borderColor: `${eng.color}70`,
                    boxShadow: `0 2px 14px -2px ${eng.color}38`
                  }
                : undefined
            }
            title={
              query.trim()
                ? `Search "${effectiveQuery.trim() || query.trim()}" on ${eng.name} (Ctrl+Click for new tab)`
                : `Switch search bar to ${eng.name} (${eng.bangs[0] || ''})`
            }
          >
            <EngineBrandGlyph engineId={engId} className="w-3.5 h-3.5 shrink-0" />
            <span>{eng.name}</span>
          </button>
        )
      })}
    </>
  )

  const openTabsList = useMemo(
    () => spaceTabs.filter((t) => t.id !== tab.id && !t.isPrivate && t.url && !isStartPageUrl(t.url)).slice(0, 5),
    [spaceTabs, tab.id]
  )

  const readingListItems = useMemo(
    () => bookmarksPool.filter((b) => b.isReadingList && /^https?:/.test(b.url)).slice(0, 5),
    [bookmarksPool]
  )

  const jumpBackInHeaderTabsNode = (
    <div className="inline-flex items-center p-0.5 rounded-full bg-background/60 dark:bg-white/[0.05] border border-border/50 dark:border-white/[0.07]">
      {(
        [
          ['recent', 'Recent'],
          ['tabs', `Tabs${openTabsList.length ? ` (${openTabsList.length})` : ''}`],
          ['reading', 'Reading']
        ] as const
      ).map(([id, label]) => {
        const active = activityTab === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => setActivityTab(id)}
            className={`h-5 px-2.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer ${
              active
                ? 'bg-card dark:bg-white/[0.14] text-foreground shadow-2xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )

  const jumpBackInContentNode =
    activityTab === 'tabs' ? (
      openTabsList.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-5 text-center">
          <Layers className="w-5 h-5 text-muted-foreground/45 mb-1.5" />
          <p className="text-xs text-muted-foreground">No other open tabs in this space yet.</p>
        </div>
      ) : (
        <div className="space-y-1">
          {openTabsList.map((t) => {
            const host = hostOf(t.url)
            const origin = originOf(t.url)
            let icon: string | null = null
            try {
              icon = faviconFor(t.favicon, new URL(t.url))
            } catch {}
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => useBrowserStore.getState().setActiveTabId(t.id)}
                className="w-full group flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-muted/65 dark:hover:bg-white/[0.06] text-left transition-colors cursor-pointer"
                title={t.url}
              >
                <span className="w-7 h-7 rounded-lg bg-background/70 dark:bg-white/[0.06] border border-border/50 dark:border-white/[0.08] flex items-center justify-center shrink-0">
                  <SiteIcon origin={origin} host={host} favicon={icon} size={15} />
                </span>
                <span className="text-[12px] font-medium text-foreground/95 truncate flex-1">
                  {t.title || host}
                </span>
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0"
                  style={{ backgroundColor: `${accent}1f`, color: accent }}
                >
                  Switch
                </span>
              </button>
            )
          })}
        </div>
      )
    ) : activityTab === 'reading' ? (
      readingListItems.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-5 text-center">
          <BookOpen className="w-5 h-5 text-muted-foreground/45 mb-1.5" />
          <p className="text-xs text-muted-foreground">
            Pages saved to your Reading List will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          {readingListItems.map((b) => {
            const host = hostOf(b.url)
            const origin = originOf(b.url)
            let icon: string | null = null
            try {
              icon = faviconFor(b.favicon, new URL(b.url))
            } catch {}
            return (
              <button
                key={b.id}
                type="button"
                onClick={(ev) => {
                  if (ev.ctrlKey || ev.metaKey) {
                    void openStartSearchInNewTab(b.url, undefined, false)
                  } else {
                    void navigateFromStartPage(tab.id, b.url)
                  }
                }}
                className="w-full group flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-muted/65 dark:hover:bg-white/[0.06] text-left transition-colors cursor-pointer"
                title={b.url}
              >
                <span className="w-7 h-7 rounded-lg bg-background/70 dark:bg-white/[0.06] border border-border/50 dark:border-white/[0.08] flex items-center justify-center shrink-0">
                  <SiteIcon origin={origin} host={host} favicon={icon} size={15} />
                </span>
                <span className="text-[12px] font-medium text-foreground/95 truncate flex-1">
                  {b.title || host}
                </span>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-muted/60 dark:bg-white/[0.06] text-[10px] text-muted-foreground truncate max-w-[115px]">
                  {host}
                </span>
              </button>
            )
          })}
        </div>
      )
    ) : recent.length === 0 ? (
      <div className="flex-1 flex flex-col items-center justify-center py-5 text-center">
        <HistoryIcon className="w-5 h-5 text-muted-foreground/45 mb-1.5" />
        <p className="text-xs text-muted-foreground">
          Pages you visit will appear here for one-click recall.
        </p>
      </div>
    ) : (
      <div className="space-y-1">
        {recent.map((e) => {
          const host = hostOf(e.url)
          const origin = originOf(e.url)
          let icon: string | null = null
          try {
            icon = faviconFor(e.favicon, new URL(e.url))
          } catch {}
          const rel = formatRelativeTime(e.visitedAt, nowMs)
          return (
            <div
              key={e.id}
              className="group flex items-center gap-1 rounded-xl hover:bg-muted/65 dark:hover:bg-white/[0.06] pr-1.5 transition-colors"
            >
              <button
                type="button"
                onClick={(ev) => {
                  if (ev.ctrlKey || ev.metaKey) {
                    void openStartSearchInNewTab(e.url, undefined, false)
                  } else {
                    void navigateFromStartPage(tab.id, e.url)
                  }
                }}
                className="flex-1 min-w-0 flex items-center gap-2.5 px-2 py-1.5 text-left cursor-pointer"
                title={e.url}
              >
                <span className="w-7 h-7 rounded-lg bg-background/70 dark:bg-white/[0.06] border border-border/50 dark:border-white/[0.08] flex items-center justify-center shrink-0">
                  <SiteIcon origin={origin} host={host} favicon={icon} size={15} />
                </span>
                <span className="text-[12px] font-medium text-foreground/95 truncate flex-1">
                  {e.title || host}
                </span>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-muted/60 dark:bg-white/[0.06] text-[10px] text-muted-foreground truncate max-w-[115px] group-hover:hidden">
                  {host}
                </span>
                {rel && (
                  <span className="text-[10px] text-muted-foreground/75 tabular-nums shrink-0 group-hover:hidden">
                    {rel}
                  </span>
                )}
              </button>
              <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void openStartSearchInNewTab(e.url, undefined, false)}
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background/80 transition-colors cursor-pointer"
                  title="Open in new tab"
                >
                  <ExternalLink className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => removeRecent(e)}
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                  title="Remove from history"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    )

  const completedTasksCount = tasks.filter((t) => t.done).length

  const notesCardNode = (
    <BentoCard
      icon={notesMode === 'notes' ? FileText : CheckSquare}
      title={
        notesMode === 'notes'
          ? `Notes${space ? ` · ${space.name}` : ''}`
          : `Tasks${tasks.length ? ` · ${completedTasksCount}/${tasks.length}` : ''}`
      }
      accent={accent}
      className="flex-1"
      action={
        <div className="flex items-center gap-2">
          {/* Segmented Notes / Tasks Toggle */}
          <div className="inline-flex items-center p-0.5 rounded-full bg-muted/65 dark:bg-white/[0.05] border border-border/50 dark:border-white/[0.07]">
            <button
              type="button"
              onClick={() => setNotesMode('notes')}
              className={`h-5 px-2 rounded-full text-[10px] font-semibold transition-all cursor-pointer ${
                notesMode === 'notes'
                  ? 'bg-background dark:bg-white/[0.14] text-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Notes
            </button>
            <button
              type="button"
              onClick={() => setNotesMode('tasks')}
              className={`h-5 px-2 rounded-full text-[10px] font-semibold transition-all cursor-pointer ${
                notesMode === 'tasks'
                  ? 'bg-background dark:bg-white/[0.14] text-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Tasks
            </button>
          </div>

          {notesMode === 'notes' && (
            <>
              {notesSaveStatus === 'saving' && (
                <span className="text-[10px] font-mono text-muted-foreground animate-pulse">
                  Saving…
                </span>
              )}
              {notesSaveStatus === 'saved' && (
                <span className="text-[10px] font-mono text-emerald-500 flex items-center gap-0.5">
                  <Check className="w-2.5 h-2.5" />
                  Saved
                </span>
              )}
              <button
                type="button"
                onClick={() => void handleOpenNotesDrawer()}
                className="h-6 pl-2.5 pr-1 rounded-full bg-muted/70 dark:bg-white/[0.06] hover:bg-muted dark:hover:bg-white/[0.11] text-[10.5px] font-semibold text-foreground/80 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Open full Space Notes drawer"
              >
                <span className="hidden sm:inline">Drawer</span>
                <span className="w-4 h-4 rounded-full bg-foreground text-background flex items-center justify-center">
                  <PanelRightOpen className="w-2.5 h-2.5" />
                </span>
              </button>
            </>
          )}
        </div>
      }
    >
      {notesMode === 'notes' ? (
        <textarea
          value={notes}
          onChange={(e) => handleNotesChange(e.target.value)}
          onBlur={() => void flushPendingNotes()}
          placeholder={`Quick scratchpad for ${space?.name || 'this space'}… Jot ideas, links, or tasks right here.`}
          spellCheck={false}
          rows={4}
          className="w-full flex-1 min-h-[104px] rounded-2xl bg-background/50 dark:bg-black/30 border border-border/55 dark:border-white/[0.07] focus:border-border dark:focus:border-white/[0.16] px-3.5 py-2.5 text-[12.5px] text-foreground leading-relaxed placeholder:text-muted-foreground/60 outline-none resize-none select-text transition-colors"
        />
      ) : (
        <div className="flex flex-col flex-1 min-h-[104px] gap-2">
          <form onSubmit={handleAddTask} className="flex items-center gap-1.5">
            <input
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Add a quick task and press Enter…"
              className="flex-1 h-8 px-3 rounded-xl bg-background/55 dark:bg-black/30 border border-border/55 dark:border-white/[0.08] focus:border-border text-xs text-foreground placeholder:text-muted-foreground/60 outline-none select-text"
            />
            <button
              type="submit"
              className="h-8 px-2.5 rounded-xl text-white text-xs font-semibold flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer shrink-0"
              style={{ backgroundColor: accent }}
              title="Add task"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </form>
          {tasks.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground/75">
              No tasks yet for {space?.name || 'this space'}.
            </div>
          ) : (
            <div className="space-y-1 max-h-[112px] overflow-y-auto pr-0.5" data-lenis-prevent>
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="group flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-muted/60 dark:hover:bg-white/[0.05] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task.id)}
                    className="flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer"
                  >
                    {task.done ? (
                      <CheckSquare className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
                    ) : (
                      <Square className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                    )}
                    <span
                      className={`text-xs truncate ${
                        task.done ? 'line-through text-muted-foreground/70' : 'text-foreground/95'
                      }`}
                    >
                      {task.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive cursor-pointer shrink-0 transition-opacity"
                    title="Delete task"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </BentoCard>
  )

  const splitsCardNode = (
    <BentoCard icon={Columns2} title="Split layouts" accent={accent} className="flex-1">
      {splits.length === 0 ? (
        <div className="flex-1 flex items-center gap-3.5 py-2 px-1">
          <div
            className="w-16 h-12 rounded-xl border border-border/60 dark:border-white/[0.08] p-1.5 flex gap-1.5 shrink-0 bg-background/45 dark:bg-black/25 shadow-inner"
            aria-hidden
          >
            <div className="flex-1 rounded-md opacity-45" style={{ backgroundColor: accent }} />
            <div className="flex-1 rounded-md bg-muted-foreground/20 dark:bg-white/[0.12]" />
          </div>
          <p className="text-xs text-muted-foreground/95 leading-relaxed">
            Pair two tabs side by side and choose{' '}
            <span className="font-semibold text-foreground">Save layout</span> in the split toolbar
            for one-click workspace pairs.
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          {splits.slice(0, 4).map((split) => (
            <div
              key={split.id}
              className="group flex items-center gap-2 rounded-xl hover:bg-muted/65 dark:hover:bg-white/[0.05] px-2 py-1.5 transition-colors"
            >
              <button
                type="button"
                onClick={() => void openSavedSplit(split)}
                className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
              >
                <span
                  className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${accent}18`, color: accent }}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-foreground truncate">{split.name}</div>
                  <div className="text-[10.5px] text-muted-foreground truncate">
                    {hostOf(split.primary.url)} + {hostOf(split.secondary.url)}
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => void removeSavedSplit(split.id)}
                className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all cursor-pointer"
                aria-label={`Delete layout ${split.name}`}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </BentoCard>
  )

  const downloadsCardNode =
    downloads.length > 0 ? (
      <BentoCard
        icon={Download}
        title="Recent downloads"
        accent={accent}
        action={
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('open-downloads'))}
            className="text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            See all
          </button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
          {downloads.map((d) => {
            const sizeLabel = formatBytes(d.totalBytes)
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => void api.downloads.showInFolder(d.savePath)}
                className="group flex items-center gap-2.5 rounded-xl border border-border/50 bg-background/45 hover:bg-muted/70 px-3 py-2 text-left transition-colors cursor-pointer min-w-0"
                title={`Show ${d.filename} in folder`}
              >
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${accent}15`, color: accent }}
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-foreground truncate">{d.filename}</div>
                  {sizeLabel && (
                    <div className="text-[10px] text-muted-foreground tabular-nums">
                      {sizeLabel}
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </BentoCard>
    ) : null

  const addShortcutCompactNode = (
    <Popover
      open={addShortcutOpen}
      onOpenChange={(open) => {
        setAddShortcutOpen(open)
        if (!open) {
          setShortcutError('')
          setEditingShortcutId(null)
          setNewShortcutTitle('')
          setNewShortcutUrl('')
        }
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          className="group flex items-center justify-center gap-2 p-2 rounded-xl border border-dashed border-border/80 dark:border-white/[0.15] hover:border-border dark:hover:border-white/30 bg-card/30 dark:bg-white/[0.02] hover:bg-card/70 dark:hover:bg-white/[0.06] text-[11.5px] font-medium text-muted-foreground hover:text-foreground transition-all cursor-pointer min-h-[50px]"
          title="Pin a custom shortcut"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add site</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="center"
        sideOffset={8}
        className="w-72 p-3.5 rounded-2xl bg-popover/95 backdrop-blur-2xl border-border/80 shadow-2xl select-none"
      >
        <form onSubmit={handleAddPinnedShortcut} className="space-y-2.5">
          <div className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <Pin className="w-3.5 h-3.5" style={{ color: accent }} />
            {editingShortcutId ? 'Edit Shortcut' : 'Pin Custom Shortcut'}
          </div>
          <div>
            <label className="block text-[10.5px] font-medium text-muted-foreground mb-1">
              Website URL
            </label>
            <input
              value={newShortcutUrl}
              onChange={(e) => {
                setNewShortcutUrl(e.target.value)
                if (shortcutError) setShortcutError('')
              }}
              placeholder="https://github.com"
              autoFocus
              className="w-full h-8 px-2.5 rounded-lg bg-background border border-border focus:border-primary/60 text-xs text-foreground outline-none select-text"
            />
          </div>
          <div>
            <label className="block text-[10.5px] font-medium text-muted-foreground mb-1">
              Title (optional)
            </label>
            <input
              value={newShortcutTitle}
              onChange={(e) => setNewShortcutTitle(e.target.value)}
              placeholder="GitHub"
              className="w-full h-8 px-2.5 rounded-lg bg-background border border-border focus:border-primary/60 text-xs text-foreground outline-none select-text"
            />
          </div>
          {shortcutError && <p className="text-[11px] text-destructive">{shortcutError}</p>}
          <div className="flex items-center justify-end gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setAddShortcutOpen(false)}
              className="h-7 px-2.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-7 px-3 rounded-lg text-xs font-semibold text-white shadow-2xs hover:opacity-95 transition-opacity cursor-pointer"
              style={{ backgroundColor: accent }}
            >
              {editingShortcutId ? 'Save' : 'Pin site'}
            </button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )

  const personalizedGreeting = prefs.greetingName.trim()
    ? `${greeting(now.getHours())}, ${prefs.greetingName.trim()}`
    : greeting(now.getHours())

  const headerControlsNode = (
    <>
      {activeBadge && <RewardBadge badge={activeBadge} />}
      {/* Quick Dark / Light Theme Toggle */}
      <button
        type="button"
        onClick={() => void handleToggleTheme()}
        className="h-7 w-7 rounded-full inline-flex items-center justify-center border bg-muted/60 dark:bg-white/[0.05] hover:bg-muted dark:hover:bg-white/[0.1] border-border/60 dark:border-white/[0.08] text-muted-foreground hover:text-foreground transition-all cursor-pointer shrink-0"
        title="Toggle Dark / Light theme"
        aria-label="Toggle Dark / Light theme"
      >
        {resolveIsDark(settings?.theme) ? (
          <Sun className="w-3 h-3" />
        ) : (
          <Moon className="w-3 h-3" />
        )}
      </button>

      {/* Ambient Soundscapes Mini Toggle */}
      <Popover open={soundMenuOpen} onOpenChange={setSoundMenuOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={`h-7 px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
              activeSoundscape !== 'none'
                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-500'
                : 'bg-muted/60 dark:bg-white/[0.05] hover:bg-muted dark:hover:bg-white/[0.1] border-border/60 dark:border-white/[0.08] text-muted-foreground hover:text-foreground'
            }`}
            title="Ambient soundscapes"
            aria-label="Ambient soundscapes"
          >
            <Headphones className="w-3 h-3" />
            {!isPaneCompact && (
              <span className="hidden xl:inline capitalize">
                {activeSoundscape === 'none' ? 'Audio' : activeSoundscape === 'white-noise' ? 'Noise' : activeSoundscape}
              </span>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={8}
          className="w-44 p-1.5 rounded-2xl bg-popover/95 backdrop-blur-2xl border-border/80 shadow-xl select-none"
        >
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Soundscapes
          </div>
          {(
            [
              ['none', 'Off'],
              ['rain', 'Soft Rain'],
              ['cafe', 'Cafe Ambience'],
              ['white-noise', 'White Noise']
            ] as const
          ).map(([id, label]) => {
            const active = activeSoundscape === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSetSoundscape(id)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-accent text-foreground font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
                }`}
              >
                <span>{label}</span>
                {active && <Check className="w-3 h-3" style={{ color: accent }} />}
              </button>
            )
          })}
        </PopoverContent>
      </Popover>

      {/* Mini Focus / Pomodoro Timer Pill */}
      <button
        type="button"
        onClick={() => togglePomodoro()}
        onContextMenu={(e) => {
          e.preventDefault()
          setPomodoroOpen(true)
        }}
        className={`h-7 px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 border transition-all cursor-pointer tabular-nums ${
          pomodoroRunning
            ? 'border-amber-500/40 bg-amber-500/15 text-amber-500'
            : 'bg-muted/60 dark:bg-white/[0.05] hover:bg-muted dark:hover:bg-white/[0.1] border-border/60 dark:border-white/[0.08] text-muted-foreground hover:text-foreground'
        }`}
        title={`Focus timer (${pomodoroMode}) — click to ${pomodoroRunning ? 'pause' : 'start'}, right-click to open`}
      >
        {pomodoroRunning ? (
          <Pause className="w-3 h-3" />
        ) : pomodoroTimeLeft < 25 * 60 ? (
          <Play className="w-3 h-3" />
        ) : (
          <Timer className="w-3 h-3" />
        )}
        {(!isPaneCompact || pomodoroRunning || pomodoroTimeLeft < 25 * 60) && (
          <span className="hidden sm:inline">
            {pomodoroRunning || pomodoroTimeLeft < 25 * 60 ? formatTimer(pomodoroTimeLeft) : 'Focus'}
          </span>
        )}
      </button>
    </>
  )

  const sharedLayoutProps = {
    paneWidth,
    spaceName: space?.name,
    accent,
    engineColor: effectiveEngineMeta.color,
    time,
    date,
    greetingText: personalizedGreeting,
    openTabsCount,
    splitsCount: splits.length,
    activeMeeting: !!activeMeeting,
    compactMode: prefs.compactMode,
    showClockGreeting: prefs.showClockGreeting,
    showQuickEngines: prefs.showQuickEngines,
    showShortcuts: prefs.showShortcuts,
    showBento: prefs.showBento,
    hiddenCount,
    wallpaper,
    customBgUrl: prefs.customBgUrl,
    bgDim: prefs.bgDim,
    privacyBlockedCount,
    duplicateTabsCount,
    onCleanDuplicates: () => window.dispatchEvent(new CustomEvent('open-tab-tidy')),
    onReorderPinned: handleReorderPinned,
    onEditPinned: handleEditPinned,
    shortcuts: combinedShortcuts,
    renderSiteIcon: (s: ShortcutTileData, size = 18) => (
      <SiteIcon origin={s.origin} host={s.host} favicon={s.favicon} size={size} />
    ),
    onOpenUrl: (url: string, inNewTab: boolean) => {
      if (inNewTab) {
        void openStartSearchInNewTab(url, undefined, false)
      } else {
        void navigateFromStartPage(tab.id, url)
      }
    },
    onPinShortcut: (s: ShortcutTileData) => {
      pinAutoShortcut({
        origin: s.origin,
        host: s.host,
        title: s.title,
        url: s.url,
        favicon: s.favicon,
        score: 1
      })
    },
    onUnpinShortcut: unpinShortcut,
    onHideShortcut: hideShortcut,
    onRestoreShortcuts: restoreShortcuts,
    onLaunchMeeting: () => setMeetingOpen(true),
    headerControls: headerControlsNode,
    customizeTrigger: customizeTriggerNode,
    searchHub: (
      <>
        {isActive && <ThemeScene />}
        {isActive && <NewYearCountdown />}
        {searchHub}
      </>
    ),
    enginePills: enginePillsNode,
    addShortcutButton: addShortcutCompactNode,
    jumpBackInHeaderTabs: jumpBackInHeaderTabsNode,
    jumpBackInContent: jumpBackInContentNode,
    notesCard: notesCardNode,
    splitsCard: splitsCardNode,
    downloadsCard: downloadsCardNode
  }

  return (
    <div
      ref={rootRef}
      className="start-page bg-background overflow-y-auto overflow-x-hidden flex flex-col"
      style={{
        display: 'flex',
        visibility: isActive ? 'visible' : 'hidden',
        opacity: isActive ? 1 : 0,
        pointerEvents: isActive ? 'auto' : 'none',
        zIndex: isActive ? 10 : 0,
        position: 'absolute',
        inset: paneStyle ? undefined : 0,
        ...paneStyle
      }}
      onMouseDown={() => {
        onFocusPane?.()
        window.dispatchEvent(new CustomEvent('tct:close-omnibox'))
      }}
      data-lenis-prevent
    >
      {isActive && (
        <div aria-hidden="true" className="sticky top-0 z-30 h-0 pointer-events-none">
          <SeasonalEffects surface="page" />
          <div className="christmas-lights" />
        </div>
      )}
      <div ref={layoutRef} className={fitStartPage ? 'flex flex-col grow shrink-0' : 'contents'}>
        {prefs.layout === 'lumora' && <LumoraStartLayout {...sharedLayoutProps} />}
        {prefs.layout === 'zen' && <ZenStartLayout {...sharedLayoutProps} />}
        {prefs.layout === 'cutout' && <CutoutStartLayout {...sharedLayoutProps} />}
        {prefs.layout === 'classic' && <ClassicStartLayout {...sharedLayoutProps} />}
      </div>
      {isActive && fitStartPage && <KhmerCornerArt />}
      {isActive && activeAccent === 'ide-chinese-new-year' && <LionDance />}

      {/* Keyboard Shortcuts Cheat Sheet Overlay (?) */}
      {shortcutsHelpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
          onClick={() => setShortcutsHelpOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border/80 bg-popover/95 backdrop-blur-2xl shadow-2xl p-5 select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-border/60">
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Keyboard className="w-4 h-4" style={{ color: accent }} />
                Start Page Shortcuts
              </h2>
              <button
                type="button"
                onClick={() => setShortcutsHelpOpen(false)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                aria-label="Close shortcuts"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {[
                ['/', 'Focus search bar'],
                ['>', 'Run browser commands (>focus, >rain, >theme…)'],
                ['Tab', 'Cycle search engine'],
                ['!g · !ddg · !br', 'Search engine bang shortcuts'],
                ['Ctrl + Enter', 'Open search or match in a new tab'],
                ['Esc', 'Close dropdown / clear search'],
                ['?', 'Toggle this shortcuts guide']
              ].map(([keys, desc]) => (
                <div
                  key={keys}
                  className="flex items-center justify-between gap-3 py-1.5 border-b border-border/35 last:border-0"
                >
                  <span className="text-muted-foreground">{desc}</span>
                  <kbd className="font-mono text-[10.5px] px-2 py-0.5 rounded-md border border-border/80 bg-muted/60 text-foreground shrink-0">
                    {keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
