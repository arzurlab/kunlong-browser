import path from 'node:path'
import { afterEach, expect, it, vi } from 'vitest'
import { APP_ICONS } from '../shared/appIcons'

const { dock, win } = vi.hoisted(() => ({
  dock: { setIcon: vi.fn() },
  win: { isDestroyed: () => false, setIcon: vi.fn(), setAppDetails: vi.fn() }
}))
vi.mock('electron', () => ({
  app: { dock, isPackaged: true },
  BrowserWindow: { getAllWindows: () => [win] },
  nativeImage: { createFromPath: (file: string) => ({ file, isEmpty: () => false }) }
}))

import { applyAppIcon } from '../electron/resources'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

it.each(['darwin', 'linux', 'win32', 'windowsStore'])('selects the correct native asset for %s', platform => {
  const root = path.resolve('resources')
  vi.stubGlobal('process', Object.assign(Object.create(process), {
    resourcesPath: root, windowsStore: platform === 'windowsStore'
  }))
  Object.defineProperty(process, 'platform', { value: process.windowsStore ? 'win32' : platform })
  for (const id of APP_ICONS) {
    applyAppIcon(id, { appId: 'com.kunlong.test', displayName: 'Test' })
    if (platform === 'darwin') {
      expect(dock.setIcon).toHaveBeenLastCalledWith(expect.objectContaining({
        file: path.join(root, 'app-icons', 'mac', id + '.png')
      }))
      expect(win.setIcon).not.toHaveBeenCalled()
    } else if (platform === 'linux') {
      expect(win.setIcon).toHaveBeenLastCalledWith(expect.objectContaining({
        file: path.join(root, 'app-icons', id + '.png')
      }))
    } else {
      const ico = path.join(root, 'app-icons', id + '.ico')
      expect(win.setIcon).toHaveBeenLastCalledWith(ico)
      if (process.windowsStore) expect(win.setAppDetails).not.toHaveBeenCalled()
      else expect(win.setAppDetails).toHaveBeenLastCalledWith(expect.objectContaining({ appIconPath: ico }))
    }
  }
})
