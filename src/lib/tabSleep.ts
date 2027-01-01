import type { Tab } from '@/types/api'
import { HAS_PIP_SCRIPT } from './miniPlayerScripts'
import { cloudChatOrigins } from '@shared/cloudChat'

// Only inspect the controls when a tab is about to be discarded. A reply can
// still be streaming long after the document has finished loading.
export const KEEP_TAB_AWAKE_SCRIPT = `(${HAS_PIP_SCRIPT}) || (() => {
  if (!${JSON.stringify(cloudChatOrigins)}.includes(location.origin)) return false;
  const selectors = [
    '[data-testid="stop-button"]', '[data-testid="stop-generation"]',
    '[aria-label^="Stop response" i]', '[aria-label^="Stop generating" i]',
    '[aria-label="Stop streaming" i]', '[aria-label="Stop message" i]'
  ];
  if (location.origin === 'https://gemini.google.com') selectors.push('.stop');
  const controls = document.querySelectorAll(':is(button, [role="button"]):is(' + selectors.join(',') + '):not(:disabled, [aria-disabled="true"])');
  return Array.from(controls).some(el => el.getClientRects().length > 0);
})()`

export interface TabSleepOptions {
  memorySaverEnabled: boolean
  sleepTimeoutMinutes?: number
  activeTabId: string | null
  splitTabId?: string | null
  extraSplitTabIds?: string[]
  miniPlayerTabId?: string | null
  deviceMemoryGb?: number
  now: number
}

const MINUTE_MS = 60 * 1000
const DEFAULT_SLEEP_MINUTES = 30
/** Minimum idle time before the background-tab RAM cap may hibernate an extra tab. */
const OVERFLOW_GRACE_MS = 10 * MINUTE_MS

export function maxAwakeBackgroundForDevice(deviceMemoryGb?: number): number {
  if (!deviceMemoryGb) return 12
  if (deviceMemoryGb <= 2) return 4
  if (deviceMemoryGb <= 4) return 8
  if (deviceMemoryGb < 8) return 10
  return 16
}

/**
 * Selects background tabs that should be put to sleep by Memory Saver.
 *
 * Tabs never sleep immediately when opening or switching between a normal set of tabs:
 * - Protected tabs (active, split panes, mini-player, pinned, audible, already sleeping) stay awake.
 * - Normal tabs only sleep after being idle past `sleepTimeoutMinutes` (default 30 min).
 * - Above the device's background-tab cap, oldest tabs only sleep once they have also been idle
 *   for at least `min(sleepTimeoutMinutes, 10 min)`, preventing reload thrashing on tab switches.
 */
export function getTabsToSleep(tabs: Tab[], options: TabSleepOptions): Tab[] {
  if (!options.memorySaverEnabled) return []

  const timeoutMs = Math.max(1, options.sleepTimeoutMinutes || DEFAULT_SLEEP_MINUTES) * MINUTE_MS
  const overflowGraceMs = Math.min(timeoutMs, OVERFLOW_GRACE_MS)
  const maxAwakeBackground = maxAwakeBackgroundForDevice(options.deviceMemoryGb)
  const protectedIds = new Set<string>()

  if (options.activeTabId) protectedIds.add(options.activeTabId)
  if (options.splitTabId) protectedIds.add(options.splitTabId)
  if (options.miniPlayerTabId) protectedIds.add(options.miniPlayerTabId)
  if (options.extraSplitTabIds) {
    for (const id of options.extraSplitTabIds) protectedIds.add(id)
  }

  const candidates = tabs
    .filter((t) => !protectedIds.has(t.id) && !t.isPinned && !t.isAudible && !t.isSleeping)
    .map((t) => ({ t, last: new Date(t.lastVisited || t.createdAt).getTime() || 0 }))
    .sort((a, b) => b.last - a.last)

  const toSleep: Tab[] = []
  candidates.forEach(({ t, last }, i) => {
    const idleMs = options.now - last
    if (idleMs > timeoutMs || (i >= maxAwakeBackground && idleMs >= overflowGraceMs)) {
      toSleep.push(t)
    }
  })

  return toSleep
}
