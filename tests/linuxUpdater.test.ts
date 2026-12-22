import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  app: {
    getPath: () => '/tmp',
    getVersion: () => '0.1.21',
    relaunch: vi.fn()
  },
  session: {
    fromPartition: () => ({})
  }
}))

import { parseReleaseManifest } from '../electron/essentials/updateFeed'
import {
  buildLinuxInstallCommand,
  linuxUpdateUnsupportedReason,
  selectLinuxUpdateAsset
} from '../electron/essentials/linuxUpdater'

const SAMPLE_LATEST_LINUX_YML = `version: 0.1.21
files:
  - url: kunlong-0.1.21-x86_64.AppImage
    sha512: pNW2ISSNFwPBt1lkPMA82q8YFeehrmn/4IJk9AA7YfAnmG1P1xXkANwFklFaRgX2x18sFK8xVbz0imSIqr5jRQ==
    size: 120376279
    blockMapSize: 127451
  - url: kunlong-0.1.21-amd64.deb
    sha512: buaWq7e0i5Dav8fgbOs4Xy3+LWrsMSGWQzVbnSDV8N8+rM0v782r3p4z/BVkxMz7vB8iP7zZtfg6u50gAZoCRA==
    size: 103608472
path: kunlong-0.1.21-x86_64.AppImage
sha512: pNW2ISSNFwPBt1lkPMA82q8YFeehrmn/4IJk9AA7YfAnmG1P1xXkANwFklFaRgX2x18sFK8xVbz0imSIqr5jRQ==
releaseDate: '2026-12-22T06:30:16.707Z'
`

describe('Linux package auto-updater helpers', () => {
  it('checks Snap/Flatpak sandbox environments cleanly', () => {
    expect(linuxUpdateUnsupportedReason({})).toBeNull()
    expect(linuxUpdateUnsupportedReason({ SNAP: 'kunlong' })).toContain('Snap')
    expect(linuxUpdateUnsupportedReason({ FLATPAK_ID: 'com.kunlong.browser' })).toContain('Flatpak')
  })

  it('parses latest-linux.yml and picks matching package format and architecture', () => {
    const manifest = parseReleaseManifest(SAMPLE_LATEST_LINUX_YML)
    expect(manifest).not.toBeNull()
    expect(manifest?.version).toBe('0.1.21')
    expect(selectLinuxUpdateAsset(manifest!.files, 'deb', 'x64')?.url).toBe('kunlong-0.1.21-amd64.deb')
    expect(selectLinuxUpdateAsset(manifest!.files, 'deb', 'arm64')).toBeNull()
    expect(selectLinuxUpdateAsset(manifest!.files, 'rpm', 'x64')).toBeNull()

    const multiFiles = [
      { url: 'kunlong-0.1.21-amd64.deb', sha512: 'a' },
      { url: 'kunlong-0.1.21-arm64.deb', sha512: 'b' },
      { url: 'kunlong-0.1.21-x86_64.rpm', sha512: 'c' },
      { url: 'kunlong-0.1.21-aarch64.rpm', sha512: 'd' },
      { url: '../evil-amd64.deb', sha512: 'e' }
    ]
    expect(selectLinuxUpdateAsset(multiFiles, 'deb', 'arm64')?.url).toBe('kunlong-0.1.21-arm64.deb')
    expect(selectLinuxUpdateAsset(multiFiles, 'rpm', 'x64')?.url).toBe('kunlong-0.1.21-x86_64.rpm')
    expect(selectLinuxUpdateAsset(multiFiles, 'rpm', 'arm64')?.url).toBe('kunlong-0.1.21-aarch64.rpm')
  })

  it('builds safe positional install commands per package format', () => {
    const debCmd = buildLinuxInstallCommand('/tmp/kunlong-0.1.22-amd64.deb', 'deb')
    expect(debCmd.cmd).toBe('/bin/sh')
    expect(debCmd.args[debCmd.args.length - 1]).toBe('/tmp/kunlong-0.1.22-amd64.deb')

    const rpmCmd = buildLinuxInstallCommand('/tmp/kunlong-0.1.22-x86_64.rpm', 'rpm')
    expect(rpmCmd.cmd).toBe('/bin/sh')
    expect(rpmCmd.args[rpmCmd.args.length - 1]).toBe('/tmp/kunlong-0.1.22-x86_64.rpm')

    const pacCmd = buildLinuxInstallCommand('/tmp/kunlong.pkg.tar.zst', 'pacman')
    expect(pacCmd.cmd).toBe('pacman')
    expect(pacCmd.args).toEqual(['-U', '--noconfirm', '/tmp/kunlong.pkg.tar.zst'])
  })
})
