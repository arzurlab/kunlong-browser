import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { app, BrowserWindow, nativeImage } from 'electron'
import { applyAppIcon, getAppNativeIcon, getMacDockIconPath } from '../../electron/resources'
import { APP_ICONS } from '../../shared/appIcons'

app.disableHardwareAcceleration()
app.whenReady().then(async () => {
  const mac = process.platform === 'darwin'
  const seen = new Set<string>()
  let dockUpdates = 0
  if (mac) {
    const dock = app.dock!
    const setIcon = dock.setIcon.bind(dock)
    dock.setIcon = image => {
      setIcon(image)
      dockUpdates++
    }
  }
  const windows = mac ? [] : [0, 1].map(() => new BrowserWindow({
    width: 160, height: 80, show: false, title: 'Kunlong icon check'
  }))
  for (const win of windows) win.showInactive()
  for (const id of APP_ICONS) {
    const image = mac ? nativeImage.createFromPath(getMacDockIconPath(id)!) : getAppNativeIcon(id)
    assert.ok(!image.isEmpty(), id)
    const fingerprint = image.resize({ width: 32 }).toPNG().toString('base64')
    assert.ok(!seen.has(fingerprint), id)
    seen.add(fingerprint)
    applyAppIcon(id)
    await wait(150)
    if (mac) assert.equal(dockUpdates, seen.size)
    for (const win of windows) {
      const handle = win.getNativeWindowHandle().readUInt32LE()
      execFileSync('python3', [join('tests', 'fixtures', 'checkWindowIcon.py'), String(handle)], {
        input: image.toBitmap(), timeout: 5000
      })
    }
    console.log(id, mac ? 'Dock icon applied' : 'both X11 window icons verified')
  }
  app.exit(0)
}).catch(error => {
  console.error(error)
  app.exit(1)
})
