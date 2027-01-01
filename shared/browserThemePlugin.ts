import plugin from 'tailwindcss/plugin'
import { BROWSER_THEMES } from './browserThemes'
import { tokens } from './themeTokens'

export const browserThemePlugin = plugin(({ addBase }) => {
  for (const theme of BROWSER_THEMES) {
    const selector = `[data-accent="${theme.id}"]`
    addBase({
      [`:root${selector}, span${selector}`]: tokens(theme, 'light'),
      [`:root.dark${selector}, .dark span${selector}`]: tokens(theme, 'dark')
    })
  }
})
