import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Session } from 'electron'
import { ChatActivity, chatActivity } from '../electron/privacy/chatActivity'
import { cloudChatOrigins } from '../shared/cloudChat'
import { KEEP_TAB_AWAKE_SCRIPT } from '../src/lib/tabSleep'

afterEach(() => vi.useRealTimers())

describe('cloud chat and Memory Saver', () => {
  it.each(cloudChatOrigins)('protects %s before response headers arrive', origin => {
    const activity = new ChatActivity()
    activity.start(1, 10, origin)
    expect(activity.active(10)).toBe(true)
    expect(activity.active(11)).toBe(false)
    activity.finish(1)
    expect(activity.active(10)).toBe(false)
  })

  it('handles concurrent requests and isolated browser sessions', () => {
    const session = {} as Session
    const activity = chatActivity(session)
    activity.start(1, 10, 'https://chatgpt.com')
    activity.start(2, 10, 'https://chatgpt.com')
    activity.finish(1)
    expect(chatActivity(session).active(10)).toBe(true)
    expect(chatActivity({} as Session).active(10)).toBe(false)
    activity.finish(2)
    expect(activity.active(10)).toBe(false)
  })

  it('recognizes streaming replies on other sites without treating ordinary JSON as chat', () => {
    const activity = new ChatActivity()
    activity.start(1, 10, 'https://chat.deepseek.com.example.org', 'application/json')
    expect(activity.active(10)).toBe(false)
    activity.start(1, 10, '', 'text/event-stream; charset=utf-8')
    activity.start(2, 20, '', 'application/x-ndjson')
    expect(activity.active(10)).toBe(true)
    expect(activity.active(20)).toBe(true)
  })

  it('expires abandoned requests', () => {
    vi.useFakeTimers()
    const activity = new ChatActivity()
    activity.start(1, 10, 'https://chat.deepseek.com')
    vi.advanceTimersByTime(31 * 60_000)
    expect(activity.active(10)).toBe(false)
  })

  it('defers sleep during generation and keeps the picture-in-picture guard', () => {
    const origin = 'https://gemini.google.com'
    const check = new Function('location', 'document', 'window', 'return ' + KEEP_TAB_AWAKE_SCRIPT)
    const controls = [{ getClientRects: () => [{}] }]
    const page = { querySelectorAll: () => controls, pictureInPictureElement: false }
    expect(check({ origin }, page, {})).toBe(true)
    expect(check({ origin: 'https://www.perplexity.ai' }, page, {})).toBe(true)
    expect(check({ origin: 'https://chatgpt.com' }, page, {})).toBe(true)
    expect(check({ origin: 'https://example.org' }, page, {})).toBe(false)
    controls.pop()
    expect(check({ origin }, page, {})).toBe(false)
    page.pictureInPictureElement = true
    expect(check({ origin }, page, {})).toBe(true)
  })
})
