import { describe, expect, it } from 'vitest'
import {
  formatUpdateVersion,
  getReleaseNotesUrl,
  getUpdateButtonMeta,
  isUpdateVisiblePhase,
  updateStatusDescription
} from '@/lib/updateStatus'

describe('updateStatus helpers', () => {
  it('shows the top-bar update button only for available, downloading, and ready phases', () => {
    expect(isUpdateVisiblePhase('available')).toBe(true)
    expect(isUpdateVisiblePhase('downloading')).toBe(true)
    expect(isUpdateVisiblePhase('ready')).toBe(true)

    expect(isUpdateVisiblePhase('idle')).toBe(false)
    expect(isUpdateVisiblePhase('checking')).toBe(false)
    expect(isUpdateVisiblePhase('none')).toBe(false)
    expect(isUpdateVisiblePhase('error')).toBe(false)
    expect(isUpdateVisiblePhase('unsupported')).toBe(false)
    expect(isUpdateVisiblePhase(null)).toBe(false)
    expect(isUpdateVisiblePhase(undefined)).toBe(false)
  })

  it('normalizes version tags and builds release notes URLs', () => {
    expect(formatUpdateVersion('0.1.28')).toBe('v0.1.28')
    expect(formatUpdateVersion('v0.1.28')).toBe('v0.1.28')
    expect(formatUpdateVersion('  ')).toBeNull()
    expect(formatUpdateVersion(undefined)).toBeNull()

    expect(getReleaseNotesUrl('0.1.28')).toBe('https://github.com/arzurlab/kunlong-browser/releases/tag/v0.1.28')
    expect(getReleaseNotesUrl('v0.1.28')).toBe('https://github.com/arzurlab/kunlong-browser/releases/tag/v0.1.28')
    expect(getReleaseNotesUrl()).toBe('https://github.com/arzurlab/kunlong-browser/releases/latest')
  })

  it('derives accurate button metadata across phases', () => {
    expect(getUpdateButtonMeta(null).visible).toBe(false)
    expect(getUpdateButtonMeta({ phase: 'none', checkedAt: 1 }).visible).toBe(false)

    const available = getUpdateButtonMeta({ phase: 'available', version: '0.1.28' })
    expect(available).toMatchObject({
      visible: true,
      phase: 'available',
      label: 'Update',
      versionLabel: 'v0.1.28',
      percent: null,
      canInstall: false
    })

    const downloading = getUpdateButtonMeta({ phase: 'downloading', version: '0.1.28', percent: 142.4 })
    expect(downloading).toMatchObject({
      visible: true,
      phase: 'downloading',
      label: 'Updating 100%',
      versionLabel: 'v0.1.28',
      percent: 100,
      canInstall: false
    })

    const downloadingUnknown = getUpdateButtonMeta({ phase: 'downloading', version: '0.1.28' })
    expect(downloadingUnknown.label).toBe('Updating…')
    expect(downloadingUnknown.percent).toBeNull()

    const ready = getUpdateButtonMeta({ phase: 'ready', version: '0.1.28' })
    expect(ready).toMatchObject({
      visible: true,
      phase: 'ready',
      label: 'Update',
      versionLabel: 'v0.1.28',
      percent: 100,
      canInstall: true
    })
  })

  it('formats status descriptions cleanly', () => {
    expect(updateStatusDescription(null)).toBe('Not checked yet')
    expect(updateStatusDescription({ phase: 'none' })).toBe('You have the latest version')
    expect(updateStatusDescription({ phase: 'checking' })).toBe('Checking for updates…')
    expect(updateStatusDescription({ phase: 'available', version: '0.1.28' })).toBe('Version 0.1.28 found')
    expect(updateStatusDescription({ phase: 'downloading', version: '0.1.28', percent: 42 })).toBe('Downloading 0.1.28… 42%')
    expect(updateStatusDescription({ phase: 'ready', version: '0.1.28' })).toBe('Version 0.1.28 is ready to install')
    expect(updateStatusDescription({ phase: 'unsupported', reason: 'Development build' })).toBe('Development build')
    expect(updateStatusDescription({ phase: 'error', error: 'Offline' })).toBe('Offline')
  })
})
