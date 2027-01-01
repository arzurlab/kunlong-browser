import krongDevsLogo from '@/assets/krongdevs-logo.png'
import { useState } from 'react'
import {
  Check,
  ChevronDown,
  Flower2,
  Crown,
  Orbit,
  Gift,
  LampCeiling,
  Landmark,
  Leaf,
  MessageCircle,
  PartyPopper,
  Snowflake,
  Sparkles,
  Sun,
  Terminal,
  TreePine
} from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useT } from '@/lib/i18n'
import { ACCENT_OPTIONS, ACCENT_PRESETS } from '@/lib/theme'
import { useThemeStore } from '@/store/useThemeStore'

interface Props {
  current: string
  onTheme: (id: string) => void
  onAccent: (id: string) => void
}

const themeIcons: Record<string, typeof TreePine> = {
  'ide-chinese-new-year': LampCeiling,
  'ide-khmer-new-year': Landmark,
  'ide-founder': Crown,
  'ide-midnight-galaxy': Orbit,
  'ide-golden-lotus': Gift,
  'ide-christmas': TreePine,
  'ide-new-year': PartyPopper,
  'ide-spring': Flower2,
  'ide-summer': Sun,
  'ide-autumn': Leaf,
  'ide-winter': Snowflake,
  'ide-claude-code': Terminal,
  'ide-chatgpt': MessageCircle,
  'ide-gemini': Sparkles
}

function Swatch({ id }: { id: string }) {
  const Icon = themeIcons[id]
  return (
    <span
      data-accent={id}
      aria-hidden="true"
      className="flex h-6 w-10 shrink-0 overflow-hidden rounded-md border border-border bg-background"
    >
      <span className="w-3 bg-chrome" />
      <span className="m-auto text-primary">
        {id === 'ide-krongdev' ? <img src={krongDevsLogo} alt="" className="size-4 rounded-sm" /> : Icon ? <Icon size={15} /> : <span className="block h-1.5 w-4 rounded-full bg-primary" />}
      </span>
    </span>
  )
}

export function ThemePicker({ current, onTheme, onAccent }: Props) {
  const [open, setOpen] = useState(false)
  const t = useT()
  const original = { id: 'kunlong-blue', name: t('Original') }
  const selected =
    current === original.id ? original.name : ACCENT_PRESETS.find((p) => p.id === current)?.name
  const themes = [original, ...useThemeStore(state => state.themes)]

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-xs font-medium hover:border-primary focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="mr-auto font-semibold uppercase tracking-wider text-muted-foreground">
            {t('Theme Color')}
          </span>
          <Swatch id={current} />
          {selected || current}
          <ChevronDown size={15} className={open ? 'rotate-180' : ''} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={t('Theme Color')}
        data-lenis-prevent
        className="z-[100] w-[min(24rem,90vw)] max-h-[min(23rem,var(--radix-popover-content-available-height))] overflow-y-auto bg-popover p-2"
      >
        <div className="grid grid-cols-2 gap-1">
          {themes.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={current === id}
              onClick={() => {
                setOpen(false)
                onTheme(id)
              }}
              className="flex items-center gap-2 rounded-lg p-2 text-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring aria-pressed:bg-accent"
            >
              <Swatch id={id} />
              {name}
              {current === id && <Check size={13} className="ml-auto text-primary" />}
            </button>
          ))}
        </div>
        <h4 className="mt-2 border-t px-2 pt-3 text-xs text-muted-foreground">
          {t('Accent Color Presets')}
        </h4>
        <div className="flex justify-between p-2">
          {ACCENT_OPTIONS.map(({ id, hex, lightPrimary, name }) => (
            <button
              key={id}
              type="button"
              title={t(name)}
              aria-label={t(name)}
              aria-pressed={id === current}
              onClick={() => {
                setOpen(false)
                onAccent(id)
              }}
              style={{ backgroundColor: `light-dark(${lightPrimary}, ${hex})` }}
              className="grid size-7 place-items-center rounded-full text-white ring-offset-2 ring-offset-popover hover:ring-2 focus-visible:ring-2 aria-pressed:ring-2 ring-ring"
            >
              {id === current && <Check size={15} />}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
