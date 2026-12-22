import { useEffect } from 'react'
import { create } from 'zustand'
import { api } from '@/lib/ipc'
import type { PrivacyPinActionResult, PrivacyPinStatus } from '@/types/api'

const DEFAULT_PIN_STATUS: PrivacyPinStatus = {
  hasPin: false,
  enabled: false,
  lockedUntil: 0,
  remainingAttempts: 5
}

interface PrivacyPinStore {
  status: PrivacyPinStatus
  loaded: boolean
  setStatus: (status: PrivacyPinStatus) => void
  refresh: () => Promise<PrivacyPinStatus>
}

export const usePrivacyPinStore = create<PrivacyPinStore>((set) => ({
  status: DEFAULT_PIN_STATUS,
  loaded: false,
  setStatus: (status) => set({ status, loaded: true }),
  refresh: async () => {
    try {
      const next = await api.privacy?.getPinStatus?.()
      if (next) {
        set({ status: next, loaded: true })
        return next
      }
    } catch {
      /* privacy API unavailable outside Electron */
    }
    return DEFAULT_PIN_STATUS
  }
}))

let subscribed = false

export interface UsePrivacyPinResult {
  pinStatus: PrivacyPinStatus
  isPinActive: boolean
  refreshPinStatus: () => Promise<PrivacyPinStatus>
  setInitialPin: (pin: string) => Promise<PrivacyPinActionResult>
  verifyPin: (pin: string) => Promise<PrivacyPinActionResult>
  setPinEnabled: (enabled: boolean, pin?: string) => Promise<PrivacyPinActionResult>
  changePin: (oldPin: string, newPin: string) => Promise<PrivacyPinActionResult>
  removePin: (pin: string) => Promise<PrivacyPinActionResult>
}

export function usePrivacyPin(): UsePrivacyPinResult {
  const status = usePrivacyPinStore((s) => s.status)
  const loaded = usePrivacyPinStore((s) => s.loaded)
  const setStatus = usePrivacyPinStore((s) => s.setStatus)
  const refresh = usePrivacyPinStore((s) => s.refresh)

  useEffect(() => {
    if (!loaded) {
      void refresh()
    }
    if (subscribed) return
    subscribed = true
    api.privacy?.onPinChanged?.((next) => {
      usePrivacyPinStore.getState().setStatus(next)
    })
  }, [loaded, refresh])

  const applyResult = (res: PrivacyPinActionResult): PrivacyPinActionResult => {
    if (res?.status) setStatus(res.status)
    return res
  }

  return {
    pinStatus: status,
    isPinActive: status.hasPin && status.enabled,
    refreshPinStatus: refresh,
    setInitialPin: async (pin: string) => applyResult(await api.privacy.setPin(pin)),
    verifyPin: async (pin: string) => applyResult(await api.privacy.verifyPin(pin)),
    setPinEnabled: async (enabled: boolean, pin?: string) => applyResult(await api.privacy.setPinEnabled(enabled, pin)),
    changePin: async (oldPin: string, newPin: string) => applyResult(await api.privacy.changePin(oldPin, newPin)),
    removePin: async (pin: string) => applyResult(await api.privacy.removePin(pin))
  }
}
