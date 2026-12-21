# Kunlong standalone browser prototype

This is a Windows source patch and build harness for the full Chromium browser. It uses native tabs and separate user profiles. It does not load Electron or import an existing browser profile. The prototype changes the application name and adds a Kunlong identifier to the browser's standard product string on every site. It retains Chromium's interface and icon.

## What has been verified

The patch applies to the three upstream source files at tag `159.0.8154.113` and reverses cleanly. The PowerShell prerequisite check was exercised on a machine missing the build tools. Compilation and Google sign-in remain unverified. No executable is bundled.

## Later build procedure

These commands are for a future build after installing the [Chromium Windows prerequisites](https://chromium.googlesource.com/chromium/src/+/main/docs/windows_build_instructions.md). Before using an account, review upstream security updates and refresh the pinned revision if necessary. The prototype has no automatic updates.

Use a dedicated depot_tools checkout at `D:\chromium\src` with the [release tag](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.113/) available locally, matching dependencies synced and hooks run. Pass `-Source` for another checkout. Keep enough free space for two output directories. Run from the Electron repository root in Windows PowerShell.

```powershell
.\standalone\kunlong.ps1 -Action Check
.\standalone\kunlong.ps1 -Action Build -Variant Baseline
.\standalone\kunlong.ps1 -Action Launch -Variant Baseline
```

Complete the baseline checks below and close the browser. If baseline sign-in fails, stop and record the public error text. If it succeeds, compare with the Kunlong build.

```powershell
.\standalone\kunlong.ps1 -Action Build -Variant Kunlong
.\standalone\kunlong.ps1 -Action Launch -Variant Kunlong
```

The build uses a clean tracked source tree. Do not edit it or run another build there concurrently. The Kunlong build reverses its patch in a finally block. After a hard interruption inspect `git diff` before resuming. Launch uses separate persistent folders under `%LOCALAPPDATA%\KunlongPrototype` for each variant. Close each browser before relaunching it.

## Acceptance checks

Use an authorized test account. Sign into the Gmail website manually and check that the inbox loads in this browser. Reload the YouTube tab and verify the expected account. Close every window and relaunch the same variant. Verify both sites retain the login when account policy allows. Confirm a private window is signed out, then sign out in the normal profile and check both sites again.

Record each result separately for both builds. A page load, successful compile, or account login in another browser does not establish that the Kunlong prototype works. See the [migration assessment](../docs/standalone-chromium-assessment.md) for the remaining interface and release work.
