import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, Square, Volume2, X } from 'lucide-react'
import { COMPARE_TEXT_SCRIPT } from '@/lib/pageScripts'
import { runInTab } from '@/lib/webviewRegistry'
import { useBrowserStore } from '@/store/useBrowserStore'
import { toast } from 'sonner'

const RATES = [0.75, 1, 1.25, 1.5, 2] as const

/**
 * Floating Read Aloud bar (Edge-style TTS) using Chromium's local speechSynthesis.
 * Trigger with `window.dispatchEvent(new CustomEvent('tct:read-aloud'))`.
 */
export const ReadAloudBar: React.FC = () => {
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [paused, setPaused] = useState(false)
  const [rate, setRate] = useState<number>(1)
  const [text, setText] = useState('')
  const [title, setTitle] = useState('')
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [voiceUri, setVoiceUri] = useState('')
  const reqIdRef = useRef(0)

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => {
    if (!supported) return
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices())
    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices
    return () => {
      window.speechSynthesis.onvoiceschanged = null
    }
  }, [supported])

  const stop = useCallback(() => {
    reqIdRef.current += 1
    if (supported) window.speechSynthesis.cancel()
    setPlaying(false)
    setPaused(false)
  }, [supported])

  const speakText = useCallback(
    (content: string, speed: number, selectedVoiceUri: string) => {
      if (!supported || !content.trim()) return
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(content.slice(0, 50_000))
      utterance.rate = speed
      const voice = voices.find((v) => v.voiceURI === selectedVoiceUri)
      if (voice) utterance.voice = voice
      utterance.onend = () => {
        setPlaying(false)
        setPaused(false)
      }
      utterance.onerror = () => {
        setPlaying(false)
        setPaused(false)
      }
      window.speechSynthesis.speak(utterance)
      setPlaying(true)
      setPaused(false)
    },
    [supported, voices]
  )

  useEffect(() => {
    const startFromActiveTab = async () => {
      if (!supported) {
        toast.error('Read Aloud is not available on this system')
        return
      }
      const s = useBrowserStore.getState()
      const tab = s.activeSpaceId ? s.tabsBySpace[s.activeSpaceId]?.find((t) => t.id === s.activeTabId) : null
      if (!tab) return
      const myReq = ++reqIdRef.current
      const page = await runInTab<{ title?: string; text?: string } | null>(tab.id, COMPARE_TEXT_SCRIPT)
      if (reqIdRef.current !== myReq) return
      const bodyText = typeof page?.text === 'string' ? page.text.trim() : ''
      if (!bodyText) {
        toast.info('This page has no readable text')
        return
      }
      const pageTitle = (page?.title || tab.title || 'Current page').slice(0, 120)
      setTitle(pageTitle)
      setText(bodyText)
      setOpen(true)
      speakText(`${pageTitle}. ${bodyText}`, rate, voiceUri)
    }

    window.addEventListener('tct:read-aloud', startFromActiveTab)
    return () => window.removeEventListener('tct:read-aloud', startFromActiveTab)
  }, [supported, rate, voiceUri, speakText])

  useEffect(() => {
    return () => stop()
  }, [stop])

  if (!open) return null

  const togglePlayPause = () => {
    if (!supported) return
    if (!playing) {
      speakText(`${title}. ${text}`, rate, voiceUri)
      return
    }
    if (paused) {
      window.speechSynthesis.resume()
      setPaused(false)
    } else {
      window.speechSynthesis.pause()
      setPaused(true)
    }
  }

  const changeRate = (nextRate: number) => {
    setRate(nextRate)
    if (playing) speakText(`${title}. ${text}`, nextRate, voiceUri)
  }

  const changeVoice = (nextUri: string) => {
    setVoiceUri(nextUri)
    if (playing) speakText(`${title}. ${text}`, rate, nextUri)
  }

  return (
    <div
      role="region"
      aria-label="Read aloud controls"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] flex items-center gap-2 px-3 py-2 rounded-2xl border border-border bg-popover/95 backdrop-blur-xl shadow-2xl text-xs max-w-[92vw]"
    >
      <Volume2 className="w-4 h-4 text-primary shrink-0" />
      <span className="max-w-[160px] truncate font-medium text-foreground hidden sm:inline" title={title}>
        {title}
      </span>

      <button
        type="button"
        onClick={togglePlayPause}
        className="h-7 w-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 shrink-0"
        title={playing && !paused ? 'Pause' : 'Play'}
      >
        {playing && !paused ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      </button>

      <button
        type="button"
        onClick={stop}
        className="h-7 w-7 rounded-lg border border-border hover:bg-accent flex items-center justify-center shrink-0"
        title="Stop"
      >
        <Square className="w-3 h-3" />
      </button>

      <select
        value={rate}
        onChange={(e) => changeRate(Number(e.target.value))}
        aria-label="Reading speed"
        className="h-7 px-1.5 rounded-lg bg-background border border-border text-[11px] font-mono outline-none"
      >
        {RATES.map((r) => (
          <option key={r} value={r}>
            {r}x
          </option>
        ))}
      </select>

      {voices.length > 0 && (
        <select
          value={voiceUri}
          onChange={(e) => changeVoice(e.target.value)}
          aria-label="Reading voice"
          className="h-7 px-1.5 rounded-lg bg-background border border-border text-[11px] max-w-[150px] outline-none hidden md:block"
        >
          <option value="">Default voice</option>
          {voices.slice(0, 40).map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name} ({v.lang})
            </option>
          ))}
        </select>
      )}

      <button
        type="button"
        onClick={() => {
          stop()
          setOpen(false)
        }}
        className="h-7 w-7 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground flex items-center justify-center shrink-0"
        title="Close"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
