import { execFile } from 'node:child_process'
import path from 'node:path'

// Electron updates the .lnk but doesn't expose the Shell's system image list.
// Resolve each shortcut's current image index without changing the link.
const notifyShell = String.raw`
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class KunlongPin {
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)]
  struct FileInfo {
    public IntPtr icon;
    public int index;
    public uint attributes;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst=260)] public string name;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst=80)] public string type;
  }
  [DllImport("shell32.dll", CharSet=CharSet.Unicode)]
  static extern IntPtr SHGetFileInfo(string file, uint attributes, ref FileInfo info, uint size, uint flags);
  [DllImport("shell32.dll", CharSet=CharSet.Unicode)]
  static extern void SHUpdateImage(string file, int index, uint flags, int image);
  [DllImport("shell32.dll", CharSet=CharSet.Unicode)]
  public static extern void SHChangeNotify(int change, uint flags, string file, IntPtr extra);
  public static void Refresh(string file) {
    FileInfo source = new FileInfo(), image = new FileInfo();
    uint size = (uint)Marshal.SizeOf(source);
    // SHGFI_ICONLOCATION and SHGFI_SYSICONINDEX
    if (SHGetFileInfo(file, 0, ref source, size, 0x1000) != IntPtr.Zero &&
        SHGetFileInfo(file, 0, ref image, size, 0x4000) != IntPtr.Zero &&
        !String.IsNullOrEmpty(source.name) && image.index > 0)
      SHUpdateImage(source.name, source.index, 0, image.index);
    SHChangeNotify(0x2000, 0x1005, file, IntPtr.Zero); // UPDATEITEM, PATHW | FLUSH
  }
}
'@
foreach ($pin in (ConvertFrom-Json $env:KUNLONG_ICON_LINKS)) {
  [KunlongPin]::Refresh($pin)
}
[KunlongPin]::SHChangeNotify(0x08000000, 0x1000, $null, [IntPtr]::Zero)
`

export function refreshShortcutImages(shortcuts: string[]): void {
  const system = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32')
  const powershell = path.join(system, 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  // Keep shortcut names out of the command, including quotes and shell characters.
  execFile(powershell, ['-NoProfile', '-NonInteractive', '-Command', notifyShell], {
    windowsHide: true, timeout: 10000,
    env: { ...process.env, KUNLONG_ICON_LINKS: JSON.stringify(shortcuts) }
  }, error => {
    if (error) console.warn('[Windows Taskbar] Shortcut image notification failed:', error.code)
    execFile(path.join(system, 'ie4uinit.exe'), ['-show'], { windowsHide: true }, () => {})
  })
}
