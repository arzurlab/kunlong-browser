import { expect, it } from 'vitest'
import { goldenLotus, matchesLotusCode, profileThemes } from '../electron/theme/goldenLotus'
import { BROWSER_THEMES } from '../shared/browserThemes'

it('rejects invalid codes and keeps Golden Lotus out of the public picker', () => {
  expect(matchesLotusCode('invalid')).toBe(false)
  expect(profileThemes([goldenLotus, ...BROWSER_THEMES], false)).toEqual(BROWSER_THEMES)
})

it('keeps one unlocked theme across catalog changes without modifying the public list', () => {
  const updated = BROWSER_THEMES.slice(1)
  const unlocked = profileThemes(updated, true)
  expect(unlocked).toEqual([goldenLotus, ...updated])
  expect(profileThemes(unlocked, true)).toEqual(unlocked)
  expect(updated).not.toContain(goldenLotus)
})
