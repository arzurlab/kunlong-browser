import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kunlong-privacy-pin-'))
const stateFilePath = path.join(dir, 'browser-state.json')

vi.mock('electron', () => ({
  app: { getPath: () => dir, getPreferredSystemLanguages: () => [] },
  safeStorage: { isEncryptionAvailable: () => false }
}))
vi.mock('../electron/storage/paths', () => ({ getAppPaths: () => ({ stateFilePath }) }))

describe('privacy blur PIN lock service', async () => {
  const { localStorageService: storage } = await import('../electron/storage/localStorage')
  const { privacyPinService } = await import('../electron/privacy/privacyPin')

  beforeEach(() => {
    privacyPinService.resetLockoutForTesting()
    storage.deleteEncryptedSecret('privacy-blur-pin')
  })

  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }))

  it('starts without a PIN configured and enforces format rules', () => {
    expect(privacyPinService.getStatus()).toMatchObject({
      hasPin: false,
      enabled: false,
      lockedUntil: 0,
      remainingAttempts: 5
    })

    expect(privacyPinService.setInitialPin('123').ok).toBe(false)
    expect(privacyPinService.setInitialPin('12 34').ok).toBe(false)
    expect(privacyPinService.setInitialPin('1'.repeat(17)).ok).toBe(false)
  })

  it('sets initial PIN hashed with salt and verifies unlock attempts', () => {
    const setup = privacyPinService.setInitialPin('2580')
    expect(setup.ok).toBe(true)
    expect(setup.status).toMatchObject({ hasPin: true, enabled: true })

    // Plaintext PIN must never be written directly to disk
    storage.flushSave()
    const rawDisk = fs.readFileSync(stateFilePath, 'utf8')
    expect(rawDisk).not.toContain('2580')

    // Re-calling setInitialPin when PIN exists must be blocked
    expect(privacyPinService.setInitialPin('9999').ok).toBe(false)

    // Wrong PIN decrements remaining attempts; correct PIN resets them
    const wrong = privacyPinService.verifyPin('0000')
    expect(wrong.ok).toBe(false)
    expect(wrong.status.remainingAttempts).toBe(4)

    const right = privacyPinService.verifyPin('2580')
    expect(right.ok).toBe(true)
    expect(right.status.remainingAttempts).toBe(5)
  })

  it('requires PIN when disabling and re-enabling lock protection', () => {
    expect(privacyPinService.setInitialPin('1357').ok).toBe(true)

    // Disabling with wrong PIN must fail and keep enabled = true
    const badDisable = privacyPinService.setEnabled(false, '9999')
    expect(badDisable.ok).toBe(false)
    expect(privacyPinService.getStatus().enabled).toBe(true)

    // Disabling with current PIN succeeds and keeps PIN stored
    const goodDisable = privacyPinService.setEnabled(false, '1357')
    expect(goodDisable.ok).toBe(true)
    expect(goodDisable.status).toMatchObject({ hasPin: true, enabled: false })

    // Re-enabling with wrong PIN must fail and keep enabled = false
    const badEnable = privacyPinService.setEnabled(true, '0000')
    expect(badEnable.ok).toBe(false)
    expect(privacyPinService.getStatus().enabled).toBe(false)

    // Re-enabling with current PIN succeeds
    const goodEnable = privacyPinService.setEnabled(true, '1357')
    expect(goodEnable.ok).toBe(true)
    expect(goodEnable.status).toMatchObject({ hasPin: true, enabled: true })
  })

  it('requires old PIN when resetting or removing PIN code', () => {
    expect(privacyPinService.setInitialPin('1122').ok).toBe(true)

    // Reset with wrong old PIN fails
    const badReset = privacyPinService.changePin('0000', '3344')
    expect(badReset.ok).toBe(false)
    expect(privacyPinService.verifyPin('1122').ok).toBe(true)

    // Reset with valid old PIN updates to new PIN
    const goodReset = privacyPinService.changePin('1122', '3344')
    expect(goodReset.ok).toBe(true)
    expect(privacyPinService.verifyPin('1122').ok).toBe(false)
    expect(privacyPinService.verifyPin('3344').ok).toBe(true)

    // Remove requires current PIN
    expect(privacyPinService.removePin('1122').ok).toBe(false)
    const removed = privacyPinService.removePin('3344')
    expect(removed.ok).toBe(true)
    expect(removed.status).toMatchObject({ hasPin: false, enabled: false })
  })

  it('locks out verification temporarily after 5 consecutive failed attempts', () => {
    expect(privacyPinService.setInitialPin('4321').ok).toBe(true)

    for (let i = 0; i < 4; i++) {
      const res = privacyPinService.verifyPin('9999')
      expect(res.ok).toBe(false)
      expect(res.status.lockedUntil).toBe(0)
    }

    const fifth = privacyPinService.verifyPin('9999')
    expect(fifth.ok).toBe(false)
    expect(fifth.status.lockedUntil).toBeGreaterThan(Date.now())
    expect(fifth.status.remainingAttempts).toBe(0)

    // Even the correct PIN is rejected while cooldown is active
    const duringLockout = privacyPinService.verifyPin('4321')
    expect(duringLockout.ok).toBe(false)
    expect(duringLockout.error).toContain('Too many incorrect attempts')
  })
})
