param(
  [ValidateSet('Check','Build','Launch')]
  [string]$Action = 'Check',
  [ValidateSet('Baseline','Kunlong')]
  [string]$Variant = 'Kunlong',
  [string]$Source = 'D:\chromium\src'
)

$ErrorActionPreference = 'Stop'
$version = '159.0.8154.113'
$patch = Join-Path $PSScriptRoot 'kunlong.patch'
$output = "out\KunlongTest$Variant"
$issues = [Collections.Generic.List[string]]::new()

function Invoke-CheckedTool([string]$Tool, [string[]]$Arguments) {
  & $Tool @Arguments
  if ($LASTEXITCODE -ne 0) { throw "$Tool failed with exit code $LASTEXITCODE" }
}

if ($Action -eq 'Launch') {
  $binary = Join-Path $Source "$output\chrome.exe"
  $stamp = Join-Path $Source "$output\kunlong-build.txt"
  if (!(Test-Path -LiteralPath $binary) -or !(Test-Path -LiteralPath $stamp) -or
      (Get-Content -LiteralPath $stamp -Raw).Trim() -ne "$Variant $version") {
    throw "Build $Variant $version before launching."
  }
  $profile = Join-Path $env:LOCALAPPDATA "KunlongPrototype\$Variant"
  # Interactive browser. Never reuse an installed browser's profile.
  Start-Process -FilePath $binary -ArgumentList @(
    ('--user-data-dir="{0}"' -f $profile),
    '--no-default-browser-check',
    'https://mail.google.com/mail/',
    'https://www.youtube.com/'
  )
  return
}

foreach ($tool in 'git','gn','autoninja','gclient') {
  if (!(Get-Command $tool -ErrorAction SilentlyContinue)) { $issues.Add("Missing from PATH: $tool") }
}
$vswhere = Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio\Installer\vswhere.exe'
if (!(Test-Path -LiteralPath $vswhere) -or
    !(& $vswhere -version '[18.0,)' -products '*' -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 Microsoft.VisualStudio.Component.VC.ATLMFC -property installationPath)) {
  $issues.Add('Visual Studio 2026 C++ and ATL/MFC components not detected.')
}
$kits = Get-ItemPropertyValue -Path 'HKLM:\SOFTWARE\Microsoft\Windows Kits\Installed Roots' -Name KitsRoot10 -ErrorAction SilentlyContinue
if (!$kits -or !(Test-Path -LiteralPath (Join-Path $kits 'Include\10.0.28000.0\um\Windows.h'))) {
  $issues.Add('Windows SDK 10.0.28000 headers not detected.')
}
if (!$kits -or !(Test-Path -LiteralPath (Join-Path $kits 'Debuggers\x64\cdb.exe'))) {
  $issues.Add('Windows SDK x64 Debugging Tools not detected.')
}
if (!(Test-Path -LiteralPath (Join-Path $Source 'chrome\VERSION'))) {
  $issues.Add("Missing Chromium $version checkout at $Source")
}
if ($issues.Count) {
  $issues | ForEach-Object { Write-Output $_ }
  throw 'Build prerequisites incomplete. No changes made.'
}

Push-Location -LiteralPath $Source
try {
  $actual = ((Get-Content -LiteralPath 'chrome\VERSION' | Where-Object {
    $_ -match '^(MAJOR|MINOR|BUILD|PATCH)='
  }) -replace '^[A-Z]+=','') -join '.'
  if ($actual -ne $version) { throw "Expected Chromium $version, found $actual" }
  $head = Invoke-CheckedTool git @('rev-parse','HEAD')
  $expected = Invoke-CheckedTool git @('rev-parse',"refs/tags/$version^{commit}")
  if ($head -ne $expected) { throw "Expected the official Chromium $version tag." }
  $dirty = Invoke-CheckedTool git @('status','--porcelain','--untracked-files=no')
  if ($dirty) { throw 'Use a clean, dedicated source checkout. Tracked changes detected.' }
  if ($Variant -eq 'Kunlong') {
    Invoke-CheckedTool git @('apply','--check',$patch)
  }
  Write-Output "Source check passed for $Variant at $head"
  if ($Action -eq 'Check') { return }

  $priorToolchain = $env:DEPOT_TOOLS_WIN_TOOLCHAIN
  $env:DEPOT_TOOLS_WIN_TOOLCHAIN = '0'
  $patched = $false
  try {
    if ($Variant -eq 'Kunlong') {
      Invoke-CheckedTool git @('apply',$patch)
      $patched = $true
    }
    $stamp = Join-Path $output 'kunlong-build.txt'
    if (Test-Path -LiteralPath $stamp) { Set-Content -LiteralPath $stamp -Value 'incomplete' }
    Invoke-CheckedTool gn @('gen',$output,'--args=is_debug=false symbol_level=0 is_component_build=false')
    Invoke-CheckedTool autoninja @('-C',$output,'-j','4','chrome')
    if (!(Test-Path -LiteralPath "$output\chrome.exe")) { throw 'Browser executable missing.' }
    Set-Content -LiteralPath $stamp -Value "$Variant $version" -Encoding ascii
  } finally {
    $env:DEPOT_TOOLS_WIN_TOOLCHAIN = $priorToolchain
    if ($patched) { Invoke-CheckedTool git @('apply','--reverse',$patch) }
  }
} finally {
  Pop-Location
}
