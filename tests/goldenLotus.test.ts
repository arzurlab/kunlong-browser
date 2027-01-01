import { expect, it } from 'vitest'
import { goldenLotus, rewardForCode, profileThemes } from '../electron/theme/goldenLotus'
import { BROWSER_THEMES } from '../shared/browserThemes'

it('rejects invalid codes and keeps Golden Lotus out of the public picker', () => {
  expect(rewardForCode('invalid')).toBeUndefined()
  expect(profileThemes([goldenLotus, ...BROWSER_THEMES], [])).toEqual(BROWSER_THEMES)
})

it('keeps one unlocked theme across catalog changes without modifying the public list', () => {
  const updated = BROWSER_THEMES.slice(1)
  const unlocked = profileThemes(updated, [goldenLotus.id])
  expect(unlocked).toEqual([goldenLotus, ...updated])
  expect(profileThemes(unlocked, [goldenLotus.id])).toEqual(unlocked)
  expect(updated).not.toContain(goldenLotus)
})

it.each([
  ['KUNLONG-OG', 'ide-founder'],
  [' jade-lotus ', 'ide-golden-lotus'],
  ['MIDNIGHT', 'ide-midnight-galaxy'],
  ['ANGKOR-2027', 'angkor'],
  ['KRONGDEV', 'ide-krongdev'],
  ['EXPLORER', 'pioneer'],
  ['APSARA', 'stargazer'],
  ['TONLE-SAP', 'jade'],
  ['KOUPREY', 'phoenix'],
  ['MEKONG-RIVER', 'frost'],
  ['RUMDUOL', 'lotus'],
  ['NAGA', 'sentinel'],
  ['OG', 'og'],
  ['FOUNDER', 'founder'],
  ['POLAR-LIGHTS', 'polar'],
  ['MEKONG', 'mekong'],
  ['SAKURA', 'sakura'],
  ['CARDAMOM', 'cardamom'],
  ['KOH-RONG', 'kohrong'],
  ['TONLE-LAKE', 'tonlesap'],
  ['FUJI-DAWN', 'fuji'],
  ['VIP-2027', 'vip']
])('unlocks the correct reward for %s', (code, id) => {
  expect(rewardForCode(code)?.id).toBe(id)
  const unlocked = profileThemes([], [id, id])
  expect(unlocked.map(t => t.id)).toEqual(id.startsWith('ide-') ? [id] : [])
  expect(profileThemes(unlocked, [])).toEqual([])
})

it('retires Dragon without granting the team theme to former Dragon users', () => {
  expect(rewardForCode('DRAGON')).toBeUndefined()
  expect(profileThemes([], ['ide-dragon'])).toEqual([])
})
