import fs from 'node:fs'
import path from 'node:path'

export interface LinuxLaunchers {
  desktop: string
  applications: string
  executable: string
  project?: string
}

// Read only the executable and (for electron .) project arguments. Never run Exec.
function matchesLauncher(entry: string, { executable, project }: LinuxLaunchers): boolean {
  const command = /^Exec[ \t]*=[ \t]*(.*)$/m.exec(entry)?.[1]
  if (!command || !/^Type[ \t]*=[ \t]*Application[ \t]*$/m.test(entry)) return false
  const args = command.match(/^(?:"([^"]+)"|(\S+))(?:[ \t]+(?:"([^"]+)"|(\S+)))?/)
  const target = args?.[1] || args?.[2]
  if (!target || !path.isAbsolute(target)) return false
  if (project && (args?.[3] || args?.[4]) !== project) return false
  return target === executable || (path.basename(target) === 'kunlong' &&
    fs.existsSync(target) && fs.realpathSync(target) === fs.realpathSync(executable))
}

// Preserve the launcher ID, permissions, translated names and separate action icons.
// Never create a desktop shortcut or follow a symlink into /usr/share.
export function updateLinuxLaunchers(locations: LinuxLaunchers, icon: string): number {
  if (!path.isAbsolute(icon) || /[\r\n\\]/.test(icon) || !fs.existsSync(icon)) return 0
  let changed = 0
  for (const dir of new Set([locations.desktop, locations.applications])) {
    if (!path.isAbsolute(dir) || !fs.existsSync(dir)) continue
    let entries: fs.Dirent[]
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      continue
    }
    for (const item of entries) {
      if (!item.isFile() || !item.name.endsWith('.desktop')) continue
      const file = path.join(dir, item.name)
      try {
        const stat = fs.lstatSync(file)
        if (!stat.isFile() || stat.nlink !== 1 || stat.size > 256 * 1024) continue
        const source = fs.readFileSync(file, 'utf8')
        const sections = source.split(/(?=^\[)/m)
        const index = sections.findIndex(section => /^\[Desktop Entry\]\r?\n/.test(section))
        if (index < 0 || !matchesLauncher(sections[index], locations)) continue
        const entry = sections[index]
        const key = /^Icon[ \t]*=.*$/m
        const eol = entry.includes('\r\n') ? '\r\n' : '\n'
        sections[index] = key.test(entry)
          ? entry.replace(key, () => 'Icon=' + icon)
          : entry.replace(eol, () => eol + 'Icon=' + icon + eol)
        const updated = sections.join('')
        if (updated === source) continue
        const fd = fs.openSync(file, fs.constants.O_WRONLY | fs.constants.O_NOFOLLOW)
        try {
          const current = fs.fstatSync(fd)
          if (current.ino !== stat.ino || current.dev !== stat.dev || current.nlink !== 1 ||
              current.mtimeMs !== stat.mtimeMs) continue
          fs.writeFileSync(fd, updated)
          fs.ftruncateSync(fd, Buffer.byteLength(updated))
          changed++
        } finally {
          fs.closeSync(fd)
        }
      } catch (error) {
        console.warn('[AppIcon] Cannot update Linux launcher:', file, error)
      }
    }
  }
  return changed
}
