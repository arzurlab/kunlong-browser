import { describe, expect, it } from 'vitest'
import { SHORTCUT_ACTIONS } from '@shared/shortcuts'
import { BROWSER_THEMES } from '@shared/browserThemes'
import { ACCENT_OPTIONS } from '@/lib/theme'
import { QUICK_FIND_COMMANDS, buildQuickFindThemeItems, filterQuickFindItems } from '@/lib/quickFind'
import type { Space, Tab } from '@/types/api'

const sampleSpaces: Space[] = [
  { id: 'sp-1', name: 'Work', color: '#3b82f6', icon: 'briefcase', order: 0, isActive: true, createdAt: 0 },
  { id: 'sp-2', name: 'Personal', color: '#10b981', icon: 'home', order: 1, isActive: false, createdAt: 0 }
]

const sampleTabs: Record<string, Tab[]> = {
  'sp-1': [
    {
      id: 't-1',
      spaceId: 'sp-1',
      title: 'GitHub Pull Requests',
      url: 'https://github.com/pulls',
      favicon: null,
      order: 0,
      isPinned: false,
      isMuted: false,
      isAudible: false,
      isSleeping: false,
      isPrivate: false,
      createdAt: 0,
      lastActiveAt: 0
    } as Tab
  ],
  'sp-2': [
    {
      id: 't-2',
      spaceId: 'sp-2',
      title: 'YouTube Music',
      url: 'https://music.youtube.com',
      favicon: null,
      order: 0,
      isPinned: false,
      isMuted: false,
      isAudible: true,
      isSleeping: false,
      isPrivate: false,
      createdAt: 0,
      lastActiveAt: 0
    } as Tab
  ]
}

describe('quick find command palette (Ctrl+Shift+P)', () => {
  it('assigns Mod+Shift+P exclusively to open-quick-find and moves blur-browser to Mod+Shift+H', () => {
    const quickFind = SHORTCUT_ACTIONS.find((a) => a.id === 'open-quick-find')
    expect(quickFind?.defaults).toEqual(['Mod+Shift+P'])

    const blurBrowser = SHORTCUT_ACTIONS.find((a) => a.id === 'toggle-blur-browser')
    expect(blurBrowser?.defaults).toEqual(['Mod+Shift+H'])

    const otherUsingP = SHORTCUT_ACTIONS.filter((a) => a.id !== 'open-quick-find').flatMap((a) => a.defaults)
    expect(otherUsingP).not.toContain('Mod+Shift+P')

    const otherUsingH = SHORTCUT_ACTIONS.filter((a) => a.id !== 'toggle-blur-browser').flatMap((a) => a.defaults)
    expect(otherUsingH).not.toContain('Mod+Shift+H')
  })

  it('references only valid shortcut action IDs', () => {
    const validIds = new Set(SHORTCUT_ACTIONS.map((a) => a.id))
    for (const cmd of QUICK_FIND_COMMANDS) {
      if (cmd.shortcutActionId) {
        expect(validIds.has(cmd.shortcutActionId), `${cmd.id} -> ${cmd.shortcutActionId}`).toBe(true)
      }
    }
  })

  it('returns commands, spaces, and tabs when query is empty', () => {
    const items = filterQuickFindItems({
      query: '',
      spaces: sampleSpaces,
      tabsBySpace: sampleTabs,
      activeSpaceId: 'sp-1',
      activeTabId: 't-1'
    })
    expect(items.some((i) => i.kind === 'command')).toBe(true)
    expect(items.some((i) => i.kind === 'space' && i.space.id === 'sp-2')).toBe(true)
    expect(items.some((i) => i.kind === 'tab' && i.tab.id === 't-2')).toBe(true)
  })

  it('filters commands by label or keyword, spaces by name, and tabs by title/url', () => {
    const themeMatches = filterQuickFindItems({
      query: 'dark',
      spaces: sampleSpaces,
      tabsBySpace: sampleTabs,
      activeSpaceId: 'sp-1',
      activeTabId: 't-1'
    })
    expect(themeMatches.some((i) => i.kind === 'command' && i.id === 'toggle-theme')).toBe(true)

    const spaceMatches = filterQuickFindItems({
      query: 'personal',
      spaces: sampleSpaces,
      tabsBySpace: sampleTabs,
      activeSpaceId: 'sp-1',
      activeTabId: 't-1'
    })
    expect(spaceMatches.some((i) => i.kind === 'space' && i.space.id === 'sp-2')).toBe(true)
    expect(spaceMatches.some((i) => i.kind === 'tab' && i.tab.id === 't-2')).toBe(true)

    const tabMatches = filterQuickFindItems({
      query: 'music.youtube',
      spaces: sampleSpaces,
      tabsBySpace: sampleTabs,
      activeSpaceId: 'sp-1',
      activeTabId: 't-1'
    })
    expect(tabMatches).toHaveLength(1)
    expect(tabMatches[0].kind).toBe('tab')
  })

  it('hides private-excluded commands in private windows', () => {
    const items = filterQuickFindItems({
      query: '',
      spaces: sampleSpaces,
      tabsBySpace: sampleTabs,
      activeSpaceId: 'sp-1',
      activeTabId: 't-1',
      isPrivateWindow: true
    })
    expect(items.some((i) => i.kind === 'command' && i.id === 'open-history')).toBe(false)
    expect(items.some((i) => i.kind === 'command' && i.id === 'new-window')).toBe(false)
    expect(items.some((i) => i.kind === 'command' && i.id === 'new-private-tab')).toBe(false)
    expect(items.some((i) => i.kind === 'command' && i.id === 'open-highlights')).toBe(false)
    expect(items.some((i) => i.kind === 'command' && i.id === 'open-snoozed-tabs')).toBe(false)
    expect(items.some((i) => i.kind === 'command' && i.id === 'open-smart-tools')).toBe(false)
  })

  it('exposes theme picker, theme modes, and direct theme search results', () => {
    const allThemes = buildQuickFindThemeItems('', 'ide-dracula')
    expect(allThemes).toHaveLength(BROWSER_THEMES.length + ACCENT_OPTIONS.length)
    expect(allThemes.find((t) => t.themeId === 'ide-dracula')?.isActive).toBe(true)

    const themeQuery = filterQuickFindItems({
      query: 'theme',
      spaces: sampleSpaces,
      tabsBySpace: sampleTabs,
      activeSpaceId: 'sp-1',
      activeTabId: 't-1',
      currentAccent: 'ide-dracula'
    })
    expect(themeQuery.some((i) => i.kind === 'command' && i.id === 'choose-theme')).toBe(true)
    expect(themeQuery.some((i) => i.kind === 'command' && i.id === 'toggle-theme')).toBe(true)
    expect(themeQuery.some((i) => i.kind === 'command' && i.id === 'theme-mode-dark')).toBe(true)
    expect(themeQuery.some((i) => i.kind === 'command' && i.id === 'theme-mode-light')).toBe(true)
    expect(themeQuery.some((i) => i.kind === 'command' && i.id === 'theme-mode-system')).toBe(true)

    const draculaQuery = filterQuickFindItems({
      query: 'dracula',
      spaces: sampleSpaces,
      tabsBySpace: sampleTabs,
      activeSpaceId: 'sp-1',
      activeTabId: 't-1',
      currentAccent: 'ide-dracula'
    })
    expect(draculaQuery.some((i) => i.kind === 'theme' && i.themeId === 'ide-dracula' && i.isActive)).toBe(true)
  })

  it('includes previously missing navigation, view, page, and tools commands', () => {
    const ids = new Set(QUICK_FIND_COMMANDS.map((c) => c.id))
    for (const expected of [
      'hard-reload',
      'back',
      'forward',
      'zoom-in',
      'zoom-out',
      'zoom-reset',
      'print-page',
      'save-page',
      'view-source',
      'toggle-favorites-bar',
      'open-favorites',
      'read-aloud',
      'translate-page',
      'open-focus-timer',
      'open-meeting-mode',
      'open-addresses',
      'open-space-templates',
      'open-boosts',
      'hide-element',
      'open-highlights',
      'open-snoozed-tabs',
      'open-smart-tools',
      'clear-data',
      'open-about',
      'open-onboarding',
      'toggle-fullscreen',
      'open-command-bar',
      'focus-address-bar',
      'switch-tab-last',
      'open-extensions-folder'
    ]) {
      expect(ids.has(expected), expected).toBe(true)
    }
  })
})
