// Shared by native windows, the Tailwind build, and the Appearance picker.
// IDE adaptations include light counterparts and contrast-adjusted accents.
// Catppuccin, Graphite and Cyberpunk are inspired by https://tweakcn.com/editor/theme.
import bundled from './themes.json'

export type BrowserTheme = (typeof bundled)[number] & { hex: string }

// Kept out of shared/themes.json so older builds (which lack date scheduling) don't display them year-round.
export const SEASONAL_THEMES: BrowserTheme[] = [
  {
    id: 'ide-chinese-new-year',
    name: 'Chinese New Year',
    hex: '#ffcd69',
    lightPrimary: '#ae1429',
    darkPrimary: '#ffcd69',
    light: { background: '#fff9ef', chrome: '#f9dcd1', foreground: '#501421' },
    dark: { background: '#390f1c', chrome: '#240915', foreground: '#ffefd8' }
  },
  {
    id: 'ide-khmer-new-year',
    name: 'Khmer New Year',
    hex: '#ffce76',
    lightPrimary: '#234c9d',
    darkPrimary: '#ffce76',
    light: { background: '#fffaf0', chrome: '#dceafa', foreground: '#162b53' },
    dark: { background: '#12254b', chrome: '#0a1634', foreground: '#fff4d8' }
  }
]

export const BROWSER_THEMES: BrowserTheme[] = [
  ...SEASONAL_THEMES,
  ...bundled.map((theme) => ({ ...theme, hex: theme.darkPrimary }))
]
