import React, { useEffect, useState } from 'react'
import { ExternalLink, Languages, Sparkles, X } from 'lucide-react'
import { TRANSLATE_LANGUAGES, translatePageUrl } from '@/lib/translatePage'
import { currentLanguage } from '@/lib/i18n'
import { useSettings } from '@/hooks/useSettings'
import { activeTab, openInNewTab } from './EssentialsRuntime'

/**
 * In-page translation bar: lets users pick a target language and either translate
 * inline inside Kunlong's AI panel (without leaving the tab) or open Google Translate.
 * Trigger with `window.dispatchEvent(new CustomEvent('tct:translate-page'))`.
 */
export const TranslateBar: React.FC = () => {
  const { settings, updateSettings } = useSettings()
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState(settings?.translateTo || currentLanguage())

  useEffect(() => {
    const onOpen = () => {
      setTarget(settings?.translateTo || currentLanguage())
      setOpen(true)
    }
    window.addEventListener('tct:translate-page', onOpen)
    return () => window.removeEventListener('tct:translate-page', onOpen)
  }, [settings?.translateTo])

  if (!open) return null

  const langName = TRANSLATE_LANGUAGES.find((l) => l.id === target)?.name ?? target

  const handleLangChange = (next: string) => {
    setTarget(next)
    void updateSettings({ translateTo: next })
  }

  const translateWithAi = () => {
    setOpen(false)
    window.dispatchEvent(
      new CustomEvent('tct:ask-page', {
        detail: { prompt: `Translate the main text of this page into ${langName}.` }
      })
    )
  }

  const openGoogleTranslate = () => {
    const tab = activeTab()
    const url = tab ? translatePageUrl(tab.url) : null
    setOpen(false)
    if (url) void openInNewTab(url, `Translation (${langName})`)
  }

  return (
    <div
      role="region"
      aria-label="Translate page"
      className="fixed top-14 right-4 z-[92] flex flex-wrap items-center gap-2 px-3 py-2 rounded-2xl border border-border bg-popover/95 backdrop-blur-xl shadow-2xl text-xs animate-in fade-in-50 slide-in-from-top-2 duration-150"
    >
      <Languages className="w-4 h-4 text-primary shrink-0" />
      <span className="font-semibold text-foreground">Translate to</span>
      <select
        value={target}
        onChange={(e) => handleLangChange(e.target.value)}
        aria-label="Target language"
        className="h-7 px-2 rounded-lg bg-background border border-border text-xs outline-none"
      >
        {TRANSLATE_LANGUAGES.map((l) => (
          <option key={l.id} value={l.id}>
            {l.name}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={translateWithAi}
        className="h-7 px-2.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-primary/90"
      >
        <Sparkles className="w-3 h-3" /> In panel (AI)
      </button>
      <button
        type="button"
        onClick={openGoogleTranslate}
        className="h-7 px-2.5 rounded-lg border border-border hover:bg-accent text-[11px] inline-flex items-center gap-1"
      >
        <ExternalLink className="w-3 h-3" /> Google Translate
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="h-7 w-7 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground flex items-center justify-center"
        title="Close"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
