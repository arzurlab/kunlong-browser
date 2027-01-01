// Shared by native windows, the Tailwind build, and the Appearance picker.
// IDE adaptations include light counterparts and contrast-adjusted accents.
// Catppuccin, Graphite and Cyberpunk are inspired by https://tweakcn.com/editor/theme.
import bundled from './themes.json'

export type BrowserTheme = (typeof bundled)[number] & { hex: string }
export const BROWSER_THEMES: BrowserTheme[] = bundled.map((theme) => ({ ...theme, hex: theme.darkPrimary }))
