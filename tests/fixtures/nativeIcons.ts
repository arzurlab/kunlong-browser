import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { app, BrowserWindow, nativeImage } from 'electron'
import { applyAppIcon, getAppNativeIcon, getMacDockIconPath, refreshLinuxLauncherIcons } from '../../electron/resources'
import { APP_ICONS } from '../../shared/appIcons'
import { updateLinuxLaunchers } from '../../electron/linux/launcherIcons'

app.disableHardwareAcceleration()
function prepareLinuxLaunchers() {
  const root = fs.mkdtempSync(join(app.getPath('userData'), 'launcher-test-'))
  const desktop = join(root, 'Desktop')
  const applications = join(root, 'applications')
  fs.mkdirSync(desktop)
  fs.mkdirSync(applications)
  app.setPath('desktop', desktop)
  process.env.XDG_DATA_HOME = root
  const files = [join(desktop, 'Custom name.desktop'), join(applications, 'kunlong.desktop')]
  const entry = `[Desktop Entry]
Type=Application
Name=Kunlong
Exec="${process.execPath}" "${app.getAppPath()}" --new-window %U
Icon=kunlong

[Desktop Action Private]
Name=Private
Icon=private
Exec=kunlong --incognito
`
  for (const file of files) fs.writeFileSync(file, entry, { mode: 0o755 })
  const other = join(desktop, 'Other.desktop')
  const different = entry.replace(app.getAppPath(), app.getAppPath() + '-other')
  fs.writeFileSync(other, different)
  const external = join(root, 'external.desktop')
  fs.writeFileSync(external, entry)
  fs.symlinkSync(external, join(desktop, 'link.desktop'))
  const packaged = join(root, 'Installed Kunlong')
  fs.mkdirSync(packaged)
  const executable = join(packaged, 'Kunlong.AppImage')
  fs.symlinkSync(process.execPath, executable)
  const installedEntry = join(packaged, 'Kunlong.desktop')
  const launch = `[Desktop Entry]\nType=Application\nName=Kunlong\nExec="${executable}" %U\n`
  fs.writeFileSync(installedEntry, launch)
  return (id: string) => {
    refreshLinuxLauncherIcons()
    const icon = join(process.cwd(), 'resources', 'app-icons', id + '.png')
    for (const file of files) {
      assert.equal(fs.readFileSync(file, 'utf8'), entry.replace('Icon=kunlong', 'Icon=' + icon))
      assert.ok(fs.statSync(file).mode & 0o100)
    }
    assert.equal(fs.readFileSync(other, 'utf8'), different)
    assert.equal(fs.readFileSync(external, 'utf8'), entry)
    assert.equal(fs.readdirSync(desktop).length, 3)
    assert.equal(fs.readdirSync(applications).length, 1)
    const locations = { desktop: packaged, applications: '', executable }
    assert.equal(updateLinuxLaunchers(locations, icon), 1)
    assert.equal(updateLinuxLaunchers(locations, icon), 0)
    assert.equal(fs.readFileSync(installedEntry, 'utf8'), launch.replace('\n', '\nIcon=' + icon + '\n'))
    execFileSync('python3', ['tests/fixtures/checkLauncher.py', icon, ...files, installedEntry])
  }
}

app.whenReady().then(async () => {
  const mac = process.platform === 'darwin'
  const wayland = app.commandLine.getSwitchValue('ozone-platform') === 'wayland'
  const checkLaunchers = mac ? undefined : prepareLinuxLaunchers()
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
    checkLaunchers?.(id)
    await wait(150)
    if (mac) assert.equal(dockUpdates, seen.size)
    for (const win of windows) {
      if (wayland) {
        assert.ok(win.isVisible())
        continue
      }
      const handle = win.getNativeWindowHandle().readUInt32LE()
      execFileSync('python3', [join('tests', 'fixtures', 'checkWindowIcon.py'), String(handle)], {
        input: image.toBitmap(), timeout: 5000
      })
    }
    console.log(id, mac ? 'Dock icon applied' : wayland
      ? 'Wayland windows running and desktop/menu entries verified'
      : 'both X11 windows and desktop/menu entries verified')
  }
  app.exit(0)
}).catch(error => {
  console.error(error)
  app.exit(1)
})
