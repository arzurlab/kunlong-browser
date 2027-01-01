import type { Session } from 'electron'
import { cloudChatOrigins } from '../../shared/cloudChat'

const chatOrigins = new Set(cloudChatOrigins)
const maxAge = 30 * 60_000

// One tracker per session. Never retain URLs, headers, prompts or response bodies.
export class ChatActivity {
  private pending = new Map<number, { tab: number; since: number }>()

  start(id: number, tab: number | undefined, pageOrigin: string, contentType = '') {
    if (!tab || this.pending.has(id)) return
    // Known chat pages also need protection while waiting for the first byte.
    // Other sites can be recognized by a streamed POST response.
    if (!chatOrigins.has(pageOrigin) && !/^(text\/event-stream|application\/(x-)?ndjson)\b/i.test(contentType)) return
    if (this.pending.size >= 1024) this.pending.delete(this.pending.keys().next().value!)
    this.pending.set(id, { tab, since: Date.now() })
  }

  finish(id: number) {
    this.pending.delete(id)
  }

  active(tab: number) {
    const cutoff = Date.now() - maxAge
    for (const [id, request] of this.pending) {
      if (request.since < cutoff) this.pending.delete(id)
      else if (request.tab === tab) return true
    }
    return false
  }
}

const sessions = new WeakMap<Session, ChatActivity>()

export function chatActivity(session: Session): ChatActivity {
  let tracker = sessions.get(session)
  if (!tracker) {
    tracker = new ChatActivity()
    sessions.set(session, tracker)
  }
  return tracker
}
