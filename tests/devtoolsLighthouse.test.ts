import { describe, expect, it, vi } from 'vitest'
import { installLighthouseFix } from '../electron/devtools/lighthouseFix'

function createUI(service: {
  rootTargetId?: string
  dispatchProtocolMessage: (msg: Record<string, unknown>) => unknown
}): {
  ui: Parameters<typeof installLighthouseFix>[0]
  views: {
    isViewVisible: ReturnType<typeof vi.fn>
    view: ReturnType<typeof vi.fn>
    addEventListener: ReturnType<typeof vi.fn>
    removeEventListener: ReturnType<typeof vi.fn>
  }
  listeners: Map<string, () => Promise<void>>
} {
  const listeners = new Map<string, () => Promise<void>>()
  const views = {
    isViewVisible: vi.fn(() => false),
    view: vi.fn(() => ({ widget: async () => ({ controller: { protocolService: service } }) })),
    addEventListener: vi.fn((event: string, listener: () => Promise<void>) => {
      listeners.set(event, listener)
    }),
    removeEventListener: vi.fn((event: string) => {
      listeners.delete(event)
    })
  }
  const ui = {
    ViewManager: {
      Events: { VIEW_VISIBILITY_CHANGED: 'view-visibility-changed' },
      ViewManager: { instance: () => views }
    }
  }
  return { ui, views, listeners }
}

describe('DevTools Lighthouse fix', () => {
  it('waits until the Lighthouse view is visible before loading its widget', async () => {
    const dispatch = vi.fn()
    const service = { rootTargetId: 'TAB-1', dispatchProtocolMessage: dispatch }
    const { ui, views, listeners } = createUI(service)

    installLighthouseFix(ui)
    expect(views.view).not.toHaveBeenCalled()

    views.isViewVisible.mockReturnValue(true)
    await listeners.get('view-visibility-changed')!()
    expect(views.removeEventListener).toHaveBeenCalledOnce()
    expect(views.view).toHaveBeenCalledWith('lighthouse')
  })

  it('rewrites webview target type to page only for the inspected rootTargetId', async () => {
    const received: Array<Record<string, unknown>> = []
    const service = {
      rootTargetId: 'TAB-1',
      dispatchProtocolMessage: (msg: Record<string, unknown>) => {
        received.push(msg)
      }
    }
    const { ui, views, listeners } = createUI(service)
    views.isViewVisible.mockReturnValue(true)
    installLighthouseFix(ui)
    await Promise.resolve()
    await Promise.resolve()
    expect(listeners.size).toBe(0)

    const createdEvent = {
      method: 'Target.targetCreated',
      params: { targetInfo: { targetId: 'TAB-1', type: 'webview', url: 'http://localhost:3000/' } }
    }
    const otherTabEvent = {
      method: 'Target.targetCreated',
      params: { targetInfo: { targetId: 'TAB-2', type: 'webview', url: 'http://localhost:4000/' } }
    }
    const getTargetInfoResult = {
      id: 1,
      result: { targetInfo: { targetId: 'TAB-1', type: 'webview' } }
    }
    const getTargetsResult = {
      id: 2,
      result: {
        targetInfos: [
          { targetId: 'TAB-1', type: 'webview' },
          { targetId: 'TAB-2', type: 'webview' },
          { targetId: 'DT-1', type: 'page' }
        ]
      }
    }

    service.dispatchProtocolMessage(createdEvent)
    service.dispatchProtocolMessage(otherTabEvent)
    service.dispatchProtocolMessage(getTargetInfoResult)
    service.dispatchProtocolMessage(getTargetsResult)

    // Original objects remain unmutated
    expect(createdEvent.params.targetInfo.type).toBe('webview')
    expect(getTargetInfoResult.result.targetInfo.type).toBe('webview')
    expect(getTargetsResult.result.targetInfos[0].type).toBe('webview')

    // Forwarded copies remap only TAB-1
    expect((received[0].params as { targetInfo: { type: string } }).targetInfo.type).toBe('page')
    expect((received[1].params as { targetInfo: { type: string } }).targetInfo.type).toBe('webview')
    expect((received[2].result as { targetInfo: { type: string } }).targetInfo.type).toBe('page')
    expect((received[3].result as { targetInfos: Array<{ targetId: string; type: string }> }).targetInfos).toEqual([
      { targetId: 'TAB-1', type: 'page' },
      { targetId: 'TAB-2', type: 'webview' },
      { targetId: 'DT-1', type: 'page' }
    ])
  })
})
