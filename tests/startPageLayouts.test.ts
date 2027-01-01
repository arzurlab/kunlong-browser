import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/components/AppIconImage', () => ({
  AppIconImage: (props: React.ImgHTMLAttributes<HTMLImageElement>) =>
    React.createElement('img', { ...props, 'data-testid': 'app-icon' })
}))

vi.mock('@/components/StartPage/RewardArt', () => ({
  WallpaperArt: () => React.createElement('div', { 'data-testid': 'wallpaper-art' })
}))

describe('StartPageLayouts — KrongDevs Framed', async () => {
  const { LAYOUT_OPTIONS, LayoutPreviewThumb, KrongDevsStartLayout } = await import(
    '../src/components/StartPage/StartPageLayouts'
  )

  it('includes krongdevs layout alongside the remaining 3 layouts', () => {
    const ids = LAYOUT_OPTIONS.map((opt) => opt.id)
    expect(ids).toEqual(['lumora', 'cutout', 'classic', 'krongdevs'])

    const kd = LAYOUT_OPTIONS.find((opt) => opt.id === 'krongdevs')
    expect(kd).toBeDefined()
    expect(kd?.name).toBe('KrongDevs Framed')
    expect(kd?.subtitle.length).toBeGreaterThan(0)
  })

  it('renders an SVG preview thumbnail for every layout option', () => {
    for (const opt of LAYOUT_OPTIONS) {
      const html = renderToStaticMarkup(
        React.createElement(LayoutPreviewThumb, {
          layout: opt.id,
          active: opt.id === 'krongdevs',
          accent: '#f5b921'
        })
      )
      expect(html).toContain('<svg')
      expect(html).toContain('viewBox="0 0 64 40"')
    }
  })

  it('renders KrongDevsStartLayout with notches, hero text, rail, and floating glass card', () => {
    const html = renderToStaticMarkup(
      React.createElement(KrongDevsStartLayout, {
        spaceName: 'KrongDevs',
        accent: '#f5b921',
        engineColor: '#3b82f6',
        time: '17:45',
        date: 'Fri, Jan 1',
        greetingText: 'Good afternoon, Arzur',
        openTabsCount: 6,
        splitsCount: 2,
        compactMode: false,
        showClockGreeting: true,
        showQuickEngines: true,
        showShortcuts: true,
        showBento: true,
        hiddenCount: 0,
        wallpaper: 'aurora',
        customBgUrl: '',
        bgDim: 55,
        privacyBlockedCount: 128,
        shortcuts: [
          {
            id: 'p1',
            origin: 'https://krongdevs.org',
            host: 'krongdevs.org',
            title: 'KrongDevs',
            url: 'https://www.krongdevs.org/',
            pinned: true
          }
        ],
        renderSiteIcon: () => React.createElement('span', null, 'K'),
        onOpenUrl: () => {},
        onPinShortcut: () => {},
        onUnpinShortcut: () => {},
        onHideShortcut: () => {},
        onRestoreShortcuts: () => {},
        headerControls: React.createElement('button', { type: 'button' }, 'Theme'),
        customizeTrigger: React.createElement('button', { type: 'button' }, 'Customize'),
        searchHub: React.createElement('input', { placeholder: 'Search' }),
        themeScene: React.createElement('div', { 'data-testid': 'theme-scene' }, 'OG Edition'),
        enginePills: React.createElement('div', null, 'Engines'),
        addShortcutButton: React.createElement('button', { type: 'button' }, 'Add'),
        jumpBackInContent: React.createElement('div', null, 'Recent activity'),
        notesCard: React.createElement('div', null, 'Notes widget'),
        splitsCard: React.createElement('div', null, 'Splits widget'),
        downloadsCard: React.createElement('div', null, 'Downloads widget')
      })
    )

    expect(html).toContain('17:45')
    expect(html).toContain('Good afternoon,')
    expect(html).toContain('Arzur')
    expect(html).toContain('Explore KrongDevs')
    expect(html).toContain('Timeline')
    expect(html).toContain('01')
    expect(html).toContain('02')
    expect(html).toContain('Open Tabs')
    expect(html).toContain('Active Splits')
    expect(html).toContain('Blocked Trackers')
    expect(html).toContain('128')
    expect(html).toContain('Activity')
    expect(html).toContain('Notes')
    expect(html).toContain('h-[196px]')
    expect(html).toContain('Splits widget')
    expect(html).toContain('Downloads widget')
    expect(html).toContain('krongdevs-workspace-section')
    // ThemeScene is balanced opposite the clock/greeting, before the centered search bar
    expect(html.indexOf('data-testid="theme-scene"')).toBeGreaterThan(
      html.indexOf('Arzur')
    )
    expect(html.indexOf('data-testid="theme-scene"')).toBeLessThan(
      html.indexOf('placeholder="Search"')
    )
  })

  it('hides the below-the-fold workspace bento when showBento is false', () => {
    const html = renderToStaticMarkup(
      React.createElement(KrongDevsStartLayout, {
        accent: '#f5b921',
        engineColor: '#3b82f6',
        time: '09:10',
        date: 'Fri, Jan 1',
        greetingText: 'Good morning',
        openTabsCount: 1,
        splitsCount: 0,
        compactMode: false,
        showClockGreeting: true,
        showQuickEngines: false,
        showShortcuts: false,
        showBento: false,
        hiddenCount: 0,
        wallpaper: 'minimal',
        customBgUrl: '',
        bgDim: 55,
        privacyBlockedCount: 0,
        shortcuts: [],
        renderSiteIcon: () => null,
        onOpenUrl: () => {},
        onPinShortcut: () => {},
        onUnpinShortcut: () => {},
        onHideShortcut: () => {},
        onRestoreShortcuts: () => {},
        customizeTrigger: React.createElement('button', { type: 'button' }, 'Customize'),
        searchHub: React.createElement('input', { placeholder: 'Search' }),
        enginePills: null,
        addShortcutButton: null,
        jumpBackInContent: React.createElement('div', null, 'Activity'),
        notesCard: React.createElement('div', null, 'Notes widget'),
        splitsCard: React.createElement('div', null, 'Splits widget'),
        downloadsCard: React.createElement('div', null, 'Downloads widget')
      })
    )

    expect(html).not.toContain('krongdevs-workspace-section')
    expect(html).not.toContain('Notes widget')
    expect(html).toContain('Explore Bookmarks')
    expect(html).toContain('Quick Sites')
  })
})
