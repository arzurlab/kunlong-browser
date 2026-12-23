import { BrowserWindow, Menu, WebContentsView, type Rectangle, type WebContents } from 'electron'
import { getBrowserLogoPath } from '../resources'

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
  private view: WebContentsView | null = null
  private detached: BrowserWindow | null = null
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
        const host = this.detached ?? this.owner
        host.contentView.addChildView(view)
        this.layout()
        target.once('destroyed', this.closeAll)
        target.once('devtools-closed', this.closeAll)
        view.webContents.once('destroyed', this.closeAll)
        view.webContents.on('before-input-event', (event, input) => {
          if (input.type !== 'keyDown') return
          const mod = process.platform === 'darwin' ? input.meta : input.control
          if (input.key === 'F12' || (mod && input.shift && input.code === 'KeyI')) {
            event.preventDefault()
            this.closeAll()
          } else if (mod && input.shift && input.code === 'KeyD') {
            event.preventDefault()
            if (this.detached) this.dock()
            else this.detach()
          }
        })
        target.setDevToolsWebContents(view.webContents)
        target.openDevTools({ mode: 'detach' })
      }
      if (point) target.inspectElement(point.x, point.y)
      this.detached?.focus()
      this.view?.webContents.focus()
      this.broadcastState()
    } catch (error) {
      this.closeAll()
      console.error('[DevTools] Failed to inspect page', error)
    }
  }

  public syncActiveTab(target: WebContents): void {
    if (this.view && this.target !== target) this.open(target)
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
    this.view.setVisible(!!b && !this.overlays.some(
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
      if (this.detached !== win) return
      if (this.view) win.contentView.removeChildView(this.view)
      this.detached = null
      this.closeAll()
    })
    // Move the live view to preserve breakpoints, console history and panel selection.
    win.contentView.addChildView(this.view)
    this.layout()
    win.show()
    this.view.webContents.focus()
    this.broadcastState()
  }

  private dock(): void {
    if (!this.view || !this.detached) return
    const win = this.detached
    this.detached = null
    this.bounds = undefined
    this.owner.contentView.addChildView(this.view)
    this.layout()
    win.destroy()
    this.owner.focus()
    this.view.webContents.focus()
    this.broadcastState()
  }

  private release(): void {
    const { target, view } = this
    this.target = null
    this.view = null
    if (target && !target.isDestroyed()) {
      target.off('destroyed', this.closeAll)
      target.off('devtools-closed', this.closeAll)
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
    return { isOpen: !!this.view, isDetached: !!this.detached, isDocked: !!this.view && !this.detached }
  }

  private broadcastState(): void {
    if (!this.owner.isDestroyed() && !this.owner.webContents.isDestroyed()) {
      this.owner.webContents.send('devtools:state-changed', this.getState())
    }
  }
}
