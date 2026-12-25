import { BrowserWindow, Menu, WebContentsView, type Rectangle, type WebContents } from 'electron'
import { getBrowserLogoPath } from '../resources'
import { reloadPage } from '../essentials/reload'
import { installSettingsLayout } from './settingsLayout'
import { installNetworkHelp } from './networkHelp'
import { installLighthouseFix } from './lighthouseFix'

const managers = new WeakMap<BrowserWindow, DevToolsManager>()

export function devToolsFor(sender: WebContents): DevToolsManager {
  const win = BrowserWindow.fromWebContents(sender)
  if (!win || win.webContents !== sender) throw new Error('Expected a browser window')
  let manager = managers.get(win)
  if (!manager) {
    manager = new DevToolsManager(win)
    managers.set(win, manager)
  }
  return manager
}

export class DevToolsManager {
  private target: WebContents | null = null
  private targetActive = false
  private view: WebContentsView | null = null
  private detached: BrowserWindow | null = null
  private ready = false
  private pickWhenReady = false
  private bounds?: Rectangle
  private overlays: Rectangle[] = []

  constructor(private readonly owner: BrowserWindow) {
    owner.once('closed', this.closeAll)
    owner.webContents.on('did-start-navigation', (details) => {
      if (details.isMainFrame && !details.isSameDocument) this.closeAll()
    })
  }

  public open(target: WebContents, bounds?: Rectangle, point?: { x: number; y: number }): void {
    if (target.isDestroyed() || target.hostWebContents !== this.owner.webContents || target.getType() !== 'webview') return
    if (bounds) this.updateBounds(bounds)
    try {
      if (this.target !== target) {
        this.release()
        // Electron requires a fresh, never-navigated frontend for each attachment.
        const view = new WebContentsView({
          webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false }
        })
        this.view = view
        this.target = target
        this.targetActive = true
        const host = this.detached ?? this.owner
        host.contentView.addChildView(view)
        this.layout()
        target.once('destroyed', this.closeAll)
        target.once('devtools-closed', this.closeAll)
        target.once('devtools-opened', this.onReady)
        view.webContents.once('destroyed', this.closeAll)
        view.webContents.once('did-finish-load', () => {
          const frontend = view.webContents
          if (!frontend.getURL().startsWith('devtools://')) return
          void frontend.executeJavaScript(`(${installSettingsLayout.toString()})()`).catch((error) => {
            console.warn('[DevTools] Could not apply the Settings layout', error)
          })
        })
        view.webContents.on('before-input-event', (event, input) => {
          if (input.type !== 'keyDown' || input.isAutoRepeat) return
          const mod = process.platform === 'darwin' ? input.meta : input.control
          if (!input.alt && (input.key === 'F5' || (mod && input.code === 'KeyR'))) {
            event.preventDefault()
            void this.reload(input.shift || (mod && input.key === 'F5'))
          } else if (input.key === 'F12' || (mod && input.shift && input.code === 'KeyI')) {
            event.preventDefault()
            this.closeAll()
          } else if (mod && input.shift && !input.alt && input.code === 'KeyM') {
            event.preventDefault()
            this.owner.webContents.send('keyboard-shortcut:trigger', 'toggle-device-toolbar')
          } else if (mod && input.shift && input.code === 'KeyD') {
            event.preventDefault()
            if (this.detached) this.dock()
            else this.detach()
          }
        })
        target.setDevToolsWebContents(view.webContents)
        target.openDevTools({ mode: 'detach' })
      }
      if (!this.targetActive) this.syncActiveTab(target)
      if (point) target.inspectElement(point.x, point.y)
      this.detached?.focus()
      this.view?.webContents.focus()
      this.broadcastState()
    } catch (error) {
      this.closeAll()
      console.error('[DevTools] Failed to inspect page', error)
    }
  }

  public async reload(ignoreCache = false): Promise<void> {
    const target = this.target
    if (target && !target.isDestroyed()) await reloadPage(target, ignoreCache)
  }

  private onReady = (): void => {
    this.ready = true
    if (this.pickWhenReady) this.togglePicker()
    const frontend = this.view?.webContents
    if (!frontend || frontend.isDestroyed() || !frontend.getURL().startsWith('devtools://')) return
    // The view registry is initialized after the frontend document loads.
    void frontend.executeJavaScript(
      `import('./ui/legacy/legacy.js').then(${installNetworkHelp.toString()})`
    ).catch((error) => console.warn('[DevTools] Network panel help unavailable', error))
    void frontend.executeJavaScript(
      `import('./ui/legacy/legacy.js').then(${installLighthouseFix.toString()})`
    ).catch((error) => console.warn('[DevTools] Lighthouse fix unavailable', error))
  }

  public togglePicker(): void {
    const frontend = this.view?.webContents
    if (!frontend || frontend.isDestroyed()) return
    if (!this.ready) {
      this.pickWhenReady = !this.pickWhenReady
      return
    }
    this.pickWhenReady = false
    // Use Chromium's picker so hovering, frame selection and Escape stay native.
    this.detached?.focus()
    frontend.focus()
    for (const type of ['keyDown', 'keyUp'] as const) {
      frontend.sendInputEvent({
        type, keyCode: 'C', modifiers: [process.platform === 'darwin' ? 'meta' : 'control', 'shift']
      })
    }
  }

  public toggle(target: WebContents): void {
    if (target !== this.target || !this.targetActive) this.open(target)
    else if (this.detached) this.dock()
    else this.closeAll()
  }

  // Focus changes only affect visibility. Only an explicit inspection can attach to a new guest.
  public syncActiveTab(active: WebContents | null): void {
    if (!this.view || (active && active.hostWebContents !== this.owner.webContents)) return
    const visible = this.target === active
    if (this.targetActive === visible) return
    this.targetActive = visible
    if (!visible) this.pickWhenReady = false
    this.layout()
    this.broadcastState()
  }

  public setOverlayRects(rects: Rectangle[]): void {
    this.overlays = rects
    this.layout()
  }

  public updateBounds(bounds: Rectangle): void {
    this.bounds = bounds
    this.layout()
  }

  private layout = (): void => {
    if (!this.view) return
    if (this.detached) {
      const [width, height] = this.detached.getContentSize()
      this.view.setBounds({ x: 0, y: 0, width, height })
      this.view.setVisible(true)
      return
    }
    // The renderer measures the actual pane, including sidebar and toolbar offsets.
    const b = this.bounds
    if (b) this.view.setBounds(b)
    this.view.setVisible(this.targetActive && !!b && !this.overlays.some(
      (r) => r.x < b.x + b.width && r.x + r.width > b.x && r.y < b.y + b.height && r.y + r.height > b.y
    ))
  }

  public detach(): void {
    if (!this.view || this.detached) return
    const win = new BrowserWindow({
      title: 'Developer Tools - Kunlong',
      icon: getBrowserLogoPath(),
      width: 900,
      height: 700,
      show: false,
      webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false }
    })
    this.detached = win
    if (process.platform !== 'darwin') {
      win.setMenu(Menu.buildFromTemplate([{ label: 'Dock back to browser', click: () => this.dock() }]))
    }
    win.on('resize', this.layout)
    win.once('close', () => {
      // Move the live frontend out before Electron destroys the window's children.
      if (this.detached === win) this.returnToBrowser()
    })
    // Move the live view to preserve breakpoints, console history and panel selection.
    win.contentView.addChildView(this.view)
    this.layout()
    win.show()
    this.view.webContents.focus()
    this.broadcastState()
  }

  public dock(): void {
    const win = this.detached
    if (!win) return
    this.returnToBrowser()
    win.destroy()
  }

  private returnToBrowser(): void {
    this.detached = null
    if (!this.view || this.owner.isDestroyed()) return
    // Reuse the last dock bounds until the renderer measures the restored pane.
    this.owner.contentView.addChildView(this.view)
    this.layout()
    if (this.owner.isMinimized()) this.owner.restore()
    this.owner.focus()
    if (this.targetActive) this.view.webContents.focus()
    this.broadcastState()
  }

  private release(): void {
    const { target, view } = this
    this.ready = false
    this.pickWhenReady = false
    this.target = null
    this.targetActive = false
    this.view = null
    if (target && !target.isDestroyed()) {
      target.off('destroyed', this.closeAll)
      target.off('devtools-closed', this.closeAll)
      target.off('devtools-opened', this.onReady)
      target.closeDevTools()
    }
    if (view && !view.webContents.isDestroyed()) {
      view.webContents.off('destroyed', this.closeAll)
      const host = this.detached ?? this.owner
      if (!host.isDestroyed()) host.contentView.removeChildView(view)
      view.webContents.close()
    }
  }

  public closeAll = (): void => {
    this.release()
    this.bounds = undefined
    const win = this.detached
    this.detached = null
    if (win && !win.isDestroyed()) win.destroy()
    this.broadcastState()
  }

  public getState(): { isOpen: boolean; isDetached: boolean; isDocked: boolean } {
    // The browser controls describe the focused tab, even when another tab has a detached inspector.
    const isOpen = !!this.view && this.targetActive
    return { isOpen, isDetached: isOpen && !!this.detached, isDocked: isOpen && !this.detached }
  }

  private broadcastState(): void {
    if (!this.owner.isDestroyed() && !this.owner.webContents.isDestroyed()) {
      this.owner.webContents.send('devtools:state-changed', this.getState())
    }
  }
}
