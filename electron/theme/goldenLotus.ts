import { rewardLabel } from '../../shared/startPageRewards'
import { createHash } from 'node:crypto'
import type { BrowserTheme } from '../../shared/browserThemes'

export const goldenLotus: BrowserTheme = {
  id: 'ide-golden-lotus',
  name: 'Jade Lotus',
  hex: '#f5cb6e',
  lightPrimary: '#845506',
  darkPrimary: '#f5cb6e',
  light: { background: '#f7fbf8', chrome: '#dfeee5', foreground: '#0f332c' },
  dark: { background: '#081f1c', chrome: '#041412', foreground: '#fff4dc' }
}


const themes: BrowserTheme[] = [
  {
    id: 'ide-founder', name: 'OG Edition', hex: '#e8b86d',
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
  ['c82fd97857823bf315b2da677653d480a8b19072b09d74267d56d4a85157f2c1', 'pioneer'],
  ['6478ea68997f59bb0a471514d9f7a1c2983621fc46fee90e725196bf5934a03c', 'stargazer'],
  ['7e8481a1a0b83cf1a3fba3c186a7afa513a8df5fcdd6189da22bde5c622381f8', 'jade'],
  ['7e1f7a1f4a33509dc38300176409d2a6ff03442681a020df83124a4389836ffc', 'phoenix'],
  ['09fe6eaba33acdb519cf265a7d5dad5ef1a2426b1985fbd4df8f0a840765dc74', 'frost'],
  ['be3abf76fb52915eb06b35119d3a2c307521846ebaff4e12ead4b301657666b6', 'lotus'],
  ['9e50e3beb2955b2bee643a143d1e307a1a65dbe7c5aa1cc71dc2ffade2856267', 'sentinel'],
  ['4a0260ac68f5f966f8a3a9c5207e6e7b3cdd025bcc6d4d18d565b3ac338ed6fb', 'og'],
  ['fcc299b988611901a71294615723cc46ed8f1530c77f86e9b7405dc83481fad5', 'founder'],
  ['931798d39a75464756483d40b0b531111262985937692273c368ffae07bfb0c0', 'polar'],
  ['8b20a604ef25562b013b3a847b0cd43671686731994e591282f6e5dc6e755517', 'mekong'],
  ['8b3229c4094e1fe1e31b4f23d717984312ac4746b0b787c689a08f09f835addf', 'sakura'],
  ['535c82dc9a033f468a79fe9e97e098b3358a92439ff5e6ef5bff71b77b8388f8', 'cardamom'],
  ['7fa54433a77361c43e879545d4e41ed4e4cc3fb763a80bbb778d5fde2212114c', 'kohrong'],
  ['5acb25749316c4620f1d46590f6ebf531544999cc7316eeda9c1fb8f896557dc', 'tonlesap'],
  ['45ca4b7e26064cf4ab4638819a12dd637726d500dd1dda02f6daf2c0d22710ee', 'fuji'],
  ['480ce51191a368a85f6b11206d5b4c86d3db78e17036633ae987bcdddee3aa4c', 'ide-founder'],
  ['0c1d1e7bc66d2ce940c61d412322ac0c6e19d2be1eb0dd0382c3d65e40354200', goldenLotus.id],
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
