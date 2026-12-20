import { api } from '@/lib/ipc'
import { useMiniPlayerStore } from '@/store/useMiniPlayerStore'
import { useBrowserStore } from '@/store/useBrowserStore'
import { webviewRegistry } from '@/lib/webviewRegistry'
import { ENTER_NATIVE_PIP_SCRIPT } from '@/lib/miniPlayerScripts'

/**
 * Minimize the browser window. If a video is currently playing (either in the floating
 * mini-player or on the active tab), hand it off to Chromium's always-on-top OS
 * Picture-in-Picture window BEFORE minimizing so it stays visible over other apps.
 */
export async function minimizeWithPip(): Promise<void> {
  if (!useBrowserStore.getState().settings?.autoMiniPlayer) {
    await api.window.minimize()
    return
  }
  const miniTabId = useMiniPlayerStore.getState().tabId
  const targetTabId = miniTabId ?? useBrowserStore.getState().activeTabId
  const el = targetTabId ? webviewRegistry.get(targetTabId) : null

  if (el && typeof el.executeJavaScript === 'function') {
    try {
      const pipPromise = el.executeJavaScript(ENTER_NATIVE_PIP_SCRIPT, true)
      const timeoutPromise = new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 250))
      const res = (await Promise.race([pipPromise, timeoutPromise])) as { active?: boolean } | null
      if (res?.active) {
        // Give the OS compositor a brief moment to display the floating PiP window
        await new Promise<void>((resolve) => window.setTimeout(resolve, 60))
      }
    } catch {}
  }

  await api.window.minimize()
}
