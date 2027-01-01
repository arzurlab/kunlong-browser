import { app } from 'electron'
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'
import { DEFAULT_APP_ICON, type AppIconId } from '../../shared/appIcons'
import { resolveMacAppBundlePath } from '../essentials/macUpdater'
import { getMacDockIconPath } from '../resources'

const run = promisify(execFile)

// Finder custom icons live outside Contents. Leave the signed resources, Dock
// preferences and alias files alone. Paths are argv values, never script source.
const setFinderIcon = `
use framework "Foundation"
use framework "AppKit"
on run argv
  set bundlePath to item 1 of argv
  set imagePath to item 2 of argv
  set workspace to current application's NSWorkspace's sharedWorkspace()
  set iconImage to missing value
  if imagePath is not "" then
    set iconImage to current application's NSImage's alloc()'s initWithContentsOfFile:imagePath
    if iconImage is missing value then error "Unable to load the selected icon"
  end if
  set didChange to workspace's setIcon:iconImage forFile:bundlePath options:0
  if not (didChange as boolean) then error "Cannot set the Finder icon"
  workspace's noteFileSystemChanged:bundlePath
end run
`

let pending = Promise.resolve()
let revision = 0

/** Serialize Finder writes so a slower, earlier selection cannot win. */
export function syncMacFinderIcon(id: AppIconId, startup = false): Promise<void> {
  if (process.platform !== 'darwin' || process.mas) return Promise.resolve()
  const request = ++revision
  const update = pending.then(async () => {
    if (request !== revision) return
    const bundle = resolveMacAppBundlePath(process.execPath)
    if (!bundle || bundle.includes('/AppTranslocation/')) {
      throw new Error('Kunlong does not have a writable application bundle')
    }
    // Never customize a shared Electron installation used by other projects.
    if (!app.isPackaged && bundle !== path.join(app.getAppPath(), 'node_modules/electron/dist/Electron.app')) {
      return
    }
    // Only the packaged bundle embeds Bright. The project-local dev bundle
    // embeds Electron's logo, so it needs a custom icon even for Bright.
    const reset = app.isPackaged && id === DEFAULT_APP_ICON
    const customIcon = path.join(bundle, 'Icon\r')
    // A new installation or an update can replace the bundle. Restore a saved
    // alternate icon once, without rewriting Finder metadata on every launch.
    if (startup && (id === DEFAULT_APP_ICON || fs.existsSync(customIcon))) return
    if (reset && !fs.existsSync(customIcon)) return
    const image = reset ? '' : getMacDockIconPath(id)
    if (image === null) throw new Error('Missing macOS app icon')
    await run('/usr/bin/osascript', ['-e', setFinderIcon, bundle, image], { timeout: 10000 })
  })
  pending = update.catch(() => {})
  return update
}
