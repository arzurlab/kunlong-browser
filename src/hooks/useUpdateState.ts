import { useEffect, useState } from 'react'
import { api } from '@/lib/ipc'
import type { UpdateState } from '@/types/essentials'

/** Subscribes to the main-process auto-updater state. */
export function useUpdateState(): UpdateState | null {
  const [state, setState] = useState<UpdateState | null>(null)

  useEffect(() => {
    let active = true
    api.essentials?.updates
      ?.state()
      .then((next) => {
        if (active) setState(next)
      })
      .catch(() => {})
    const off = api.essentials?.updates?.onState((next) => {
      if (active) setState(next)
    })
    return () => {
      active = false
      off?.()
    }
  }, [])

  return state
}
