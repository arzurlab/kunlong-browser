import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  app: {
    getPath: () => '/tmp',
    getVersion: () => '0.1.21',
    runningUnderARM64Translation: false
  },
  session: {
    fromPartition: () => ({})
  }
}))

import {
  compareSemver,
  isTrustedGitHubDownloadUrl,
  macUpdateUnsupportedReason,
  parseAppUpdateConfig,
  parseLatestMacYml,
  resolveMacAppBundlePath,
  selectMacUpdateAsset
} from '../electron/essentials/macUpdater'

const SAMPLE_LATEST_MAC_YML = `version: 0.1.21
files:
  - url: kunlong-0.1.21-x64.dmg
    sha512: Xp9f2v8tapkE2MCdZhvVrQ0cgWe05nal9xQ3ddJvHjgdjJECp7Rzz2gdDz3GAmi5w+X6gCVx9tzzbP5nkPVWvw==
    size: 128450687
  - url: kunlong-0.1.21-arm64.dmg
    sha512: Sqhtn8DWyx4eoWO9KEkgDLE08Tp7V6Iqx+/ebkbHENxII4QFxyaq0M2L0WRRGj3wzeS5DIf4NMDcV6lnSnlG6g==
    size: 121510192
path: kunlong-0.1.21-x64.dmg
sha512: Xp9f2v8tapkE2MCdZhvVrQ0cgWe05nal9xQ3ddJvHjgdjJECp7Rzz2gdDz3GAmi5w+X6gCVx9tzzbP5nkPVWvw==
releaseDate: '2026-12-22T07:38:37.261Z'
`

describe('macOS auto-updater helpers', () => {
  it('resolves the .app bundle path and checks install location', () => {
    expect(resolveMacAppBundlePath('/Applications/Kunlong.app/Contents/MacOS/Kunlong')).toBe('/Applications/Kunlong.app')
    expect(resolveMacAppBundlePath('/Users/piko/Applications/Kunlong.app/Contents/MacOS/Kunlong')).toBe(
      '/Users/piko/Applications/Kunlong.app'
    )
    expect(resolveMacAppBundlePath('/usr/local/bin/kunlong')).toBeNull()

    expect(macUpdateUnsupportedReason('/Applications/Kunlong.app')).toBeNull()
    expect(macUpdateUnsupportedReason('/Users/piko/Applications/Kunlong.app')).toBeNull()
    expect(macUpdateUnsupportedReason('/Volumes/Kunlong 0.1.21/Kunlong.app')).toContain('Applications')
    expect(
      macUpdateUnsupportedReason('/private/var/folders/xx/AppTranslocation/abc/d/Kunlong.app')
    ).toContain('Applications')
    expect(macUpdateUnsupportedReason(null)).toBeTruthy()
  })

  it('parses latest-mac.yml and app-update.yml cleanly', () => {
    const manifest = parseLatestMacYml(SAMPLE_LATEST_MAC_YML)
    expect(manifest).not.toBeNull()
    expect(manifest?.version).toBe('0.1.21')
    expect(manifest?.releaseDate).toBe('2026-12-22T07:38:37.261Z')
    expect(manifest?.files).toHaveLength(2)
    expect(manifest?.files[1]).toEqual({
      url: 'kunlong-0.1.21-arm64.dmg',
      sha512: 'Sqhtn8DWyx4eoWO9KEkgDLE08Tp7V6Iqx+/ebkbHENxII4QFxyaq0M2L0WRRGj3wzeS5DIf4NMDcV6lnSnlG6g==',
      size: 121510192
    })
    expect(parseLatestMacYml('')).toBeNull()

    expect(parseAppUpdateConfig('owner: arzurlab\nrepo: kunlong-browser\n')).toEqual({
      owner: 'arzurlab',
      repo: 'kunlong-browser'
    })
    expect(parseAppUpdateConfig('')).toEqual({
      owner: 'arzurlab',
      repo: 'kunlong-browser'
    })
  })

  it('compares semver versions including prereleases', () => {
    expect(compareSemver('0.1.22', '0.1.21')).toBeGreaterThan(0)
    expect(compareSemver('0.2.0', '0.1.99')).toBeGreaterThan(0)
    expect(compareSemver('0.1.21', '0.1.21')).toBe(0)
    expect(compareSemver('0.1.20', '0.1.21')).toBeLessThan(0)
    expect(compareSemver('0.1.22', '0.1.22-beta.1')).toBeGreaterThan(0)
    expect(compareSemver('0.1.22-beta.2', '0.1.22-beta.1')).toBeGreaterThan(0)
  })

  it('selects matching Mac DMG architecture and validates download URLs', () => {
    const manifest = parseLatestMacYml(SAMPLE_LATEST_MAC_YML)!
    expect(selectMacUpdateAsset(manifest.files, 'arm64')?.url).toBe('kunlong-0.1.21-arm64.dmg')
    expect(selectMacUpdateAsset(manifest.files, 'x64')?.url).toBe('kunlong-0.1.21-x64.dmg')

    const universalOnly = [{ url: 'kunlong-0.1.21-universal.dmg', sha512: 'abc' }]
    expect(selectMacUpdateAsset(universalOnly, 'arm64')?.url).toBe('kunlong-0.1.21-universal.dmg')
    expect(selectMacUpdateAsset(universalOnly, 'x64')?.url).toBe('kunlong-0.1.21-universal.dmg')

    expect(selectMacUpdateAsset([{ url: '../evil-arm64.dmg', sha512: 'x' }], 'arm64')).toBeNull()

    expect(
      isTrustedGitHubDownloadUrl('https://github.com/arzurlab/kunlong-browser/releases/download/v0.1.22/kunlong-0.1.22-arm64.dmg')
    ).toBe(true)
    expect(isTrustedGitHubDownloadUrl('https://objects.githubusercontent.com/github-production-release-asset/123')).toBe(
      true
    )
    expect(isTrustedGitHubDownloadUrl('http://github.com/foo')).toBe(false)
    expect(isTrustedGitHubDownloadUrl('https://evil.example.com/kunlong.dmg')).toBe(false)
  })
})
