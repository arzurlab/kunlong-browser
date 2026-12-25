import { describe, it, expect } from 'vitest'
import { getTabsToSleep, maxAwakeBackgroundForDevice } from '../src/lib/tabSleep'
import type { Tab } from '../src/types/api'

const NOW = Date.parse('2026-12-25T12:00:00.000Z')
const minsAgo = (m: number) => new Date(NOW - m * 60_000).toISOString()

function makeTab(id: string, idleMinutes: number, overrides: Partial<Tab> = {}): Tab {
  return {
    id,
    spaceId: 'default-personal-space',
    url: `https://example.com/${id}`,
    title: id,
    favicon: null,
    isPinned: false,
    order: 0,
    lastVisited: minsAgo(idleMinutes),
    createdAt: minsAgo(idleMinutes),
    ...overrides
  }
}

describe('tabSleep (Memory Saver)', () => {
  it('keeps all 10 tabs awake after staying on tab 1 for 5 minutes (even on low RAM)', () => {
    const tabs = Array.from({ length: 10 }, (_, i) => makeTab(`t${i + 1}`, i === 0 ? 0 : 5))

    for (const deviceMemoryGb of [undefined, 2, 4, 8]) {
      const toSleep = getTabsToSleep(tabs, {
        memorySaverEnabled: true,
        sleepTimeoutMinutes: 30,
        activeTabId: 't1',
        deviceMemoryGb,
        now: NOW
      })
      expect(toSleep).toEqual([])
    }
  })

  it('sleeps background tabs only after exceeding sleepTimeoutMinutes', () => {
    const tabs = [
      makeTab('active', 0),
      makeTab('recent', 10),
      makeTab('stale', 31),
      makeTab('pinned', 60, { isPinned: true }),
      makeTab('audible', 60, { isAudible: true }),
      makeTab('already-sleeping', 60, { isSleeping: true }),
      makeTab('split', 60),
      makeTab('extra-split', 60),
      makeTab('mini', 60)
    ]

    const toSleep = getTabsToSleep(tabs, {
      memorySaverEnabled: true,
      sleepTimeoutMinutes: 30,
      activeTabId: 'active',
      splitTabId: 'split',
      extraSplitTabIds: ['extra-split'],
      miniPlayerTabId: 'mini',
      deviceMemoryGb: 8,
      now: NOW
    })

    expect(toSleep.map((t) => t.id)).toEqual(['stale'])
  })

  it('applies overflow cap only after the 10-minute grace period', () => {
    const cap = maxAwakeBackgroundForDevice(4) // 8
    const tabs = [
      makeTab('active', 0),
      ...Array.from({ length: cap }, (_, i) => makeTab(`keep-${i}`, 12)),
      makeTab('overflow-fresh', 5),
      makeTab('overflow-idle', 12)
    ]

    const toSleep = getTabsToSleep(tabs, {
      memorySaverEnabled: true,
      sleepTimeoutMinutes: 30,
      activeTabId: 'active',
      deviceMemoryGb: 4,
      now: NOW
    })

    // overflow-fresh (5m) stays in the 8 most-recent slots; the two oldest idle tabs past 10m sleep
    expect(toSleep.map((t) => t.id)).toEqual(['keep-7', 'overflow-idle'])
  })

  it('returns no tabs when Memory Saver is disabled', () => {
    const tabs = [makeTab('active', 0), makeTab('very-old', 180)]
    const toSleep = getTabsToSleep(tabs, {
      memorySaverEnabled: false,
      sleepTimeoutMinutes: 30,
      activeTabId: 'active',
      now: NOW
    })
    expect(toSleep).toEqual([])
  })
})
