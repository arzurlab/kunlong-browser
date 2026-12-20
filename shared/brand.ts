export type ReleaseChannel = 'stable' | 'nova' | 'deep' | 'canary'

export interface ChannelMeta {
  channel: ReleaseChannel
  name: string
  displayName: string
  appId: string
  /** Legacy folder name / URL scheme (kunlong, kunlong-nova, …). Also the Linux data folder. */
  userDataDirName: string
  /** Data folder name on Windows + macOS (e.g. %LOCALAPPDATA%\Kunlong\User Data) */
  dataFolder: string
  badgeLabel?: string
  badgeColor?: string
  description: string
}

export const BRAND = {
  name: 'Kunlong',
  version: '0.1.17',
  description: 'Kunlong (v0.1.17) — A fast, clean, and modern web browser built for smooth navigation and distraction-free workflows.',
  homepage: 'https://github.com/arzurlab/kunlong-browser',
  repository: 'https://github.com/arzurlab/kunlong-browser.git',
  author: 'The Capy Team - TCT <arzurlab@users.noreply.github.com>',
  defaultChannel: 'stable' as ReleaseChannel
} as const

export const CHANNELS: Record<ReleaseChannel, ChannelMeta> = {
  stable: {
    channel: 'stable',
    name: 'Kunlong',
    displayName: 'Kunlong',
    appId: 'com.kunlong.browser',
    userDataDirName: 'kunlong',
    dataFolder: 'Kunlong',
    badgeLabel: 'Stable',
    badgeColor: '#10b981',
    description: 'Official production release of Kunlong.'
  },
  nova: {
    channel: 'nova',
    name: 'Kunlong Nova',
    displayName: 'Kunlong Nova',
    appId: 'com.kunlong.browser.nova',
    userDataDirName: 'kunlong-nova',
    dataFolder: 'KunlongNova',
    badgeLabel: 'Nova (Beta)',
    badgeColor: '#8b5cf6',
    description: 'Public beta channel featuring upcoming innovations and UI enhancements.'
  },
  deep: {
    channel: 'deep',
    name: 'Kunlong Deep',
    displayName: 'Kunlong Deep',
    appId: 'com.kunlong.browser.deep',
    userDataDirName: 'kunlong-deep',
    dataFolder: 'KunlongDeep',
    badgeLabel: 'Deep (Nightly)',
    badgeColor: '#06b6d4',
    description: 'Nightly builds with bleeding-edge features and experimental performance flags.'
  },
  canary: {
    channel: 'canary',
    name: 'Kunlong Canary',
    displayName: 'Kunlong Canary',
    appId: 'com.kunlong.browser.canary',
    userDataDirName: 'kunlong-canary',
    dataFolder: 'KunlongCanary',
    badgeLabel: 'Canary',
    badgeColor: '#f59e0b',
    description: 'Developer preview channel with raw, uncurated changes.'
  }
}

export function resolveChannel(channelInput?: string | null): ChannelMeta {
  const normalized = (channelInput || '').trim().toLowerCase() as ReleaseChannel
  if (normalized in CHANNELS) {
    return CHANNELS[normalized]
  }
  return CHANNELS.stable
}

export interface AppInfo {
  name: string
  version: string
  channel: ReleaseChannel
}

/** Where users report problems (Help menu) */
export const ISSUES_URL = 'https://github.com/arzurlab/kunlong-browser/issues'
