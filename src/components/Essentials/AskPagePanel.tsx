import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Bot, Plus, RefreshCw, Send, Settings2, ShieldCheck, Square, Trash2, X } from 'lucide-react'
import { api } from '@/lib/ipc'
import { currentLanguage, useT } from '@/lib/i18n'
import { LANGUAGES } from '@/lib/locales'
import { COMPARE_TEXT_SCRIPT } from '@/lib/pageScripts'
import { runInTab } from '@/lib/webviewRegistry'
import { useSettings } from '@/hooks/useSettings'
import { useBrowserStore } from '@/store/useBrowserStore'
import { TRANSLATE_LANGUAGES } from '@/lib/translatePage'
import {
  buildCrossTabContext,
  loadAiSkills,
  MAX_CONTEXT_TABS,
  sanitizeSkillInput,
  saveAiSkills,
  type AiSkill,
  type TabContextSource
} from '@/lib/aiSkills'
import {
  askCustomOpenAi,
  loadCustomAiConfig,
  saveCustomAiConfig,
  validateAiBaseUrl,
  type CustomAiConfig
} from '@/lib/aiProvider'
import type { AiStatus } from '@/types/essentials'
import { activeTab, openInNewTab } from './EssentialsRuntime'

interface Message {
  role: 'user' | 'assistant'
  content: string
  error?: boolean
}

const newId = () => `ask-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

/** Side panel: questions about the current page, answered by a model on this computer (Ollama) */
export const AskPagePanel: React.FC = () => {
  const t = useT()
  const { settings, updateSettings } = useSettings()
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<AiStatus | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [pending, setPending] = useState<string | null>(null)
  const [customAi, setCustomAi] = useState<CustomAiConfig>(() => loadCustomAiConfig())
  const [showAiConfig, setShowAiConfig] = useState(false)
  const [aiConfigError, setAiConfigError] = useState<string | null>(null)
  const customAbortRef = useRef<AbortController | null>(null)
  const [contextTabIds, setContextTabIds] = useState<string[]>([])
  const [showTabPicker, setShowTabPicker] = useState(false)
  const [skills, setSkills] = useState<AiSkill[]>(() => loadAiSkills())
  const [addingSkill, setAddingSkill] = useState(false)
  const [skillLabel, setSkillLabel] = useState('')
  const [skillPrompt, setSkillPrompt] = useState('')
  const pendingRef = useRef<string | null>(null)
  pendingRef.current = pending
  const activeSpaceId = useBrowserStore((s) => s.activeSpaceId)
  const activeTabId = useBrowserStore((s) => s.activeTabId)
  const spaceTabs = useBrowserStore((s) => (activeSpaceId ? s.tabsBySpace[activeSpaceId] ?? [] : []))
  const otherTabs = spaceTabs.filter((tb) => tb.id !== activeTabId && /^https?:\/\//i.test(tb.url))

  const toggleContextTab = (id: string) => {
    setContextTabIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= MAX_CONTEXT_TABS ? prev : [...prev, id]
    )
  }

  const addSkill = () => {
    const clean = sanitizeSkillInput(skillLabel, skillPrompt)
    if (!clean) return
    const next = [{ id: `skill-${Date.now().toString(36)}`, ...clean }, ...skills]
    setSkills(next)
    saveAiSkills(next)
    setSkillLabel('')
    setSkillPrompt('')
    setAddingSkill(false)
  }

  const removeSkill = (id: string) => {
    const next = skills.filter((s) => s.id !== id)
    setSkills(next)
    saveAiSkills(next)
  }
  /** Page the conversation is about: a new page starts a new conversation */
  const pageRef = useRef('')
  const endRef = useRef<HTMLDivElement>(null)

  const check = useCallback(() => {
    setStatus(null)
    api.essentials.ai
      .status()
      .then(setStatus)
      .catch(() => setStatus({ available: false, models: [] }))
  }, [])

  const [queuedPrompt, setQueuedPrompt] = useState<string | null>(null)

  useEffect(() => {
    const toggle = (e: Event) => {
      const prompt = (e as CustomEvent<{ prompt?: unknown }>).detail?.prompt
      if (typeof prompt === 'string' && prompt.trim()) {
        setOpen(true)
        setQueuedPrompt(prompt.trim())
        return
      }
      setOpen((o) => !o)
    }
    window.addEventListener('tct:ask-page', toggle)
    return () => window.removeEventListener('tct:ask-page', toggle)
  }, [])

  useEffect(() => {
    if (open) check()
  }, [open, check])

  useEffect(() => {
    return api.essentials.ai.onChunk((chunk) => {
      if (chunk.id !== pendingRef.current) return
      setMessages((list) => {
        const last = list[list.length - 1]
        if (!last || last.role !== 'assistant') return list
        const content = chunk.error ? chunk.error : last.content + chunk.text
        return [...list.slice(0, -1), { ...last, content, error: !!chunk.error }]
      })
      if (chunk.done) setPending(null)
    })
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  const models = status?.models ?? []
  const ollamaModel = settings?.aiModel && models.includes(settings.aiModel) ? settings.aiModel : models[0] ?? ''
  const useCustom = customAi.enabled && !!customAi.model.trim() && validateAiBaseUrl(customAi.baseUrl).ok
  const model = useCustom ? customAi.model.trim() : ollamaModel

  const ask = async (question: string) => {
    const tab = activeTab()
    const q = question.trim()
    if (!q || !model || pending || !tab) return
    const page = await runInTab<{ title: string; text: string } | null>(tab.id, COMPARE_TEXT_SCRIPT)
    const primaryText = typeof page?.text === 'string' ? page.text.trim() : ''
    const sources: TabContextSource[] = [{ title: tab.title, url: tab.url, text: primaryText }]

    const attachedIds = contextTabIds.filter((id) => id !== tab.id)
    for (const tid of attachedIds) {
      const other = otherTabs.find((o) => o.id === tid)
      if (!other) continue
      const otherPage = await runInTab<{ title: string; text: string } | null>(other.id, COMPARE_TEXT_SCRIPT)
      const ot = typeof otherPage?.text === 'string' ? otherPage.text.trim() : ''
      if (ot) sources.push({ title: other.title, url: other.url, text: ot })
    }

    const text = buildCrossTabContext(sources)
    const ctxKey = `${tab.url}|${attachedIds.join(',')}`
    const history = pageRef.current === ctxKey ? messages.filter((m) => !m.error && m.content) : []
    pageRef.current = ctxKey
    if (!text) {
      setMessages([...history, { role: 'user', content: q }, { role: 'assistant', content: 'This page has no text to read.', error: true }])
      return
    }
    const id = newId()
    setInput('')
    setMessages([...history, { role: 'user', content: q }, { role: 'assistant', content: '' }])
    setPending(id)
    pendingRef.current = id
    if (useCustom) {
      const controller = new AbortController()
      customAbortRef.current = controller
      try {
        await askCustomOpenAi(customAi, {
          question: q,
          pageTitle: tab.title.slice(0, 1000),
          pageUrl: tab.url.slice(0, 8192),
          pageText: text.slice(0, 100_000),
          history: history.slice(-8).map(({ role, content }) => ({ role, content: content.slice(0, 20_000) })),
          signal: controller.signal,
          onChunk: (delta) => {
            if (pendingRef.current !== id) return
            setMessages((list) => {
              const last = list[list.length - 1]
              if (!last || last.role !== 'assistant') return list
              return [...list.slice(0, -1), { ...last, content: last.content + delta, error: false }]
            })
          }
        })
      } catch (err) {
        if (!controller.signal.aborted) {
          setMessages((l) => [
            ...l.slice(0, -1),
            { role: 'assistant', content: err instanceof Error ? err.message : 'Request failed', error: true }
          ])
        }
      } finally {
        if (customAbortRef.current === controller) customAbortRef.current = null
        if (pendingRef.current === id) setPending(null)
      }
      return
    }
    const ok = await api.essentials.ai
      .ask({
        id,
        model,
        question: q,
        pageTitle: tab.title.slice(0, 1000),
        pageUrl: tab.url.slice(0, 8192),
        pageText: text.slice(0, 100_000),
        history: history.slice(-8).map(({ role, content }) => ({ role, content: content.slice(0, 20_000) }))
      })
      .catch(() => false)
    if (!ok) {
      setPending(null)
      setMessages((l) => [...l.slice(0, -1), { role: 'assistant', content: 'The question could not be sent.', error: true }])
    }
  }

  useEffect(() => {
    if (!open || !queuedPrompt || !model || pending) return
    const q = queuedPrompt
    setQueuedPrompt(null)
    void ask(q)
  }, [open, queuedPrompt, model, pending])

  const stop = () => {
    customAbortRef.current?.abort()
    customAbortRef.current = null
    if (pending) void api.essentials.ai.cancel(pending)
    setPending(null)
  }

  const updateCustomAi = (patch: Partial<CustomAiConfig>) => {
    const next = { ...customAi, ...patch }
    setCustomAi(next)
    const valid = validateAiBaseUrl(next.baseUrl)
    setAiConfigError(next.enabled && !valid.ok ? valid.error : null)
    saveCustomAiConfig(next)
  }

  if (!open) return null

  const langName = (id: string) => TRANSLATE_LANGUAGES.find((l) => l.id === id)?.name ?? LANGUAGES.find((l) => l.id === id)?.name ?? id
  const target = langName(settings?.translateTo || currentLanguage())
  const quick = [
    { label: t('Summarize'), q: `Summarize this page in a short paragraph. Answer in ${langName(currentLanguage())}.` },
    { label: t('Key points'), q: `List the key points of this page. Answer in ${langName(currentLanguage())}.` },
    { label: t('Explain simply'), q: `Explain this page in simple words. Answer in ${langName(currentLanguage())}.` },
    { label: `→ ${target}`, q: `Translate the main text of this page into ${target}.` }
  ]

  return (
    <aside
      aria-label={t('Ask this page')}
      className="absolute top-0 right-0 bottom-0 w-[min(400px,100%)] bg-background/95 backdrop-blur-md border-l border-border shadow-2xl z-40 flex flex-col animate-in slide-in-from-right duration-200 select-text"
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <header className="h-12 px-4 border-b border-border flex items-center gap-2 shrink-0 bg-muted/20 select-none">
        <Bot className="w-4 h-4 text-primary" />
        <span className="text-xs font-bold flex-1">{t('Ask this page')}</span>
        {models.length > 1 && (
          <select
            aria-label="Model"
            value={model}
            onChange={(e) => void updateSettings({ aiModel: e.target.value })}
            className="h-7 max-w-[150px] px-1.5 rounded-lg bg-background border border-border text-[11px]"
          >
            {models.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        )}
        <button
          aria-label="AI provider settings"
          title="AI provider (Ollama or custom OpenAI-compatible API)"
          onClick={() => setShowAiConfig((v) => !v)}
          className={`w-7 h-7 flex items-center justify-center rounded-lg ${showAiConfig || useCustom ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted'}`}
        >
          <Settings2 className="w-3.5 h-3.5" />
        </button>
        <button aria-label={t('Close')} onClick={() => setOpen(false)} className="w-7 h-7 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
          <X className="w-4 h-4" />
        </button>
      </header>

      {showAiConfig && (
        <div className="p-3 border-b border-border bg-muted/20 space-y-2 text-[11px] shrink-0">
          <label className="flex items-center justify-between gap-2 cursor-pointer">
            <span className="font-semibold text-foreground">Use custom OpenAI-compatible API</span>
            <input
              type="checkbox"
              checked={customAi.enabled}
              onChange={(e) => updateCustomAi({ enabled: e.target.checked })}
              className="accent-primary"
            />
          </label>
          <p className="text-[10.5px] text-muted-foreground leading-snug">
            No local Ollama? Connect LM Studio (<code>http://127.0.0.1:1234/v1</code>) or a cloud HTTPS endpoint (OpenAI, OpenRouter, Groq, Gemini).
          </p>
          <input
            value={customAi.baseUrl}
            onChange={(e) => updateCustomAi({ baseUrl: e.target.value })}
            placeholder="https://api.openai.com/v1"
            className="w-full h-7 px-2 rounded-lg bg-background border border-border font-mono outline-none"
          />
          <div className="flex gap-1.5">
            <input
              value={customAi.model}
              onChange={(e) => updateCustomAi({ model: e.target.value })}
              placeholder="Model (e.g. gpt-4o-mini)"
              className="flex-1 min-w-0 h-7 px-2 rounded-lg bg-background border border-border outline-none"
            />
            <input
              type="password"
              value={customAi.apiKey}
              onChange={(e) => updateCustomAi({ apiKey: e.target.value })}
              placeholder="API key (optional)"
              className="flex-1 min-w-0 h-7 px-2 rounded-lg bg-background border border-border outline-none"
            />
          </div>
          {aiConfigError && <p className="text-destructive text-[10.5px]">{aiConfigError}</p>}
        </div>
      )}

      {!useCustom && status && (!status.available || models.length === 0) ? (
        <div className="p-5 space-y-3 text-xs leading-relaxed">
          <p className="font-semibold">{status.available ? 'No model is installed yet.' : 'Ollama is not running on this computer.'}</p>
          <p className="text-muted-foreground">
            Answers come from a free AI model on your own computer, so the pages you read are never sent to the internet. Install Ollama, then run this once in a terminal:
          </p>
          <code className="block p-2.5 rounded-lg bg-muted font-mono text-[11.5px]">ollama pull llama3.2</code>
          <div className="flex gap-2">
            <button onClick={() => void openInNewTab('https://ollama.com/download', 'Ollama')} className="h-8 px-3 rounded-lg font-semibold bg-primary text-primary-foreground">
              Get Ollama
            </button>
            <button onClick={check} className="h-8 px-3 rounded-lg border border-border hover:bg-muted inline-flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" /> {t('Retry')}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-3" data-lenis-prevent aria-live="polite">
            {messages.length === 0 && (
              <p className="flex items-start gap-2 text-[11.5px] text-muted-foreground">
                <ShieldCheck className="w-3.5 h-3.5 mt-0.5 text-emerald-500 shrink-0" /> Answered on this computer. Small models make mistakes: check important facts on the page.
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl px-3 py-2 text-[12.5px] leading-relaxed whitespace-pre-wrap break-words ${
                  m.role === 'user' ? 'bg-primary/10 ml-8' : m.error ? 'bg-destructive/10 text-destructive' : 'bg-muted/50 mr-4'
                }`}
              >
                {m.content || <span className="text-muted-foreground animate-pulse">…</span>}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="p-3 border-t border-border space-y-2 shrink-0">
            <div className="flex flex-wrap gap-1.5 items-center">
              {quick.map((a) => (
                <button key={a.label} disabled={!!pending || !model} onClick={() => void ask(a.q)} className="h-7 px-2.5 rounded-full text-[11.5px] border border-border hover:bg-muted disabled:opacity-40">
                  {a.label}
                </button>
              ))}
              {skills.map((s) => (
                <span key={s.id} className="inline-flex items-center h-7 rounded-full border border-primary/30 bg-primary/5 overflow-hidden">
                  <button
                    disabled={!!pending || !model}
                    onClick={() => void ask(s.prompt)}
                    className="px-2.5 h-full text-[11.5px] text-foreground hover:bg-primary/10 disabled:opacity-40"
                    title={s.prompt}
                  >
                    {s.label}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSkill(s.id)}
                    className="pr-2 h-full text-muted-foreground hover:text-destructive"
                    title="Delete skill"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={() => setAddingSkill((v) => !v)}
                className="h-7 px-2 rounded-full text-[11px] border border-dashed border-border text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                title="Add custom AI skill"
              >
                <Plus className="w-3 h-3" /> Skill
              </button>
              {otherTabs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowTabPicker((v) => !v)}
                  className={`h-7 px-2 rounded-full text-[11px] border inline-flex items-center gap-1 ${contextTabIds.length > 0 ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
                  title="Attach other open tabs (@tab context)"
                >
                  @ {contextTabIds.length > 0 ? `${contextTabIds.length} tab${contextTabIds.length > 1 ? 's' : ''}` : 'Tabs'}
                </button>
              )}
            </div>

            {showTabPicker && otherTabs.length > 0 && (
              <div className="max-h-28 overflow-y-auto p-2 rounded-xl border border-border bg-muted/30 space-y-1 text-[11px]">
                <div className="text-[10px] font-semibold text-muted-foreground uppercase px-1">Include up to {MAX_CONTEXT_TABS} tabs</div>
                {otherTabs.map((tb) => {
                  const selected = contextTabIds.includes(tb.id)
                  return (
                    <label key={tb.id} className="flex items-center gap-2 px-1.5 py-1 rounded-lg hover:bg-muted cursor-pointer">
                      <input type="checkbox" checked={selected} onChange={() => toggleContextTab(tb.id)} className="accent-primary" />
                      <span className="truncate flex-1">{tb.title || tb.url}</span>
                    </label>
                  )
                })}
              </div>
            )}

            {addingSkill && (
              <div className="p-2.5 rounded-xl border border-border bg-muted/30 space-y-1.5">
                <input
                  value={skillLabel}
                  onChange={(e) => setSkillLabel(e.target.value)}
                  maxLength={40}
                  placeholder="Skill name (e.g. Action items)"
                  className="w-full h-7 px-2 rounded-lg bg-background border border-border text-[11px] outline-none"
                />
                <input
                  value={skillPrompt}
                  onChange={(e) => setSkillPrompt(e.target.value)}
                  maxLength={1000}
                  placeholder="Prompt (e.g. Extract all action items as bullets)"
                  className="w-full h-7 px-2 rounded-lg bg-background border border-border text-[11px] outline-none"
                />
                <div className="flex justify-end gap-1.5">
                  <button type="button" onClick={() => setAddingSkill(false)} className="h-6 px-2 rounded-md text-[11px] border border-border hover:bg-muted">Cancel</button>
                  <button type="button" onClick={addSkill} disabled={!skillLabel.trim() || !skillPrompt.trim()} className="h-6 px-2.5 rounded-md text-[11px] font-semibold bg-primary text-primary-foreground disabled:opacity-40">Save</button>
                </div>
              </div>
            )}
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                void ask(input)
              }}
            >
              <input
                autoFocus
                value={input}
                maxLength={4000}
                aria-label={t('Ask this page')}
                placeholder={`${t('Ask this page')}…`}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 min-w-0 h-9 px-3 rounded-lg bg-background border border-border focus:border-primary/60 text-xs outline-none"
              />
              {pending ? (
                <button type="button" aria-label="Stop" onClick={stop} className="w-9 h-9 rounded-lg border border-border flex items-center justify-center hover:bg-muted">
                  <Square className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button type="submit" aria-label="Send" disabled={!input.trim() || !model} className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40">
                  <Send className="w-3.5 h-3.5" />
                </button>
              )}
            </form>
          </div>
        </>
      )}
    </aside>
  )
}
