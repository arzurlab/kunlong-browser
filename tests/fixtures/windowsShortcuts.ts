import assert from 'node:assert/strict'
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { app, BrowserWindow, shell } from 'electron'
import { APP_ICONS } from '../../shared/appIcons'
import { setupWindowsTaskbar, updateDesktopShortcuts, updatePinnedTaskbarShortcuts } from '../../electron/windows/taskbar'
import { applyAppIcon, windowsAppDetails } from '../../electron/resources'

app.whenReady().then(() => {
  const desktop = join(__dirname, 'Desktop')
  const pins = join(__dirname, 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar')
  const programs = join(__dirname, 'Microsoft', 'Windows', 'Start Menu', 'Programs')
  mkdirSync(programs, { recursive: true })
  const id = 'com.kunlong.test.dev'
  const folders = [desktop, pins]
  for (const dir of folders) mkdirSync(dir, { recursive: true })
  // Redirect every shortcut lookup in this isolated Electron process.
  app.setPath('appData', __dirname)
  app.setPath('desktop', desktop)
  process.env.PUBLIC = join(__dirname, 'public')
  assert.equal(app.getPath('desktop'), desktop)
  assert.equal(app.getPath('appData'), __dirname)
  const original = {
    target: process.execPath, args: `"${app.getAppPath()}" --new-window`, cwd: __dirname,
    description: 'Custom window', appUserModelId: id
  }
  for (const dir of folders) {
    assert.ok(shell.writeShortcutLink(join(dir, 'Renamed.lnk'), 'create', original))
    assert.ok(shell.writeShortcutLink(join(dir, 'Other.lnk'), 'create', {
      ...original, args: `"${app.getAppPath()}-other"`
    }))
  }
  const menuLink = join(programs, 'Test (development).lnk')
  assert.ok(shell.writeShortcutLink(menuLink, 'create', original))
  const windows = [new BrowserWindow({ show: false }), new BrowserWindow({ show: false })]
  const details = new Map<number, Electron.AppDetailsOptions>()
  for (const win of windows) {
    const apply = win.setAppDetails.bind(win)
    win.setAppDetails = options => {
      apply(options)
      details.set(win.id, options)
    }
  }
  // Capture the Jump List without publishing test tasks to the user's taskbar.
  let tasks: Electron.Task[] = []
  app.setUserTasks = entries => { tasks = entries; return true }
  const verified: string[] = []
  for (const name of APP_ICONS) {
    const icon = join(process.cwd(), 'resources', 'app-icons', name + '.ico')
    applyAppIcon(name, { appId: id, displayName: 'Test' })
    for (const win of windows) assert.deepEqual(details.get(win.id), windowsAppDetails(id, 'Test', icon))
    const changed = setupWindowsTaskbar('com.kunlong.test', 'Test', false)
    assert.deepEqual(changed.pins, [join(pins, 'Renamed.lnk')])
    assert.deepEqual(changed.shortcuts, [menuLink, ...changed.pins])
    assert.deepEqual(setupWindowsTaskbar('com.kunlong.test', 'Test', false), { pins: [], shortcuts: [] })
    assert.equal(shell.readShortcutLink(menuLink).icon, icon)
    assert.deepEqual(tasks.map(task => task.iconPath), [icon, icon])
    for (const dir of folders) {
      assert.deepEqual(readdirSync(dir).sort(), ['Other.lnk', 'Renamed.lnk'])
      const link = shell.readShortcutLink(join(dir, 'Renamed.lnk'))
      assert.equal(link.icon, icon)
      assert.equal(link.iconIndex, 0)
      for (const key of Object.keys(original) as (keyof typeof original)[]) assert.equal(link[key], original[key])
      assert.notEqual(shell.readShortcutLink(join(dir, 'Other.lnk')).icon, icon)
    }
    assert.equal(updateDesktopShortcuts(id, icon), 0)
    assert.equal(updatePinnedTaskbarShortcuts(id, icon), 0)
    verified.push(name)
  }
  // Search must also be notified when only the Start menu shortcut changed.
  assert.ok(shell.writeShortcutLink(menuLink, 'create', original))
  assert.deepEqual(setupWindowsTaskbar('com.kunlong.test', 'Test', false), {
    pins: [], shortcuts: [menuLink]
  })
  writeFileSync(join(__dirname, 'verified.txt'), verified.join(','))
  app.exit(0)
}).catch(error => {
  console.error(error)
  app.exit(1)
})
