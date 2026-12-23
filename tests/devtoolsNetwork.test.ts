import { afterEach, describe, expect, it, vi } from 'vitest'
import { installNetworkHelp } from '../electron/devtools/networkHelp'

describe('DevTools Network panel', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('reveals filtered traffic without navigation and only reloads an empty log on request', async () => {
    const bar = { dataset: {}, style: {}, append: vi.fn(), hidden: false }
    const button = { style: {}, textContent: '', onclick: vi.fn() }
    let refresh: () => void
    vi.stubGlobal('document', {
      createElement: (tag: string) => tag === 'div' ? bar : tag === 'button' ? button : {}
    })
    vi.stubGlobal('MutationObserver', class {
      constructor(callback: () => void) { refresh = callback }
      observe = vi.fn()
    })
    const rows: string[] = []
    const log = {
      element: { prepend: vi.fn() },
      recordingHint: null as null | { element: { append: ReturnType<typeof vi.fn> } },
      recording: false,
      dataGrid: { rootNode: () => ({ children: rows }) },
      summaryToolbar: vi.fn(() => ({})),
      resetFilter: vi.fn(),
      resourceCategoryFilterUI: { reset: vi.fn() },
      networkOnlyThirdPartySetting: { get: () => true, set: vi.fn() },
      setWindow: vi.fn()
    }
    const panel = { networkLogView: log, toggleRecord: vi.fn() }
    const reload = vi.fn()
    const views = {
      isViewVisible: vi.fn(() => false),
      view: vi.fn(() => ({ widget: async () => panel })),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    }
    installNetworkHelp({
      ViewManager: { ViewManager: { instance: () => views }, Events: { VIEW_VISIBILITY_CHANGED: 'visible' } },
      ActionRegistry: { ActionRegistry: { instance: () => ({ getAction: () => ({ execute: reload }) }) } }
    } as unknown as Parameters<typeof installNetworkHelp>[0])
    expect(views.view).not.toHaveBeenCalled()
    views.isViewVisible.mockReturnValue(true)
    await views.addEventListener.mock.calls[0][1]()
    expect(button.textContent).toBe('Show all requests')
    expect(log.resetFilter).not.toHaveBeenCalled()
    await button.onclick()
    expect(log.resetFilter).toHaveBeenCalledOnce()
    expect(log.resourceCategoryFilterUI.reset).toHaveBeenCalledOnce()
    expect(log.networkOnlyThirdPartySetting.set).toHaveBeenCalledWith(false)
    expect(log.setWindow).toHaveBeenCalledWith(0, 0)
    expect(reload).not.toHaveBeenCalled()
    expect(panel.toggleRecord).not.toHaveBeenCalled()

    rows.push('example.png')
    refresh!()
    expect(bar.hidden).toBe(true)
    rows.pop()
    log.recordingHint = { element: { append: vi.fn() } }
    refresh!()
    expect(bar.hidden).toBe(false)
    expect(log.recordingHint.element.append).toHaveBeenCalledWith(bar)
    expect(reload).not.toHaveBeenCalled()
    await button.onclick()
    expect(panel.toggleRecord).toHaveBeenCalledWith(true)
    expect(reload).toHaveBeenCalledOnce()
  })
})
