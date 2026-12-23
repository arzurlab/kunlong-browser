import { randomUUID } from 'node:crypto'
import { BrowserWindow, type HandlerDetails, type WebContents, type WindowOpenHandlerResponse } from 'electron'
import { isVideoFeed, stepVideoFeed, togglePageVideo } from '../../shared/pictureInPicture'

const pending = new Map<WebContents, string>()
let floating: { owner: WebContents; window: BrowserWindow } | undefined

/** Accept only the one blank player requested by the browser UI for this guest. */
export function feedWindow(owner: WebContents, details: HandlerDetails): WindowOpenHandlerResponse | undefined {
  if (details.url !== 'about:blank' || !pending.has(owner) || pending.get(owner) !== details.frameName) return
  pending.delete(owner)
  if (!isVideoFeed(owner.getURL())) return { action: 'deny' }
  return {
    action: 'allow',
    overrideBrowserWindowOptions: {
      alwaysOnTop: true, autoHideMenuBar: true, fullscreenable: false, backgroundColor: '#000000',
      webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, webviewTag: false }
    },
    createWindow(options) {
      const win = new BrowserWindow(options)
      win.removeMenu()
      win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
      win.webContents.on('will-navigate', event => event.preventDefault())
      win.webContents.on('page-title-updated', event => event.preventDefault())
      win.setTitle('Picture-in-Picture')
      floating?.window.destroy()
      floating = { owner, window: win }
      const throttling = owner.getBackgroundThrottling()
      owner.setBackgroundThrottling(false)
      const close = () => { if (!win.isDestroyed()) win.destroy() }
      owner.once('destroyed', close)
      owner.once('did-navigate', close)
      win.once('closed', () => {
        if (!owner.isDestroyed()) owner.setBackgroundThrottling(throttling)
        owner.removeListener('destroyed', close)
        owner.removeListener('did-navigate', close)
        if (floating?.window === win) floating = undefined
      })
      return win.webContents
    }
  }
}

export async function togglePictureInPicture(owner: WebContents, args: unknown[]) {
  if (floating?.owner === owner) {
    floating.window.destroy()
    return { success: true, active: false }
  }
  if (pending.has(owner)) return
  const feed = isVideoFeed(owner.getURL())
  const frame = feed ? randomUUID() : ''
  const coords = args.slice(0, 2).map(n => Number.isFinite(n) ? n : null)
  const run = (name: string) => owner.executeJavaScript(
    '(' + togglePageVideo.toString() + ')(' + stepVideoFeed.toString() + ', ...' + JSON.stringify([feed, name, ...coords]) + ')', true
  )
  if (feed) pending.set(owner, frame)
  try {
    const result = await run(frame)
    return result?.fallback ? await run('') : result
  } catch {
    if (floating?.owner === owner) floating.window.destroy()
    return { success: false, reason: 'Could not open Picture-in-Picture. Try playing the video first.' }
  } finally {
    pending.delete(owner)
  }
}
