import { EventEmitter } from 'node:events'
import { describe, expect, it, vi } from 'vitest'
import type { BrowserWindow, WebContents } from 'electron'
import { DevToolsManager } from '../electron/devtools/devtoolsManager'

vi.mock('electron', () => ({
  WebContentsView: class {
    webContents = Object.assign(new EventEmitter(), {
      isDestroyed: () => false,
      focus: vi.fn(),
      close: vi.fn()
    })
    setVisible = vi.fn()
    setBounds = vi.fn()
  }
}))

function fixture(): {
  manager: DevToolsManager
  owner: { contentView: { addChildView: ReturnType<typeof vi.fn> } }
  page: () => WebContents
} {
  const owner = Object.assign(new EventEmitter(), {
    isDestroyed: () => false,
    contentView: { addChildView: vi.fn(), removeChildView: vi.fn() },
    webContents: Object.assign(new EventEmitter(), { isDestroyed: () => false, send: vi.fn() })
  })
  const page = (): WebContents => Object.assign(new EventEmitter(), {
    hostWebContents: owner.webContents,
    getType: () => 'webview',
    isDestroyed: () => false,
    setDevToolsWebContents: vi.fn(),
    inspectElement: vi.fn(),
    closeDevTools: vi.fn(),
    openDevTools: vi.fn()
  }) as unknown as WebContents
  return { manager: new DevToolsManager(owner as unknown as BrowserWindow), owner, page }
}

describe('DevTools attachment', () => {
  it('keeps the frontend on repeated inspection and replaces it on tab change', () => {
    const { manager, owner, page } = fixture()
    const first = page()
    const second = page()
    manager.open(first)
    manager.open(first, undefined, { x: 270, y: 65 })
    manager.syncActiveTab(first)
    expect(first.inspectElement).toHaveBeenCalledWith(270, 65)
    expect(first.setDevToolsWebContents).toHaveBeenCalledTimes(1)
    const original = owner.contentView.addChildView.mock.calls[0][0]
    manager.syncActiveTab(second)
    expect(first.closeDevTools).toHaveBeenCalledOnce()
    expect(original.webContents.close).toHaveBeenCalledOnce()
    expect(second.setDevToolsWebContents).not.toHaveBeenCalledWith(original.webContents)
    expect(second.openDevTools).toHaveBeenCalledOnce()
    first.emit('destroyed')
    expect(manager.getState().isDocked).toBe(true)
    second.emit('devtools-closed')
    expect(manager.getState().isOpen).toBe(false)
    manager.syncActiveTab(first)
    expect(first.openDevTools).toHaveBeenCalledOnce()
  })

  it('ignores tabs owned by another window', () => {
    const { manager } = fixture()
    const other = fixture().page()
    manager.open(other)
    expect(other.openDevTools).not.toHaveBeenCalled()
    expect(manager.getState().isOpen).toBe(false)
  })

  it('rechecks menu overlap when moving the dock', () => {
    const { manager, owner, page } = fixture()
    manager.open(page())
    const view = owner.contentView.addChildView.mock.calls[0][0]
    const left = { x: 240, y: 72, width: 400, height: 600 }
    manager.setOverlayRects([left])
    manager.updateBounds(left)
    expect(view.setVisible).toHaveBeenLastCalledWith(false)
    const right = { ...left, x: 800 }
    manager.updateBounds(right)
    expect(view.setBounds).toHaveBeenLastCalledWith(right)
    expect(view.setVisible).toHaveBeenLastCalledWith(true)
  })
})
