import React, { useState } from 'react'
import {
  Calculator,
  Scale,
  Palette,
  Copy,
  Check,
  ChevronDown,
  Pin,
  Sparkles,
  Globe,
  Compass
} from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  SEARCH_ENGINES,
  DEFAULT_ENGINE,
  type SearchEngineId,
  type QuickAnswer
} from '@/lib/searchEngines'

export interface EngineGroup {
  id: string
  label: string
  engines: SearchEngineId[]
}

export const ENGINE_GROUPS: EngineGroup[] = [
  {
    id: 'web',
    label: 'Web Search',
    engines: ['duckduckgo', 'google', 'brave', 'bing', 'startpage', 'ecosia']
  }
]

/** Quick engines cycled with Tab and shown as scope pills */
export const QUICK_SCOPE_ENGINES: SearchEngineId[] = [
  'duckduckgo',
  'google',
  'brave',
  'startpage',
  'ecosia',
  'bing'
]

/** Private-first ordering for PrivateStartPage scope pills */
export const PRIVATE_SCOPE_ENGINES: SearchEngineId[] = [
  'duckduckgo',
  'startpage',
  'brave',
  'ecosia',
  'google',
  'bing'
]

/** Engines displayed in the dropdown's instant multi-engine dispatch footer */
export const DISPATCH_FOOTER_ENGINES: SearchEngineId[] = [
  'google',
  'duckduckgo',
  'brave',
  'startpage',
  'ecosia',
  'bing'
]

export function bangActionLabel(engineId: SearchEngineId): string {
  const meta = SEARCH_ENGINES[engineId] || SEARCH_ENGINES[DEFAULT_ENGINE]
  return `Searching ${meta.name}`
}

/**
 * Crisp inline vector brand icons for all 6 supported web search engines.
 * Never depends on external /icons/*.svg assets on disk.
 */
export const EngineBrandGlyph: React.FC<{
  engineId: SearchEngineId
  className?: string
  color?: string
}> = ({ engineId, className = 'w-4 h-4', color }) => {
  const brandColor = color || SEARCH_ENGINES[engineId]?.color || '#6366f1'

  switch (engineId) {
    case 'duckduckgo':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
          <circle cx="12" cy="12" r="10" fill={brandColor} />
          <path
            d="M10.8 6.4c-2.2 0-3.7 1.6-3.7 3.8 0 1.4.5 2.7 1.1 3.9.5 1 .7 2 .6 3.1 1.4.5 3 .5 4.4.1-.2-1.1-.1-2 .5-2.8 1.5-.1 3.4-.6 3.9-1.6.3-.6-.2-1.1-1-1.3.7-.3 1.2-.8 1.1-1.3-.1-.5-.8-.7-1.9-.7-.4 0-.9.1-1.3.2-.4-2-1.8-3.4-3.7-3.4Z"
            fill="#fff"
          />
          <circle cx="11.6" cy="9.4" r="0.95" fill={brandColor} />
          <path d="M9.8 16.9l2.1 1.3 2-1.3-2 .4-2.1-.4Z" fill="#FED304" />
        </svg>
      )

    case 'google':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
          <path
            d="M21.6 12.23c0-.72-.06-1.4-.19-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.89-1.74 2.98-4.3 2.98-7.35Z"
            fill="#4285F4"
          />
          <path
            d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.24-2.5c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.58A9.99 9.99 0 0 0 12 22Z"
            fill="#34A853"
          />
          <path
            d="M6.41 13.92A6.01 6.01 0 0 1 6.1 12c0-.67.11-1.31.31-1.92V7.5H3.07A9.99 9.99 0 0 0 2 12c0 1.61.39 3.14 1.07 4.5l3.34-2.58Z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.96c1.47 0 2.78.5 3.82 1.5l2.86-2.86C16.95 2.99 14.7 2 12 2A9.99 9.99 0 0 0 3.07 7.5l3.34 2.58C7.2 7.72 9.4 5.96 12 5.96Z"
            fill="#EA4335"
          />
        </svg>
      )

    case 'bing':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
          <path
            d="M5.5 3.5L9.5 5v11.2l5.8-3.3-2.7-1.3-1.6-3.9 8 2.8v4.3L9.5 20.5l-4-2.2V3.5Z"
            fill={brandColor}
          />
        </svg>
      )

    case 'brave':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
          <path
            d="M12 2.5 5.4 5.2 4 9.7l1.8 7.5L12 21.5l6.2-4.3L20 9.7l-1.4-4.5L12 2.5Z"
            fill={brandColor}
          />
          <path
            d="M9.1 8.6h5.8l1.1 2.2-1.8 2.1-.9 2.9L12 17l-1.3-1.2-.9-2.9L8 10.8l1.1-2.2Z"
            fill="#fff"
          />
          <path d="M10.7 11.4h2.6L12 13.3l-1.3-1.9Z" fill={brandColor} />
        </svg>
      )

    case 'ecosia':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
          <circle cx="12" cy="12" r="9.8" fill={brandColor} fillOpacity="0.16" stroke={brandColor} strokeWidth="1.6" />
          <path
            d="M12 18.5v-5.2M12 14.5l-2-1.8M12 13c-2.6 0-4.5-1.7-4.5-4.1 0-2.1 1.8-3.8 4.5-4.4 2.7.6 4.5 2.3 4.5 4.4 0 2.4-1.9 4.1-4.5 4.1Z"
            stroke={brandColor}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )

    case 'startpage':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill={brandColor} />
          <circle cx="11.3" cy="11.3" r="4.1" stroke="#fff" strokeWidth="2" />
          <path d="M14.4 14.4 17.6 17.6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    default:
      return <Globe className={className} style={{ color: brandColor }} />
  }
}

export const EngineBadgeIcon: React.FC<{
  engineId: SearchEngineId
  size?: 'sm' | 'md'
}> = ({ engineId, size = 'md' }) => {
  const meta = SEARCH_ENGINES[engineId] || SEARCH_ENGINES[DEFAULT_ENGINE]
  const dim = size === 'sm' ? 'w-5 h-5 rounded-md' : 'w-6 h-6 rounded-lg'
  const glyphDim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'
  return (
    <span
      className={`${dim} inline-flex items-center justify-center shrink-0 border border-white/10`}
      style={{ backgroundColor: `${meta.color}18` }}
    >
      <EngineBrandGlyph engineId={engineId} className={glyphDim} />
    </span>
  )
}

interface EngineSwitcherPopoverProps {
  activeEngine: SearchEngineId
  defaultEngine: SearchEngineId
  onSelectEngine: (id: SearchEngineId) => void
  onPinDefaultEngine?: (id: SearchEngineId) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  variant?: 'default' | 'private'
}

export const EngineSwitcherPopover: React.FC<EngineSwitcherPopoverProps> = ({
  activeEngine,
  defaultEngine,
  onSelectEngine,
  onPinDefaultEngine,
  open,
  onOpenChange,
  variant = 'default'
}) => {
  const activeMeta = SEARCH_ENGINES[activeEngine] || SEARCH_ENGINES[DEFAULT_ENGINE]
  const isPrivate = variant === 'private'

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onMouseDown={(e) => e.stopPropagation()}
          className={`ml-2 h-10 pl-2.5 pr-2 rounded-2xl flex items-center gap-2 text-xs font-semibold transition-all shrink-0 cursor-pointer border ${
            isPrivate
              ? 'bg-white/[0.07] hover:bg-white/[0.12] border-white/10 text-zinc-100'
              : 'bg-muted/65 hover:bg-muted border-border/70 text-foreground shadow-2xs'
          }`}
          title={`Search engine: ${activeMeta.name} (Click to switch, or press Tab inside search)`}
          aria-label={`Search engine: ${activeMeta.name}`}
        >
          <EngineBrandGlyph engineId={activeEngine} className="w-4 h-4 shrink-0" />
          <span className="tracking-tight">{activeMeta.shortName}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 opacity-60 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={10}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className={`w-[340px] p-2.5 rounded-2xl shadow-2xl backdrop-blur-2xl select-none ${
          isPrivate
            ? 'bg-[#141022]/95 border-violet-500/30 text-zinc-100'
            : 'bg-popover/95 border-border/80 text-popover-foreground'
        }`}
      >
        <div className="px-2 pt-1 pb-2 flex items-center justify-between border-b border-border/50 mb-1.5">
          <div className="flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Search Engines
            </span>
          </div>
          <span
            className={`text-[10.5px] font-mono px-1.5 py-0.5 rounded border ${
              isPrivate
                ? 'border-white/10 bg-white/5 text-zinc-400'
                : 'border-border bg-muted/60 text-muted-foreground'
            }`}
          >
            Tab to cycle
          </span>
        </div>

        <div className="max-h-[370px] overflow-y-auto pr-0.5 space-y-2.5" data-lenis-prevent>
          {ENGINE_GROUPS.map((group) => (
            <div key={group.id}>
              <div
                className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                  isPrivate ? 'text-violet-300/75' : 'text-muted-foreground'
                }`}
              >
                {group.label}
              </div>
              <div className="space-y-0.5">
                {group.engines.map((engineId) => {
                  const eng = SEARCH_ENGINES[engineId]
                  if (!eng) return null
                  const isSelected = engineId === activeEngine
                  const isDefault = engineId === defaultEngine
                  const primaryBang = eng.bangs[0]

                  return (
                    <div
                      key={engineId}
                      className={`group/row flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors ${
                        isSelected
                          ? isPrivate
                            ? 'bg-violet-500/20 border border-violet-400/30'
                            : 'bg-accent/90 border border-border/70'
                          : isPrivate
                            ? 'hover:bg-white/[0.06] border border-transparent'
                            : 'hover:bg-muted/70 border border-transparent'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectEngine(engineId)
                          onOpenChange(false)
                        }}
                        className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <EngineBadgeIcon engineId={engineId} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold truncate">{eng.name}</span>
                            {primaryBang && (
                              <span
                                className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                                  isPrivate
                                    ? 'bg-white/10 text-zinc-300'
                                    : 'bg-muted text-muted-foreground'
                                }`}
                              >
                                {primaryBang}
                              </span>
                            )}
                            {!isPrivate && isDefault && (
                              <span className="text-[9.5px] font-semibold uppercase tracking-wide px-1.5 py-0.2 rounded-full bg-primary/15 text-primary">
                                Default
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-[11px] truncate ${
                              isPrivate ? 'text-zinc-400' : 'text-muted-foreground'
                            }`}
                          >
                            {eng.description}
                          </p>
                        </div>
                      </button>

                      {!isPrivate && onPinDefaultEngine && !isDefault && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onPinDefaultEngine(engineId)
                          }}
                          className="opacity-0 group-hover/row:opacity-100 focus:opacity-100 h-6 px-2 rounded-lg text-[10px] font-medium border border-border/80 bg-background/80 hover:bg-background text-muted-foreground hover:text-foreground flex items-center gap-1 transition-all shrink-0 cursor-pointer"
                          title={`Set ${eng.name} as default search engine`}
                        >
                          <Pin className="w-2.5 h-2.5" />
                          Default
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

interface QuickAnswerCardProps {
  answer: QuickAnswer
  isSelected?: boolean
  externalCopied?: boolean
  onMouseEnter?: () => void
  variant?: 'default' | 'private'
  accentColor?: string
}

export const QuickAnswerCard: React.FC<QuickAnswerCardProps> = ({
  answer,
  isSelected = false,
  externalCopied = false,
  onMouseEnter,
  variant = 'default',
  accentColor = '#6366f1'
}) => {
  const [localCopied, setLocalCopied] = useState(false)
  const copied = localCopied || externalCopied
  const isPrivate = variant === 'private'

  const copyValue = (e?: React.MouseEvent) => {
    e?.preventDefault()
    e?.stopPropagation()
    void navigator.clipboard?.writeText(answer.value).catch(() => {})
    setLocalCopied(true)
    setTimeout(() => setLocalCopied(false), 1600)
  }

  const Icon =
    answer.type === 'math' ? Calculator : answer.type === 'unit' ? Scale : Palette

  const badgeLabel =
    answer.type === 'math'
      ? 'Instant Calculator'
      : answer.type === 'unit'
        ? 'Unit Conversion'
        : 'Color Inspector'

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseDown={(e) => {
        e.preventDefault()
        copyValue()
      }}
      className={`mx-2 my-1.5 p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
        isPrivate
          ? isSelected
            ? 'bg-violet-500/20 border-violet-400/50'
            : 'bg-white/[0.06] border-violet-500/25 hover:bg-white/[0.09]'
          : isSelected
            ? 'bg-accent border-primary/40 shadow-sm'
            : 'bg-muted/45 border-border/70 hover:bg-muted/75'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {answer.type === 'color' && answer.colorHex ? (
          <div
            className="w-10 h-10 rounded-xl shrink-0 shadow-inner border border-black/15 dark:border-white/20"
            style={{ backgroundColor: answer.colorHex }}
          />
        ) : (
          <div
            className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center border border-white/10"
            style={{
              backgroundColor: `${accentColor}1f`,
              color: accentColor
            }}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={`text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1 ${
                isPrivate ? 'text-violet-300' : 'text-muted-foreground'
              }`}
            >
              <Sparkles className="w-2.5 h-2.5" />
              {badgeLabel}
            </span>
          </div>
          <div
            className={`text-base font-bold tracking-tight tabular-nums truncate ${
              isPrivate ? 'text-zinc-50' : 'text-foreground'
            }`}
          >
            {answer.title}
          </div>
          <div
            className={`text-xs truncate font-mono ${
              isPrivate ? 'text-zinc-400' : 'text-muted-foreground'
            }`}
          >
            {answer.subtitle}
          </div>
        </div>
      </div>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault()
          e.stopPropagation()
          copyValue(e)
        }}
        className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer border ${
          copied
            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
            : isPrivate
              ? 'bg-white/10 hover:bg-white/15 border-white/15 text-zinc-100'
              : 'bg-background/90 hover:bg-background border-border text-foreground shadow-2xs'
        }`}
        title={`Copy ${answer.value}`}
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5" />
            Copied!
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            Copy
          </>
        )}
      </button>
    </div>
  )
}
