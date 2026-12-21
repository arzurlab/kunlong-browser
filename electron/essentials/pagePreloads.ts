import { dialog, ipcMain, type BrowserWindow, type IpcMainEvent, type Session, type WebContents } from 'electron'
import crypto from 'crypto'
import path from 'path'
import { isAppUiUrl } from '../appUi'
import { privacyEngine } from '../privacy/privacyEngine'
import { promptWindowFor } from './windowOf'
import type { PagePromptRequest } from '../../src/types/essentials'

/** Script that runs in pages before their own code, and the two questions it may ask (see pagePreload.ts) */

export function attachPagePreload(ses: Session): void {
  const id = 'tct-page-preload'
  if (ses.getPreloadScripts().some((s) => s.id === id)) return
  ses.registerPreloadScript({ type: 'frame', id, filePath: path.join(__dirname, '../preload/page.js') })
}

interface Pending {
  win: BrowserWindow
  contents: WebContents
  done: (value: string | null) => void
}

class PagePrompts {
  private pending = new Map<string, Pending>()
  /** Tabs the user told to stop asking, keyed by WebContents id (cleared on cross-origin navigation or close) */
  private muted = new Map<number, { origin: string; cleanup: () => void }>()
  /** One alert / confirm at a time per tab */
  private dialogOpen = new Set<number>()

  public init(): void {
    // Validate event.senderFrame.url in every page-preload IPC handler (web http/https frames only, never UI shell)
    ipcMain.on('page:ad-block', (event) => {
      if (!isTabMainFrame(event)) {
        event.returnValue = false
        return
      }
      event.returnValue = privacyEngine.adBlockingOn(event.senderFrame?.url || event.sender.getURL() || '')
    })
    ipcMain.on('page:prompt', (event, message: unknown, value: unknown) => {
      if (!isTabMainFrame(event)) {
        event.returnValue = null
        return
      }
      this.ask(event, message, value)
    })
    ipcMain.on('page:dialog', (event, kind: unknown, message: unknown) => {
      if (!isWebFrameSender(event)) {
        event.returnValue = false
        return
      }
      void this.showDialog(event, kind, message)
    })
  }

  private isMuted(contents: WebContents): boolean {
    return this.muted.has(contents.id)
  }

  private mute(contents: WebContents, fallbackUrl = ''): void {
    if (contents.isDestroyed()) return
    const id = contents.id
    this.unmute(id)
    const origin = originOf(contents.getURL()) || originOf(fallbackUrl)
    const onNavigate = (_event: Electron.Event, url: string) => {
      const next = originOf(url)
      // Keep muted across same-origin reloads/redirects (e.g. session timeout loops); unmute when leaving the origin.
      if (!origin || !next || next !== origin) this.unmute(id)
    }
    const onDestroyed = () => this.unmute(id)
    contents.on('did-navigate', onNavigate)
    contents.once('destroyed', onDestroyed)
    this.muted.set(id, {
      origin,
      cleanup: () => {
        if (!contents.isDestroyed()) {
          contents.off('did-navigate', onNavigate)
          contents.off('destroyed', onDestroyed)
        }
      }
    })
  }

  private unmute(id: number): void {
    const entry = this.muted.get(id)
    if (!entry) return
    this.muted.delete(id)
    entry.cleanup()
  }

  /** alert() and confirm(), titled with the site that asks. The page waits until it is answered. */
  private async showDialog(event: IpcMainEvent, kind: unknown, message: unknown): Promise<void> {
    const contents = event.sender
    const frame = event.senderFrame
    const win = promptWindowFor(contents)
    const id = contents.id
    if (
      !win ||
      !frame ||
      !/^https?:/i.test(frame.url) ||
      (kind !== 'alert' && kind !== 'confirm') ||
      typeof message !== 'string' ||
      this.isMuted(contents) ||
      this.dialogOpen.has(id)
    ) {
      event.returnValue = false
      return
    }
    const host = hostOf(frame.url)
    const embedded = frame.parent !== null && host !== hostOf(contents.getURL())
    const title = embedded ? `An embedded page at ${host} says` : `${host} says`
    this.dialogOpen.add(id)
    try {
      const { response, checkboxChecked } = await dialog.showMessageBox(win, {
        type: 'none',
        title,
        message: title,
        detail: message,
        buttons: kind === 'confirm' ? ['OK', 'Cancel'] : ['OK'],
        defaultId: 0,
        cancelId: kind === 'confirm' ? 1 : 0,
        noLink: true,
        checkboxLabel: "Don't allow this page to show more dialogs",
        checkboxChecked: false
      })
      if (checkboxChecked && !contents.isDestroyed()) {
        this.mute(contents, frame.url)
      }
      if (!contents.isDestroyed()) event.returnValue = kind === 'confirm' ? response === 0 : true
    } finally {
      this.dialogOpen.delete(id)
    }
  }

  private ask(event: IpcMainEvent, message: unknown, value: unknown): void {
    const contents = event.sender
    const win = promptWindowFor(contents)
    const busy = [...this.pending.values()].some((p) => p.contents === contents)
    if (!isTabMainFrame(event) || !win || busy || this.isMuted(contents) || typeof message !== 'string' || typeof value !== 'string') {
      event.returnValue = null
      return
    }
    const id = crypto.randomBytes(8).toString('hex')
    const done: Pending['done'] = (answer) => {
      if (!this.pending.delete(id)) return
      contents.off('destroyed', cancel)
      win.off('closed', cancel)
      if (!win.isDestroyed()) win.webContents.send('page-prompt:dismiss', id)
      // The page is frozen until this is set
      if (!contents.isDestroyed()) event.returnValue = answer
    }
    const cancel = () => done(null)
    contents.once('destroyed', cancel)
    win.once('closed', cancel)
    this.pending.set(id, { win, contents, done })
    const host = hostOf(event.senderFrame?.url ?? '')
    const req: PagePromptRequest = { id, host, message: message.slice(0, 2000), value: value.slice(0, 2000) }
    win.webContents.send('page-prompt:request', req)
  }

  public respond(sender: BrowserWindow | null, id: string, value: string | null, mute: boolean): boolean {
    const p = this.pending.get(id)
    if (!p || p.win !== sender) return false
    if (mute) this.mute(p.contents)
    p.done(value)
    return true
  }
}

function originOf(url: string): string {
  try {
    const { origin } = new URL(url)
    return origin === 'null' ? '' : origin
  } catch {
    return ''
  }
}

function hostOf(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return ''
  }
}

/** Web pages in tabs and sign-in popups, any http(s) frame; never the browser's own interface */
function isWebFrameSender(event: IpcMainEvent): boolean {
  const url = event.senderFrame?.url || ''
  return !!url && /^https?:/i.test(url) && !isAppUiUrl(url)
}

/** Web pages in tabs and sign-in popups, top frame only; never the browser's own interface */
function isTabMainFrame(event: IpcMainEvent): boolean {
  return !!event.senderFrame && event.senderFrame.parent === null && isWebFrameSender(event)
}

export const pagePrompts = new PagePrompts()
