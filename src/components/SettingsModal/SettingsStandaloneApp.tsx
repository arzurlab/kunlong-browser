import React, { useEffect, useState } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { SettingsDialog } from './SettingsDialog'
import { useSettings } from '@/hooks/useSettings'
import { useThemeStore } from '@/store/useThemeStore'
import { useBrowserStore } from '@/store/useBrowserStore'
import { api } from '@/lib/ipc'
import { initialSettingsTab } from '@/lib/settingsWindow'
import { isSettingsTabId, type SettingsTabId } from '@shared/settingsWindow'

/**
 * Lightweight root app rendered inside the standalone Settings OS window (?window=settings).
 * Loads only settings, theme, and app info — no tabs, webviews, or heavy browser chrome.
 */
export const SettingsStandaloneApp: React.FC = () => {
  useSettings()
  const initTheme = useThemeStore((s) => s.initTheme)
  const setAppInfo = useBrowserStore((s) => s.setAppInfo)
  const [activeTab, setActiveTab] = useState<SettingsTabId>(initialSettingsTab)

  useEffect(() => {
    document.title = 'Kunlong — Settings'
    void initTheme()
    const unsubscribeSettings = api.settings.onChanged((next) => useBrowserStore.getState().setSettings(next))
    api.app?.getInfo?.().then((info) => {
      if (info) setAppInfo(info)
    }).catch(() => {})
    const unsub = api.window.onSettingsTab?.((tab) => {
      if (isSettingsTabId(tab)) setActiveTab(tab)
    })
    return () => {
      unsub?.()
      unsubscribeSettings()
    }
  }, [initTheme, setAppInfo])

  return (
    <div className="h-screen w-screen overflow-hidden bg-background text-foreground">
      <SettingsDialog
        open
        standalone
        initialTab={activeTab}
        onOpenChange={(open) => {
          if (!open) void api.window.close()
        }}
      />
      <Toaster position="bottom-right" richColors />
    </div>
  )
}
