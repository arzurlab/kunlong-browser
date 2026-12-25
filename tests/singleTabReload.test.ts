import fs from 'node:fs'
import path from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { BROWSER_FIRST } from '@shared/shortcuts'
import { useBrowserStore } from '@/store/useBrowserStore'
import { focusedTabId } from '@/lib/tabLifecycle'
import type { Tab } from '@/types/api'

const makeTab = (id: string, url: string): Tab => ({
  id,
  spaceId: 'sp-1',
  url,
  title: id,
  favicon: null,
  isPinned: false,
  groupId: null,
  order: 0,
  lastVisited: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z'
})

describe('single-tab reload scoping', () => {
  beforeEach(() => {
    useBrowserStore.setState({
      activeSpaceId: 'sp-1',
      activeTabId: 'tab-a',
      splitTabId: null,
      focusedSplitTabId: null,
      splitActivePane: 'primary',
      extraSplitTabIds: [],
      tabsBySpace: {
        'sp-1': [
          makeTab('tab-a', 'https://github.com/arzurlab/kunlong-browser/issues'),
          makeTab('tab-b', 'https://github.com/arzurlab/kunlong-browser/issues')
        ]
      }
    })
  })

  it('marks reload and hard-reload as BROWSER_FIRST so they act immediately on the focused page', () => {
    expect(BROWSER_FIRST.has('reload')).toBe(true)
    expect(BROWSER_FIRST.has('hard-reload')).toBe(true)
  })

  it('targets only the active tab or focused split pane when duplicate URL tabs are open', () => {
    expect(focusedTabId()).toBe('tab-a')

    useBrowserStore.setState({ activeTabId: 'tab-b' })
    expect(focusedTabId()).toBe('tab-b')

    useBrowserStore.setState({
      activeTabId: 'tab-a',
      splitTabId: 'tab-b',
      focusedSplitTabId: 'tab-b',
      splitActivePane: 'secondary'
    })
    expect(focusedTabId()).toBe('tab-b')

    useBrowserStore.setState({ focusedSplitTabId: 'tab-a', splitActivePane: 'primary' })
    expect(focusedTabId()).toBe('tab-a')
  })

  it('always passes an explicit tabId from every reload event dispatcher', () => {
    const files = [
      'src/App.tsx',
      'src/components/TitleBar/TitleBar.tsx',
      'src/components/TabStrip/TabStrip.tsx',
      'src/components/Sidebar/Sidebar.tsx',
      'src/lib/favorites.ts'
    ]

    for (const rel of files) {
      const src = fs.readFileSync(path.resolve(__dirname, '..', rel), 'utf8')
      const untargetedCustomEvent = /new CustomEvent\('tct:webview-(?:hard-)?reload'\)/g
      const untargetedEmit = /emit\('tct:webview-(?:hard-)?reload'\)/g
      expect(src.match(untargetedCustomEvent), `${rel} has untargeted reload CustomEvent`).toBeNull()
      expect(src.match(untargetedEmit), `${rel} has untargeted reload emit`).toBeNull()
    }
  })
})
