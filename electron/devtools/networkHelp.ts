// Chromium does not ship types for its bundled DevTools frontend.
interface FilterSetting {
  get(): boolean
  set(value: boolean): void
}

interface NetworkPanel {
  toggleRecord(enabled: boolean): void
  networkLogView: {
    element: HTMLElement
    recordingHint: { element: HTMLElement } | null
    recording: boolean
    summaryToolbar(): HTMLElement
    dataGrid: { rootNode(): { children: ArrayLike<unknown> } }
    resetFilter(): Promise<void>
    resourceCategoryFilterUI: { reset(): void }
    setWindow(start: number, end: number): void
    networkInvertFilterSetting?: FilterSetting
    networkHideDataURLSetting?: FilterSetting
    networkHideChromeExtensions?: FilterSetting
    networkShowBlockedCookiesOnlySetting?: FilterSetting
    networkOnlyBlockedRequestsSetting?: FilterSetting
    networkOnlyThirdPartySetting?: FilterSetting
  }
}

interface NetworkViews {
  isViewVisible(id: string): boolean
  view(id: 'network'): { widget(): Promise<NetworkPanel> }
  addEventListener(event: string, listener: () => void): void
  removeEventListener(event: string, listener: () => void): void
}

interface DevToolsUI {
  ViewManager: {
    Events: { VIEW_VISIBILITY_CHANGED: string }
    ViewManager: { instance(): NetworkViews }
  }
  ActionRegistry: {
    ActionRegistry: { instance(): { getAction(id: string): { execute(): Promise<boolean> } } }
  }
}

/** Runs inside the bundled Chromium DevTools frontend, never in the inspected page. */
export function installNetworkHelp(ui: DevToolsUI): void {
  const views = ui.ViewManager.ViewManager.instance()
  const event = ui.ViewManager.Events.VIEW_VISIBILITY_CHANGED

  // Only load the Network widget after the user opens it.
  const attach = async (): Promise<void> => {
    if (!views.isViewVisible('network')) return
    views.removeEventListener(event, attach)
    const panel = await views.view('network').widget()
    const log = panel.networkLogView
    const summary = log?.summaryToolbar?.()
    if (!summary || !log.dataGrid || !log.resourceCategoryFilterUI?.reset) return

    const bar = document.createElement('div')
    bar.dataset.kunlongNetwork = ''
    bar.style.cssText = [
      'flex:none', 'padding:8px 12px', 'line-height:1.5', 'text-align:center'
    ].join(';')
    const message = document.createElement('span')
    const button = document.createElement('button')
    button.type = 'button'
    button.style.cssText = 'color:var(--sys-color-primary); background:none; border:none; cursor:pointer; font:inherit; text-decoration:underline'
    bar.append(message, ' ', button)

    const refresh = (): void => {
      const empty = !!log.recordingHint
      const filtered = !empty && log.dataGrid.rootNode().children.length === 0
      if (!empty && !filtered) {
        if (!bar.hidden) bar.hidden = true
        return
      }
      // Chromium recreates the full-height recording hint whenever the log is cleared.
      const parent = log.recordingHint?.element ?? log.element
      if (bar.parentElement !== parent) {
        if (empty) parent.append(bar)
        else parent.prepend(bar)
      }
      bar.hidden = false
      message.textContent = filtered
        ? 'Filters hide all recorded requests.'
        : 'Only new requests are captured.'
      button.textContent = filtered ? 'Show all requests' : 'Clear filters, record and reload'
    }

    button.onclick = async (): Promise<void> => {
      const reload = !!log.recordingHint
      // Chromium's resetFilter() only clears the text box.
      await log.resetFilter()
      log.resourceCategoryFilterUI.reset()
      for (const setting of [
        log.networkInvertFilterSetting, log.networkHideDataURLSetting, log.networkHideChromeExtensions,
        log.networkShowBlockedCookiesOnlySetting, log.networkOnlyBlockedRequestsSetting, log.networkOnlyThirdPartySetting
      ]) {
        if (setting?.get()) setting.set(false)
      }
      log.setWindow(0, 0)
      if (reload) {
        if (!log.recording) panel.toggleRecord(true)
        await ui.ActionRegistry.ActionRegistry.instance().getAction('inspector-main.reload').execute()
      }
    }

    // The summary changes when requests arrive, filters change or the log is cleared.
    new MutationObserver(refresh).observe(summary, { childList: true, attributes: true, attributeFilter: ['aria-hidden'] })
    refresh()
  }
  views.addEventListener(event, attach)
  void attach()
}
