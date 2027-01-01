import type { BrowserTheme } from './browserThemes'
import { hexToHsl } from './color'

function mix(from: string, to: string, amount: number) {
  const channels = [1, 3, 5].map((offset) => {
    const a = parseInt(from.slice(offset, offset + 2), 16)
    const b = parseInt(to.slice(offset, offset + 2), 16)
    return Math.round(a + (b - a) * amount).toString(16).padStart(2, '0')
  })
  return hexToHsl(channels.join(''))
}

export function tokens(theme: BrowserTheme, mode: 'light' | 'dark') {
  const { background, foreground, chrome } = theme[mode]
  const dark = mode === 'dark'
  const primary = dark ? theme.darkPrimary : theme.lightPrimary
  const shade = (amount: number) => mix(background, foreground, amount)
  return {
    '--background': hexToHsl(background),
    '--foreground': hexToHsl(foreground),
    '--primary': hexToHsl(primary),
    '--primary-foreground': dark ? '0 0% 5%' : '0 0% 100%',
    '--chrome-bg': hexToHsl(chrome),
    '--sidebar-background': mix(chrome, background, dark ? 0.35 : 0.22),
    '--card': dark ? shade(0.05) : mix(background, '#ffffff', 0.65),
    '--popover': dark ? shade(0.08) : mix(background, '#ffffff', 0.8),
    '--secondary': shade(dark ? 0.14 : 0.09),
    '--muted': shade(dark ? 0.1 : 0.06),
    '--muted-foreground': shade(dark ? 0.8 : 0.87),
    '--accent': mix(background, primary, dark ? 0.21 : 0.12),
    '--border': shade(dark ? 0.19 : 0.24),
    '--tab-active': dark ? mix(background, primary, 0.18) : '0 0% 100%',
    '--tab-hover': mix(chrome, primary, 0.1),
    '--omnibox-bg': dark ? shade(0.06) : '0 0% 100%',
    '--omnibox-border': shade(dark ? 0.24 : 0.34)
  }
}
