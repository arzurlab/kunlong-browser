import { createHash } from 'node:crypto'
import type { BrowserTheme } from '../../shared/browserThemes'

export const goldenLotus: BrowserTheme = {
  id: 'ide-golden-lotus',
  name: 'Golden Lotus',
  hex: '#ffcf67',
  lightPrimary: '#885500',
  darkPrimary: '#ffcf67',
  light: { background: '#fdfbf5', chrome: '#dfede5', foreground: '#143831' },
  dark: { background: '#0c2926', chrome: '#061b1a', foreground: '#fff3d6' }
}

export function matchesLotusCode(code: string): boolean {
  const digest = createHash('sha256').update(code.trim().toUpperCase()).digest('hex')
  return digest === '4cd12d842cf68c78b162ec764577af90035877ea590b5ec192fffdf7da49ff14'
}

export function profileThemes(catalog: BrowserTheme[], unlocked: boolean): BrowserTheme[] {
  const themes = catalog.filter(theme => theme.id !== goldenLotus.id)
  return unlocked ? [goldenLotus, ...themes] : themes
}
