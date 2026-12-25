// Chromium does not ship types for its bundled DevTools frontend.
interface TargetInfo {
  targetId?: string
  type?: string
  [key: string]: unknown
}

interface ProtocolMessage {
  params?: {
    targetInfo?: TargetInfo
    [key: string]: unknown
  }
  result?: {
    targetInfo?: TargetInfo
    targetInfos?: TargetInfo[]
    [key: string]: unknown
  }
  [key: string]: unknown
}

interface LighthouseProtocolService {
  rootTargetId?: string
  dispatchProtocolMessage?: (message: ProtocolMessage) => unknown
}

interface LighthousePanel {
  controller?: {
    protocolService?: LighthouseProtocolService
  }
}

interface LighthouseViews {
  isViewVisible(id: string): boolean
  view(id: 'lighthouse'): { widget(): Promise<LighthousePanel> }
  addEventListener(event: string, listener: () => void): void
  removeEventListener(event: string, listener: () => void): void
}

interface DevToolsUI {
  ViewManager: {
    Events: { VIEW_VISIBILITY_CHANGED: string }
    ViewManager: { instance(): LighthouseViews }
  }
}

/**
 * Runs inside the bundled Chromium DevTools frontend, never in the inspected page.
 *
 * Electron exposes `<webview>` tabs to CDP with `targetInfo.type === "webview"`.
 * Lighthouse's bundled Puppeteer driver only treats `"page"` targets as pages, so
 * audits stall on "Lighthouse is warming up..." and time out after 30s. Rewriting
 * the type to `"page"` strictly for the inspected `rootTargetId` on the copy
 * forwarded through Lighthouse's `ProtocolService` lets audits run normally.
 */
export function installLighthouseFix(ui: DevToolsUI): void {
  const views = ui.ViewManager.ViewManager.instance()
  const event = ui.ViewManager.Events.VIEW_VISIBILITY_CHANGED
  let installed = false

  const remap = (info: TargetInfo, rootTargetId: string | undefined): TargetInfo =>
    rootTargetId && info.type === 'webview' && info.targetId === rootTargetId
      ? { ...info, type: 'page' }
      : info

  // Only load the Lighthouse widget after the user opens it.
  const attach = async (): Promise<void> => {
    if (installed || !views.isViewVisible('lighthouse')) return
    views.removeEventListener(event, attach)
    const panel = await views.view('lighthouse').widget()
    const service = panel?.controller?.protocolService
    if (!service || typeof service.dispatchProtocolMessage !== 'function') return
    installed = true

    const original = service.dispatchProtocolMessage.bind(service)
    service.dispatchProtocolMessage = (raw: ProtocolMessage): unknown => {
      const rootTargetId = service.rootTargetId
      let message = raw
      if (rootTargetId && message && typeof message === 'object') {
        const paramTarget = message.params?.targetInfo
        if (paramTarget && paramTarget.type === 'webview' && paramTarget.targetId === rootTargetId) {
          message = { ...message, params: { ...message.params, targetInfo: remap(paramTarget, rootTargetId) } }
        }
        const resultTarget = message.result?.targetInfo
        if (resultTarget && resultTarget.type === 'webview' && resultTarget.targetId === rootTargetId) {
          message = { ...message, result: { ...message.result, targetInfo: remap(resultTarget, rootTargetId) } }
        }
        const targetInfos = message.result?.targetInfos
        if (Array.isArray(targetInfos) && targetInfos.some((t) => t?.type === 'webview' && t.targetId === rootTargetId)) {
          message = {
            ...message,
            result: {
              ...message.result,
              targetInfos: targetInfos.map((t) => (t ? remap(t, rootTargetId) : t))
            }
          }
        }
      }
      return original(message)
    }
  }

  views.addEventListener(event, attach)
  void attach()
}
