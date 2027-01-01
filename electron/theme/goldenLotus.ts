import { rewardLabel } from '../../shared/startPageRewards'
import { createHash } from 'node:crypto'
import type { BrowserTheme } from '../../shared/browserThemes'

export const goldenLotus: BrowserTheme = {
  id: 'ide-golden-lotus',
  name: 'Golden Khmer',
  hex: '#f5cb6e',
  lightPrimary: '#845506',
  darkPrimary: '#f5cb6e',
  light: { background: '#f7fbf8', chrome: '#dfeee5', foreground: '#0f332c' },
  dark: { background: '#081f1c', chrome: '#041412', foreground: '#fff4dc' }
}


const themes: BrowserTheme[] = [
  {
    id: 'ide-founder', name: "Founder's Edition", hex: '#e8b86d',
    lightPrimary: '#7d4f16', darkPrimary: '#e8b86d',
    light: { background: '#faf6f0', chrome: '#ede4d6', foreground: '#201812' },
    dark: { background: '#0d0c0b', chrome: '#070606', foreground: '#f7efe2' }
  },
  goldenLotus,
  {
    id: 'ide-midnight-galaxy', name: 'Midnight Galaxy', hex: '#c4b5ff',
    lightPrimary: '#5842b8', darkPrimary: '#c4b5ff',
    light: { background: '#f7f6ff', chrome: '#e7e5fb', foreground: '#1d1942' },
    dark: { background: '#0a0c1e', chrome: '#050612', foreground: '#f1eeff' }
  },
  {
    id: 'ide-krongdev', name: 'KrongDevs Team', hex: '#fbbf24',
    lightPrimary: '#a35200', darkPrimary: '#fbbf24',
    light: { background: '#f8fafc', chrome: '#e2e8f0', foreground: '#0f172a' },
    dark: { background: '#0b111e', chrome: '#050912', foreground: '#f8fafc' }
  }
]

const codes = new Map([
  ['cf9da59885848f8d391f109b10fe90385f93305f278af74725732369576742c6', 'pioneer'],
  ['2244aea84ecd226cf82273808ed83a6e9c5c21c63bd7b144281bf5f37b766a47', 'stargazer'],
  ['38eddf672f630e5d55e9e6f3044ce4c2b34f748de0bf002c05a09945b1293b8f', 'jade'],
  ['517a877c6718e65c6b43bb591fe497767f9d38449a47b68269a9917ecb2ea268', 'phoenix'],
  ['dcc7ca2352e891f37bd08855a918096171d474483b11c03ba01833738a80dca0', 'frost'],
  ['c00a7b1e7a8da96fb9b21ab59bbb7da99412ff2f538e344cc4ee7adf840b8532', 'lotus'],
  ['6a0214473ea95fc4e02fe7079c3e34eed01836faa2cc729394f8b1a5b6e65dc3', 'sentinel'],
  ['4a0260ac68f5f966f8a3a9c5207e6e7b3cdd025bcc6d4d18d565b3ac338ed6fb', 'og'],
  ['fcc299b988611901a71294615723cc46ed8f1530c77f86e9b7405dc83481fad5', 'founder'],
  ['931798d39a75464756483d40b0b531111262985937692273c368ffae07bfb0c0', 'polar'],
  ['8b20a604ef25562b013b3a847b0cd43671686731994e591282f6e5dc6e755517', 'mekong'],
  ['8b3229c4094e1fe1e31b4f23d717984312ac4746b0b787c689a08f09f835addf', 'sakura'],
  ['480ce51191a368a85f6b11206d5b4c86d3db78e17036633ae987bcdddee3aa4c', 'ide-founder'],
  ['4cd12d842cf68c78b162ec764577af90035877ea590b5ec192fffdf7da49ff14', goldenLotus.id],
  ['86ddebd5d4146903289e6fcf169d721cda3a0ee0de7192280c11bbc2b6a6b565', 'ide-midnight-galaxy'],
  ['965aad7888c2e6b1bb33517d8a749e7dab14701b42b2eb332097f03a4ddd42a3', 'ide-krongdev'],
  ['29d1ac55e3d78ef6a3062ad956a05aee68e7167c12d0cc5b216c795167ed91e4', 'angkor'],
  ['8986346d29e28b9844bffce740e58b9ee826ed55f02a8d0baa6de96f5ec3ff05', 'vip']
])

export function rewardForCode(code: string) {
  const id = codes.get(createHash('sha256').update(code.trim().toUpperCase()).digest('hex'))
  if (!id) return
  const name = rewardLabel(id)
  if (name) return { id, name }
  return themes.find(theme => theme.id === id)
}

export function profileThemes(catalog: BrowserTheme[], rewards: string[]): BrowserTheme[] {
  return [
    ...themes.filter(theme => rewards.includes(theme.id)),
    ...catalog.filter(item => !themes.some(theme => theme.id === item.id))
  ]
}
