import React, { useEffect, useMemo, useRef, useState } from 'react'
import { EyeOff, ArrowRight, ArrowUpRight, Check, Eye, ShieldCheck, X } from 'lucide-react'
import { useBrowserStore } from '@/store/useBrowserStore'
import {
  SEARCH_ENGINES,
  DEFAULT_ENGINE,
  isSearchEngineId,
  isUrl,
  parseSearchBang,
  evaluateQuickAnswer,
  type SearchEngineId
} from '@/lib/searchEngines'
import { navigateFromStartPage, openStartSearchInNewTab } from '@/lib/startPage'
import { api } from '@/lib/ipc'
import type { Tab } from '@/types/api'
import {
  EngineBrandGlyph,
  EngineSwitcherPopover,
  QuickAnswerCard,
  PRIVATE_SCOPE_ENGINES,
  bangActionLabel
} from './SearchEngineCatalog'

interface PrivateStartPageProps {
  tab: Tab
  isActive: boolean
  paneStyle?: React.CSSProperties
  onFocusPane?: () => void
}

const VIOLET = '#8b5cf6'

const NOT_SAVED = ['Browsing history', 'Cookies and site data', 'Logins and form entries', 'Cache and permissions you grant']
const STILL_VISIBLE = ['The websites you visit', 'Your employer or school network', 'Your internet provider']

/**
 * Start page of private tabs. Shows nothing from normal browsing (no history, shortcuts, notes,
 * downloads, recent searches) and makes no network requests while typing: search suggestions
 * are off, and quick answers (math, units, colors) are computed locally.
 */
export const PrivateStartPage: React.FC<PrivateStartPageProps> = ({ tab, isActive, paneStyle, onFocusPane }) => {
  const settings = useBrowserStore((s) => s.settings)
  const privateCount = useBrowserStore((s) => Object.values(s.tabsBySpace).flat().filter((t) => t.isPrivate).length)
  const [query, setQuery] = useState('')
  const [sessionEngine, setSessionEngine] = useState<SearchEngineId | null>(null)
  const [engineOpen, setEngineOpen] = useState(false)
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const rawDefault = settings?.defaultSearchEngine
  const defaultEngine: SearchEngineId = isSearchEngineId(rawDefault) ? rawDefault : DEFAULT_ENGINE
  const bang = useMemo(() => parseSearchBang(query), [query])
  const baseEngine = sessionEngine || defaultEngine
  const engine: SearchEngineId = bang ? bang.engineId : baseEngine
  const meta = SEARCH_ENGINES[engine] || SEARCH_ENGINES[DEFAULT_ENGINE]
  const cleanQuery = bang ? bang.cleanQuery : query
  const quickAnswer = useMemo(() => evaluateQuickAnswer(cleanQuery), [cleanQuery])
  const looksLikeUrl = !bang && isUrl(query.trim())

  useEffect(() => {
    if (!isActive) return
    const t = setTimeout(() => inputRef.current?.focus(), 60)
    return () => clearTimeout(t)
  }, [isActive])

  const run = (raw: string, override?: SearchEngineId, inNewTab = false) => {
    const input = raw.trim()
    if (!input) return
    const eng = override ?? (sessionEngine || undefined)
    if (inNewTab) void openStartSearchInNewTab(input, eng, true)
    else void navigateFromStartPage(tab.id, input, eng)
  }

  const cycleEngine = (reverse: boolean) => {
    const idx = PRIVATE_SCOPE_ENGINES.indexOf(engine)
    const n = PRIVATE_SCOPE_ENGINES.length
    const next = idx === -1 ? 0 : (idx + (reverse ? n - 1 : 1)) % n
    if (bang) setQuery(bang.cleanQuery)
    setSessionEngine(PRIVATE_SCOPE_ENGINES[next])
  }

  /** Close every private tab: the private session is wiped when the last one closes */
  const closeAllPrivate = async () => {
    const store = useBrowserStore.getState()
    const privateTabs = Object.values(store.tabsBySpace).flat().filter((t) => t.isPrivate)
    for (const t of privateTabs) {
      store.removeTabFromStore(t.id)
      await api.tabs.remove(t.id).catch(() => {})
    }
  }

  return (
    <div
      className="overflow-y-auto overflow-x-hidden flex flex-col bg-[#0a0812] text-zinc-100"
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
      {/* Stealth violet aurora + masked dot grid */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div
          className="absolute -top-52 left-1/2 -translate-x-1/2 w-[980px] h-[580px] rounded-full blur-3xl opacity-30"
          style={{ background: `radial-gradient(ellipse at center, ${VIOLET}, transparent 68%)` }}
        />
        <div
          className="absolute -bottom-56 -left-32 w-[560px] h-[520px] rounded-full blur-3xl opacity-[0.14]"
          style={{ background: 'radial-gradient(closest-side, #4c1d95, transparent)' }}
        />
        <div
          className="absolute -top-20 right-[12%] w-[380px] h-[320px] rounded-full blur-3xl opacity-[0.12] transition-colors duration-700"
          style={{ background: `radial-gradient(closest-side, ${meta.color}, transparent)` }}
        />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)',
            backgroundSize: '22px 22px',
            maskImage: 'radial-gradient(ellipse 70% 55% at 50% 25%, black 15%, transparent 95%)',
            WebkitMaskImage: 'radial-gradient(ellipse 70% 55% at 50% 25%, black 15%, transparent 95%)'
          }}
        />
      </div>

      <div className="relative w-full max-w-[760px] mx-auto px-6 pt-[10vh] pb-14 select-none">
        <header className="flex flex-col items-center text-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5 ring-1 ring-white/15"
            style={{ background: `linear-gradient(135deg, ${VIOLET}, #5b21b6)`, boxShadow: `0 12px 48px ${VIOLET}66` }}
          >
            <EyeOff className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-semibold tracking-tight bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
            You're browsing privately
          </h1>
          <p className="mt-3 text-sm text-zinc-400 max-w-md">
            Nothing from this tab is saved. When you close your last private tab, its cookies, site data and cache are erased.
          </p>
        </header>

        {/* Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run(query)
          }}
          className="relative mb-3 z-20"
        >
          <div
            className="pointer-events-none absolute -inset-[1.5px] rounded-[23px] transition-opacity duration-300"
            style={{
              opacity: focused ? 1 : 0,
              background: `linear-gradient(125deg, ${VIOLET}aa, ${meta.color}55 55%, transparent 90%)`
            }}
            aria-hidden
          />
          <div className="relative flex items-center h-14 rounded-[22px] bg-[#13101f]/90 border border-violet-500/30 backdrop-blur-2xl shadow-[0_10px_40px_-10px_rgba(139,92,246,0.45)]">
            <EngineSwitcherPopover
              variant="private"
              activeEngine={engine}
              defaultEngine={defaultEngine}
              onSelectEngine={(id) => {
                if (bang) setQuery(bang.cleanQuery)
                setSessionEngine(id)
                setTimeout(() => inputRef.current?.focus(), 20)
              }}
              open={engineOpen}
              onOpenChange={setEngineOpen}
            />
            {bang && (
              <span
                className="ml-2 px-2.5 py-1 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1.5 shrink-0 border"
                style={{ backgroundColor: `${meta.color}22`, borderColor: `${meta.color}55`, color: meta.color }}
              >
                <EngineBrandGlyph engineId={bang.engineId} className="w-3.5 h-3.5" />
                {bangActionLabel(bang.engineId)}
              </span>
            )}
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={(e) => {
                if (e.key === 'Tab' && !e.altKey && !e.ctrlKey && !e.metaKey) {
                  e.preventDefault()
                  cycleEngine(e.shiftKey)
                } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault()
                  run(query, undefined, true)
                } else if (e.key === 'Escape' && query) {
                  e.preventDefault()
                  setQuery('')
                }
              }}
              placeholder={`Search privately with ${meta.name}, try !bang or 2^10…`}
              className="flex-1 min-w-0 h-full px-3 bg-transparent text-[15px] text-zinc-100 placeholder:text-zinc-500 outline-none select-text"
            />
            {query ? (
              <div className="mr-2 flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    inputRef.current?.focus()
                  }}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-white/10"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <button
                  type="submit"
                  className="h-10 px-4 rounded-2xl text-xs font-semibold text-white flex items-center gap-1.5"
                  style={{ background: `linear-gradient(135deg, ${VIOLET}, #6d28d9)` }}
                >
                  {looksLikeUrl ? (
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
            ) : (
              <kbd className="mr-4 hidden sm:inline text-[10.5px] font-mono text-zinc-500 px-1.5 py-0.5 rounded-md border border-white/10 bg-white/5">
                Tab engine
              </kbd>
            )}
          </div>

          {/* Local-only instant answer (no network) */}
          {quickAnswer && (
            <div className="absolute left-0 right-0 top-full mt-2 py-0.5 rounded-2xl bg-[#13101f]/95 border border-violet-500/25 backdrop-blur-2xl shadow-2xl">
              <QuickAnswerCard answer={quickAnswer} variant="private" accentColor={VIOLET} />
            </div>
          )}
        </form>

        {/* Private scope pills */}
        <div className={`flex items-center justify-center flex-wrap gap-1.5 mb-10 ${quickAnswer ? 'invisible' : ''}`}>
          {PRIVATE_SCOPE_ENGINES.map((id) => {
            const eng = SEARCH_ENGINES[id]
            if (!eng) return null
            const active = id === engine
            return (
              <button
                key={id}
                type="button"
                onClick={(e) => {
                  const q = cleanQuery.trim()
                  if (q) run(q, id, e.ctrlKey || e.metaKey)
                  else {
                    setSessionEngine(id)
                    inputRef.current?.focus()
                  }
                }}
                className={`h-7 px-2.5 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1.5 border transition-all ${
                  active ? 'bg-white/[0.1] text-zinc-100' : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-zinc-400 hover:text-zinc-100'
                }`}
                style={active ? { borderColor: `${eng.color}77`, boxShadow: `0 2px 14px -3px ${eng.color}55` } : undefined}
                title={cleanQuery.trim() ? `Search privately on ${eng.name} (Ctrl+Click: new private tab)` : `Use ${eng.name} (${eng.bangs[0] || ''})`}
              >
                <EngineBrandGlyph engineId={id} className="w-3.5 h-3.5" />
                {eng.name}
              </button>
            )
          })}
        </div>

        {/* What private mode does and doesn't do */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] backdrop-blur-xl p-4">
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" aria-hidden />
            <h2 className="text-[11px] uppercase tracking-wider font-semibold text-violet-300 mb-3">Not saved after you close</h2>
            <ul className="space-y-2">
              {NOT_SAVED.map((item) => (
                <li key={item} className="flex items-center gap-2 text-xs text-zinc-300">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] backdrop-blur-xl p-4">
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/40 to-transparent" aria-hidden />
            <h2 className="text-[11px] uppercase tracking-wider font-semibold text-zinc-400 mb-3">Can still see your activity</h2>
            <ul className="space-y-2">
              {STILL_VISIBLE.map((item) => (
                <li key={item} className="flex items-center gap-2 text-xs text-zinc-300">
                  <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('open-settings', { detail: { tab: 'privacy' } }))}
              className="mt-3 text-[11px] text-violet-300 hover:text-violet-200 flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Hide your IP with Tor or a proxy
            </button>
          </section>
        </div>

        <div className="mt-8 flex items-center justify-center">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-xl text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
              {privateCount} private tab{privateCount === 1 ? '' : 's'} open
            </span>
            <span>·</span>
            <span className="text-zinc-500">No suggestions sent · answers computed locally</span>
            <span>·</span>
            <button onClick={() => void closeAllPrivate()} className="flex items-center gap-1 text-zinc-400 hover:text-rose-300 transition-colors">
              <X className="w-3.5 h-3.5" /> Close all
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
