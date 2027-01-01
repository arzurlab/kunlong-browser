import { BrowserWindow, nativeTheme, session, type IpcMain } from 'electron'
import { BROWSER_THEMES } from '../../shared/browserThemes'
import { availableAccent } from './catalog'
import { goldenLotus, rewardForCode, profileThemes } from './goldenLotus'
import { localStorageService } from '../storage/localStorage'
import { secureHandle, Schemas } from '../security'
import type {
  ThemeMode,
  ResolvedTheme,
  AccentPreset,
  WebColorScheme,
  ThemeState,
  ThemeRewardResult,
  SetThemeData
} from '../../src/types/api'

export const DARK_BACKGROUND_COLOR = '#09090b'
export const LIGHT_BACKGROUND_COLOR = '#ffffff'

// Browser chrome titleBarOverlay colors
export const DARK_CHROME_COLOR = '#0d0e12'
export const LIGHT_CHROME_COLOR = '#f4f4f6'
export const DARK_SYMBOL_COLOR = '#f4f4f5'
export const LIGHT_SYMBOL_COLOR = '#18181b'

class ThemeManager {
  private themes = BROWSER_THEMES

  private get rewards(): string[] {
    const settings = localStorageService.getSettings()
    const rewards = new Set(settings.exclusiveRewards ?? [])
    rewards.delete('ide-dragon')
    if (settings.goldenLotusUnlocked) rewards.add(goldenLotus.id)
    if (rewards.has('ide-krongdev')) rewards.add('krongdev')
    if (rewards.has('ide-founder')) rewards.add('founder')
    return [...rewards]
  }

  public setCatalog(themes: typeof BROWSER_THEMES): void {
    this.themes = profileThemes(themes, this.rewards)
    const accent = availableAccent(this.accent, this.themes)
    if (accent !== this.accent) {
      this.accent = accent
      this.persistTheme({ accent })
    }
    this.broadcastThemeChanged()
  }

  private mode: ThemeMode = 'dark'
  private accent: AccentPreset = 'kunlong-blue'
  private webColorScheme: WebColorScheme = 'match-browser'
  private getMainWindow: (() => BrowserWindow | null) | null = null

  // The storage service loads the profile before windows are created. Its snapshot
  // also includes any theme changes still waiting for the next batched save.
  public getPersistedThemeSettings() {
    const settings = localStorageService.getSettings()
    const mode: ThemeMode = settings.theme === 'light' || settings.theme === 'system' ? settings.theme : 'dark'
    const raw = settings.accentPreset
    const scheme = settings.webColorScheme
    const webColorScheme: WebColorScheme =
      scheme === 'dark' || scheme === 'light' || scheme === 'system' ? scheme : 'match-browser'
    return { mode, accent: !raw || raw === 'orbit-blue' ? 'kunlong-blue' : raw, webColorScheme }
  }

  /**
   * Resolves the effective theme ('light' or 'dark') given mode ('light' | 'dark' | 'system')
   */
  public resolveTheme(mode: ThemeMode): ResolvedTheme {
    if (mode === 'system') {
      return nativeTheme.shouldUseDarkColors ? 'dark' : 'light'
    }
    return mode
  }

  /**
   * Resolves exact window background color aligned with CSS --background (#09090b for dark, #ffffff for light)
   */
  public getBackgroundColor(resolved: ResolvedTheme): string {
    const theme = this.themes.find((item) => item.id === this.accent)
    if (theme) return theme[resolved].background
    return resolved === 'dark' ? DARK_BACKGROUND_COLOR : LIGHT_BACKGROUND_COLOR
  }

  /**
   * Returns complete initial startup theme state and window background color before BrowserWindow is constructed
   */
  public getStartupTheme(): {
    mode: ThemeMode
    resolved: ResolvedTheme
    accent: AccentPreset
    webColorScheme: WebColorScheme
    backgroundColor: string
  } {
    const persisted = this.getPersistedThemeSettings()
    this.themes = profileThemes(this.themes, this.rewards)
    this.mode = persisted.mode
    this.accent = availableAccent(persisted.accent, this.themes)
    if (this.accent !== persisted.accent) this.persistTheme({ accent: this.accent })
    this.webColorScheme = persisted.webColorScheme

    const resolved = this.resolveTheme(this.mode)
    const backgroundColor = this.getBackgroundColor(resolved)

    // Pre-apply nativeTheme.themeSource before window displays
    this.applyNativeThemeSource(this.mode, this.webColorScheme)

    return {
      mode: this.mode,
      resolved,
      accent: this.accent,
      webColorScheme: this.webColorScheme,
      backgroundColor
    }
  }

  /**
   * Controls Chromium's nativeTheme.themeSource based on webColorScheme & browser mode
   * This guarantees websites receive the correct native @media (prefers-color-scheme)
   */
  public applyNativeThemeSource(mode: ThemeMode, webColorScheme: WebColorScheme): void {
    let source: 'light' | 'dark' | 'system' = 'system'

    if (webColorScheme === 'match-browser') {
      source = mode
    } else if (webColorScheme === 'light') {
      source = 'light'
    } else if (webColorScheme === 'dark') {
      source = 'dark'
    } else if (webColorScheme === 'system') {
      source = 'system'
    }

    nativeTheme.themeSource = source

    // Sync search engine cookies according to effective dark mode
    const isDark = nativeTheme.shouldUseDarkColors
    this.syncSearchEngineCookies(isDark).catch(() => {})
  }

  /**
   * Synchronize YouTube, DuckDuckGo, Google, Bing, and TradingView search cookies
   */
  public async syncSearchEngineCookies(_isDark: boolean): Promise<void> {
    const ses = session.defaultSession
    if (!ses) return

    try {
      // Clean up legacy hardcoded Bangkok PREF cookie if previously injected
      const ytCookies = await ses.cookies.get({ domain: '.youtube.com', name: 'PREF' })
      for (const c of ytCookies) {
        if (c.value && c.value.includes('Asia.Bangkok')) {
          await ses.cookies.remove('https://www.youtube.com', 'PREF')
        }
      }
    } catch {}

    try {
      // Clean up legacy injected TradingView theme cookie
      await ses.cookies.remove('https://www.tradingview.com', 'theme')
    } catch {}
  }

  /**
   * Applies background color and titleBarOverlay colors to a specific window
   */
  public updateWindowChrome(win: BrowserWindow, resolved: ResolvedTheme): void {
    if (win.isDestroyed()) return

    const isDark = resolved === 'dark'
    const bgColor = this.getBackgroundColor(resolved)

    // Set matching window background
    win.setBackgroundColor(bgColor)

    // Configure titleBarOverlay if supported and enabled on Windows or Linux
    if (typeof (win as any).setTitleBarOverlay === 'function') {
      try {
        ;(win as any).setTitleBarOverlay({
          color: this.themes.find((item) => item.id === this.accent)?.[resolved].chrome
            ?? (isDark ? DARK_CHROME_COLOR : LIGHT_CHROME_COLOR),
          symbolColor: isDark ? DARK_SYMBOL_COLOR : LIGHT_SYMBOL_COLOR,
          height: 40
        })
      } catch (err) {
        // Ignored if window frame or titleBarStyle doesn't accept overlay
      }
    }
  }

  /**
   * Broadcast theme updates to all active windows
   */
  public broadcastThemeChanged(): void {
    const resolved = this.resolveTheme(this.mode)
    const state = this.getState()

    for (const win of BrowserWindow.getAllWindows()) {
      if (!win.isDestroyed()) {
        this.updateWindowChrome(win, resolved)
        win.webContents.send('theme:changed', state)
      }
    }
  }

  // Use the same debounced atomic writer as other browser settings.
  private persistTheme(updates: SetThemeData): void {
    localStorageService.updateSettings({
      ...(updates.mode ? { theme: updates.mode } : {}),
      ...(updates.accent ? { accentPreset: updates.accent } : {}),
      ...(updates.webColorScheme ? { webColorScheme: updates.webColorScheme } : {})
    })
  }

  /**
   * Current snapshot of the theme state
   */
  public getState(): ThemeState {
    const resolved = this.resolveTheme(this.mode)
    return {
      themes: this.themes,
      rewards: this.rewards,
      mode: this.mode,
      resolved,
      accent: this.accent,
      webColorScheme: this.webColorScheme
    }
  }

  /**
   * Update theme state from IPC call or system event
   */
  public setTheme(data: SetThemeData): ThemeState {
    const previousMode = this.mode
    const previousScheme = this.webColorScheme
    if (data.mode !== undefined) {
      this.mode = data.mode
    }
    if (data.accent !== undefined) {
      this.accent = availableAccent(data.accent, this.themes)
      data = { ...data, accent: this.accent }
    }
    if (data.webColorScheme !== undefined) {
      this.webColorScheme = data.webColorScheme
    }

    if (this.mode !== previousMode || this.webColorScheme !== previousScheme) {
      this.applyNativeThemeSource(this.mode, this.webColorScheme)
    }
    this.persistTheme(data)
    this.broadcastThemeChanged()

    return this.getState()
  }

  public redeem(code: string): ThemeRewardResult | null {
    const reward = rewardForCode(code)
    if (!reward) return null
    const { id, name } = reward
    const rewards = this.rewards
    if (rewards.includes(id)) return { id, name, alreadyUnlocked: true }

    const exclusiveRewards = [...rewards, id]
    localStorageService.updateSettings({ exclusiveRewards })
    localStorageService.flushSave()
    this.themes = profileThemes(this.themes, exclusiveRewards)
    if (id.startsWith('ide-')) this.setTheme({ accent: id })
    else this.broadcastThemeChanged()
    return { id, name, alreadyUnlocked: false }
  }

  /**
   * Initialize theme manager and register IPC & OS theme listeners
   */
  public init(ipcMain: IpcMain, getMainWindow: () => BrowserWindow | null): void {
    this.getMainWindow = getMainWindow

    // 1. Listen for OS theme updates live
    nativeTheme.on('updated', () => {
      // If mode is 'system', OS theme change updates resolved theme live
      if (this.mode === 'system') {
        this.broadcastThemeChanged()
      }
    })

    secureHandle(ipcMain, 'theme:redeem', Schemas.themeCode, (_, code: string) => this.redeem(code))

    secureHandle(ipcMain, 'theme:get', null, () => {
      return this.getState()
    })

    secureHandle(ipcMain, 'theme:set', Schemas.themeSet, (_, data: SetThemeData) => {
      return this.setTheme(data)
    })
  }
}

export const themeManager = new ThemeManager()
