/** Query parameter (?window=settings) used to identify the standalone Settings window */
export const SETTINGS_WINDOW_QUERY = 'settings'

/** Valid top-level section IDs in Settings */
export const SETTINGS_TABS = [
  'appearance',
  'languages',
  'startup',
  'search',
  'tabs',
  'downloads',
  'privacy',
  'sites',
  'cookies',
  'performance',
  'shortcuts',
  'backup',
  'about'
] as const

export type SettingsTabId = (typeof SETTINGS_TABS)[number]

export function isSettingsTabId(value: unknown): value is SettingsTabId {
  return typeof value === 'string' && (SETTINGS_TABS as readonly string[]).includes(value)
}
