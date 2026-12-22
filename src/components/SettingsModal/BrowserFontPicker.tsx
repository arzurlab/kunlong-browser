import { useRef, useState } from 'react'
import { Check, ChevronDown, RotateCcw } from 'lucide-react'
import { BROWSER_FONTS, browserFonts, resolveBrowserFont, type BrowserFont } from '@shared/browserFonts'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useT } from '@/lib/i18n'

interface Props {
  value?: BrowserFont
  disabled: boolean
  onChange: (font: BrowserFont) => void
}

export function BrowserFontPicker({ value, disabled, onChange }: Props) {
  const t = useT()
  const current = resolveBrowserFont(value)
  const [open, setOpen] = useState(false)
  const [preview, setPreview] = useState<BrowserFont>()
  const selected = useRef<HTMLButtonElement>(null)
  const sample = preview ?? current
  const label = t('Browser font')

  function choose(id: BrowserFont) {
    setOpen(false)
    setPreview(undefined)
    if (current !== id) onChange(id)
  }

  return (
    <Popover open={open} onOpenChange={(next) => {
      setPreview(undefined)
      setOpen(next)
    }}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className="group flex w-full flex-wrap items-center gap-3 rounded-xl border bg-card p-3 text-left transition-colors hover:border-primary/60 data-[state=open]:border-primary"
        >
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-[23px] font-normal tracking-tight text-primary"
            style={{ fontFamily: browserFonts[current].family }}
          >
            Aa
          </span>
          <span className="flex-1 basis-44">
            <span className="block text-xs font-medium">{label}</span>
            <span className="mt-0.5 block text-[12px] font-normal leading-4 text-muted-foreground">
              {t('Tabs, address bar and menus only')}
            </span>
          </span>
          <span className="ml-auto flex items-center gap-2 rounded-lg border bg-background px-2.5 py-2 text-xs font-normal group-hover:bg-muted">
            {t(browserFonts[current].label)}
            <ChevronDown size={14} className={open ? 'rotate-180' : ''} />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={label}
        data-lenis-prevent
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          selected.current?.focus()
        }}
        className="z-[100] flex max-h-[var(--radix-popover-content-available-height)] w-[min(26rem,92vw)] flex-col overflow-hidden bg-popover p-0"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b bg-muted/40 px-4 py-3">
          <div style={{ fontFamily: browserFonts[sample].family }} className="min-w-0 font-normal">
            <div className="truncate text-[19px] leading-7">
              {sample === 'noto-sans-khmer' ? 'សួស្តី Kunlong' : 'Kunlong Browser'}
            </div>
            <div className="text-xs text-muted-foreground">Aa Bb Cc · 0123456789</div>
          </div>
          <button
            type="button"
            disabled={current === 'system'}
            onClick={() => choose('system')}
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40"
          >
            <RotateCcw size={13} /> {t('Reset')}
          </button>
        </div>
        <div
          className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10.5rem),1fr))] gap-1 overflow-y-auto p-2"
          onMouseLeave={() => setPreview(undefined)}
          onBlur={() => setPreview(undefined)}
        >
          {BROWSER_FONTS.map((id) => (
            <button
              key={id}
              ref={id === current ? selected : undefined}
              type="button"
              aria-pressed={id === current}
              style={{ fontFamily: browserFonts[id].family }}
              onFocus={() => setPreview(id)}
              onMouseEnter={() => setPreview(id)}
              onClick={() => choose(id)}
              className="flex items-center justify-between gap-1 rounded-lg border border-transparent px-2.5 py-2 text-left text-[14px] font-normal hover:bg-muted aria-pressed:border-primary/30 aria-pressed:bg-primary/10 aria-pressed:text-primary"
            >
              {t(browserFonts[id].label)}
              {id === current && <Check className="shrink-0" size={15} />}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
