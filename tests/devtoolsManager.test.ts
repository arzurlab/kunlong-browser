import { EventEmitter } from 'node:events'
import { describe, expect, it, vi } from 'vitest'
import type { BrowserWindow, WebContents } from 'electron'
import { DevToolsManager } from '../electron/devtools/devtoolsManager'
import { reloadPage } from '../electron/essentials/reload'
import { BROWSER_FIRST, buildKeymap, matchShortcut } from '../shared/shortcuts'

const { windows } = vi.hoisted(() => ({ windows: [] as EventEmitter[] }))
vi.mock('../electron/resources', () => ({ getBrowserLogoPath: () => '' }))
vi.mock('../electron/essentials/reload', () => ({ reloadPage: vi.fn() }))
vi.mock('electron', () => ({
  BrowserWindow: class extends EventEmitter {
    constructor() {
      super()
      windows.push(this)
    }
    contentView = { addChildView: vi.fn(), removeChildView: vi.fn() }
    getContentSize = (): [number, number] => [900, 700]
    isDestroyed = (): boolean => false
    setMenu = vi.fn()
    show = vi.fn()
    destroy = vi.fn()
  },
  Menu: { buildFromTemplate: vi.fn() },
  WebContentsView: class {
    webContents = Object.assign(new EventEmitter(), {
      isDestroyed: () => false,
      getURL: vi.fn(() => 'devtools://devtools/bundled/devtools_app.html'),
      executeJavaScript: vi.fn().mockResolvedValue(undefined),
      sendInputEvent: vi.fn(),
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
    isMinimized: () => false,
    focus: vi.fn(),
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
  it('only installs the Settings layout in a loaded DevTools frontend', () => {
    const { manager, owner, page } = fixture()
    manager.open(page())
    const first = owner.contentView.addChildView.mock.calls[0][0].webContents
    first.emit('did-finish-load')
    first.emit('did-finish-load')
    expect(first.executeJavaScript).toHaveBeenCalledOnce()
    manager.open(page())
    const second = owner.contentView.addChildView.mock.calls[1][0].webContents
    second.getURL.mockReturnValue('about:blank')
    second.emit('did-finish-load')
    expect(second.executeJavaScript).not.toHaveBeenCalled()
  })

  it('reloads only the inspected guest and keeps the frontend attached', async () => {
    const { manager, owner, page } = fixture()
    const first = page()
    const second = page()
    manager.open(first)
    await manager.reload()
    expect(reloadPage).toHaveBeenCalledWith(first, false)
    manager.detach()
    manager.syncActiveTab(second)
    const frontend = owner.contentView.addChildView.mock.calls[0][0].webContents
    const preventDefault = vi.fn()
    frontend.emit('before-input-event', { preventDefault }, {
      type: 'keyDown', key: 'F5', shift: true
    })
    expect(preventDefault).toHaveBeenCalledOnce()
    expect(reloadPage).toHaveBeenLastCalledWith(first, true)
    expect(second.openDevTools).not.toHaveBeenCalled()
    manager.syncActiveTab(first)
    expect(manager.getState().isDetached).toBe(true)
    manager.closeAll()
    await manager.reload()
    expect(reloadPage).toHaveBeenCalledTimes(2)
  })

  it('waits for the native picker and sends its shortcut only to the DevTools frontend', () => {
    const { manager, owner, page } = fixture()
    const guest = page()
    manager.open(guest)
    const frontend = owner.contentView.addChildView.mock.calls[0][0].webContents
    manager.togglePicker()
    expect(frontend.sendInputEvent).not.toHaveBeenCalled()
    guest.emit('devtools-opened')
    expect(frontend.sendInputEvent).toHaveBeenCalledTimes(2)
    expect(frontend.sendInputEvent).toHaveBeenCalledWith({
      type: 'keyDown', keyCode: 'C', modifiers: [process.platform === 'darwin' ? 'meta' : 'control', 'shift']
    })
    manager.togglePicker()
    expect(frontend.sendInputEvent).toHaveBeenCalledTimes(4)
  })

  it('does not carry a pending picker request into a different tab', () => {
    const { manager, owner, page } = fixture()
    const first = page()
    const second = page()
    manager.open(first)
    manager.togglePicker()
    manager.syncActiveTab(second)
    first.emit('devtools-opened')
    second.emit('devtools-opened')
    const frontend = owner.contentView.addChildView.mock.calls[0][0].webContents
    expect(frontend.sendInputEvent).not.toHaveBeenCalled()
  })

  it('routes F12 to the browser before page key handlers', () => {
    const input = { key: 'F12', code: 'F12', control: false, meta: false, shift: false, alt: false }
    const action = matchShortcut(input, buildKeymap())
    expect(action).toBe('toggle-devtools')
    expect(BROWSER_FIRST.has(action!)).toBe(true)
  })

  it('toggles the guest that received F12 without needing the renderer tab registry', () => {
    const { manager, page } = fixture()
    const guest = page()
    manager.toggle(guest)
    expect(guest.openDevTools).toHaveBeenCalledOnce()
    manager.detach()
    manager.toggle(guest)
    expect(manager.getState().isDocked).toBe(true)
    manager.toggle(guest)
    expect(guest.closeDevTools).toHaveBeenCalledOnce()
    expect(manager.getState().isOpen).toBe(false)
  })

  it.each(['window close', 'dock button'])('returns the live inspector on %s', (action) => {
    const { manager, owner, page } = fixture()
    const tab = page()
    const bounds = { x: 240, y: 72, width: 400, height: 600 }
    manager.open(tab, bounds)
    const view = owner.contentView.addChildView.mock.calls[0][0]
    manager.detach()
    expect(manager.getState().isDetached).toBe(true)
    if (action === 'window close') windows.at(-1)!.emit('close')
    else manager.dock()
    expect(manager.getState()).toEqual({ isOpen: true, isDetached: false, isDocked: true })
    expect(owner.contentView.addChildView).toHaveBeenCalledTimes(2)
    expect(owner.contentView.addChildView).toHaveBeenLastCalledWith(view)
    expect(view.setVisible).toHaveBeenLastCalledWith(true)
    expect(view.setBounds).toHaveBeenLastCalledWith(bounds)
    expect(tab.closeDevTools).not.toHaveBeenCalled()
    expect(view.webContents.close).not.toHaveBeenCalled()
  })

  it('still closes the inspector when explicitly dismissed while detached', () => {
    const { manager, page } = fixture()
    const tab = page()
    manager.open(tab)
    manager.detach()
    manager.closeAll()
    expect(manager.getState().isOpen).toBe(false)
    expect(tab.closeDevTools).toHaveBeenCalledOnce()
  })

  it('hides the dock on other tabs and the start page, restoring the same inspector on return', () => {
    const { manager, owner, page } = fixture()
    const first = page()
    const second = page()
    manager.open(first, { x: 240, y: 72, width: 400, height: 600 })
    const view = owner.contentView.addChildView.mock.calls[0][0]
    for (const other of [second, null]) {
      manager.syncActiveTab(other)
      manager.setOverlayRects([])
      expect(view.setVisible).toHaveBeenLastCalledWith(false)
      expect(manager.getState().isOpen).toBe(false)
      manager.syncActiveTab(first)
      expect(manager.getState().isDocked).toBe(true)
      expect(view.setVisible).toHaveBeenLastCalledWith(true)
    }
    expect(first.openDevTools).toHaveBeenCalledOnce()
    expect(first.closeDevTools).not.toHaveBeenCalled()
    expect(second.openDevTools).not.toHaveBeenCalled()
    expect(second.setDevToolsWebContents).not.toHaveBeenCalled()
    manager.syncActiveTab(second)
    first.emit('destroyed')
    expect(view.webContents.close).toHaveBeenCalledOnce()
    expect(manager.getState().isOpen).toBe(false)
  })

  it('replaces the frontend only when explicitly inspecting another tab with F12', () => {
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
    manager.toggle(second)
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
