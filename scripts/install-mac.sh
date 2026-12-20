#!/bin/bash
# One-line macOS installer for Kunlong Browser.
# Downloads the latest GitHub Release .dmg for Apple Silicon or Intel, installs it into
# /Applications (or ~/Applications if /Applications is not writable), clears any quarantine
# attribute, and opens Kunlong without Gatekeeper prompts.
set -euo pipefail

REPO="arzurlab/kunlong-browser"
APP_NAME="Kunlong.app"

if [ "$(uname -s)" != "Darwin" ]; then
  echo "Error: This installer is for macOS only." >&2
  exit 1
fi

arch_raw="$(uname -m)"
if [ "$arch_raw" = "x86_64" ] && [ "$(sysctl -in sysctl.proc_translated 2>/dev/null || echo 0)" = "1" ]; then
  arch_raw="arm64"
fi

case "$arch_raw" in
  arm64) ARCH="arm64" ;;
  x86_64) ARCH="x64" ;;
  *)
    echo "Error: Unsupported Mac architecture: $arch_raw" >&2
    exit 1
    ;;
esac

echo "Checking Kunlong release..."
if [ -n "${1:-}" ]; then
  tag="$1"
  [[ "$tag" == v* ]] || tag="v${tag}"
else
  latest_url="$(curl -fsSLI -o /dev/null -w '%{url_effective}' "https://github.com/${REPO}/releases/latest")"
  tag="${latest_url##*/}"
fi
version="${tag#v}"

if [ -z "$tag" ] || [ "$tag" = "latest" ]; then
  echo "Error: Could not resolve release tag" >&2
  exit 1
fi

dmg_name="kunlong-${version}-${ARCH}.dmg"
dmg_url="https://github.com/${REPO}/releases/download/${tag}/${dmg_name}"

tmpdir="$(mktemp -d)"
mnt="${tmpdir}/mnt"
dmg_path="${tmpdir}/${dmg_name}"
mkdir -p "$mnt"

cleanup() {
  hdiutil detach "$mnt" -quiet 2>/dev/null || true
  rm -rf "$tmpdir"
}
trap cleanup EXIT

echo "Downloading ${dmg_name} (${tag})..."
curl -fL --progress-bar "$dmg_url" -o "$dmg_path"

echo "Mounting ${dmg_name}..."
hdiutil attach "$dmg_path" -nobrowse -readonly -mountpoint "$mnt" >/dev/null

src_app="${mnt}/${APP_NAME}"
if [ ! -d "$src_app" ]; then
  echo "Error: ${APP_NAME} not found inside ${dmg_name}" >&2
  exit 1
fi

dest_dir="/Applications"
if [ ! -w "$dest_dir" ]; then
  dest_dir="${HOME}/Applications"
  mkdir -p "$dest_dir"
fi
dest_app="${dest_dir}/${APP_NAME}"

echo "Installing to ${dest_app}..."
if [ -d "$dest_app" ]; then
  rm -rf "$dest_app"
fi
ditto "$src_app" "$dest_app"

# Clear quarantine so macOS opens the ad-hoc signed build cleanly on first launch
xattr -cr "$dest_app" 2>/dev/null || true
codesign --verify --deep --strict "$dest_app" >/dev/null 2>&1 || true

hdiutil detach "$mnt" -quiet 2>/dev/null || true

echo "Kunlong ${tag} installed to ${dest_app}."
open "$dest_app"
