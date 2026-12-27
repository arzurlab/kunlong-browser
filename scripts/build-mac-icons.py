#!/usr/bin/env python3
"""
Generate OS-fitted app icons from the full-bleed source icons.

- macOS (Apple HIG, Big Sur through Sequoia/Tahoe):
    Canvas 1024x1024 (or 512x512 for Dock PNGs), icon body occupies 824/1024 (80.47%)
    centered inside the canvas with 100/1024 (9.77%) transparent padding on all sides,
    plus a subtle downward drop shadow matching Finder, Safari, Notes, and Mail.
    Outputs:
      - build/icon.icns (16, 32, 64, 128, 256, 512, 1024)
      - resources/app-icons/mac/<name>.png (512x512 for live app.dock.setIcon)

- Windows:
    Leaves build/icon.ico, resources/icon.ico, resources/app-icons/*.ico, and
    build/appx/*.png untouched (full-bleed / Store safe-zone spec).

- Linux:
    Leaves build/icons/*.png sized cleanly with a balanced 4% per-side optical margin
    (92% body on 512x512..64x64, full crispness at <=48px) when --linux is passed.
"""

from __future__ import annotations

import argparse
import io
import os
import struct
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent

# Apple HIG: 824x824 rounded-square body centered in a 1024x1024 canvas
MAC_BODY_RATIO = 824 / 1024  # 0.8046875 -> 100px margin on 1024, 50px on 512


def trim_to_visible(img: Image.Image, alpha_threshold: int = 16) -> Image.Image:
    """Crop transparent margins around the icon body so scaling is exact and uniform."""
    rgba = img.convert("RGBA")
    mask = rgba.getchannel("A").point(lambda a: 255 if a > alpha_threshold else 0)
    bbox = mask.getbbox()
    if not bbox:
        return rgba
    return rgba.crop(bbox)


def make_macos_icon(src_img: Image.Image, canvas_size: int) -> Image.Image:
    """
    Place the icon body centered on a transparent canvas using Apple's 824/1024 grid,
    with a subtle downward drop shadow at larger sizes (>= 32px).
    """
    body_img = trim_to_visible(src_img)
    body_size = round(canvas_size * MAC_BODY_RATIO)

    # Fit inside body_size x body_size preserving aspect ratio
    bw, bh = body_img.size
    scale = min(body_size / bw, body_size / bh)
    target_w = max(1, round(bw * scale))
    target_h = max(1, round(bh * scale))
    resized = body_img.resize((target_w, target_h), Image.Resampling.LANCZOS)

    x = (canvas_size - target_w) // 2
    y = (canvas_size - target_h) // 2

    canvas = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))

    # Subtle Apple HIG-style drop shadow for sizes where shadow renders cleanly
    if canvas_size >= 64:
        alpha = resized.getchannel("A")
        shadow_blur = max(1.0, canvas_size * (12.0 / 1024.0))
        shadow_offset_y = max(1, round(canvas_size * (10.0 / 1024.0)))
        shadow_opacity = 0.28

        shadow_alpha = alpha.point(lambda a: round(a * shadow_opacity))
        shadow_layer = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
        shadow_shape = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 255))
        shadow_shape.putalpha(shadow_alpha)
        shadow_layer.paste(shadow_shape, (x, y + shadow_offset_y))
        shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=shadow_blur))
        canvas.alpha_composite(shadow_layer)

    canvas.alpha_composite(resized, (x, y))
    return canvas


def build_icns(src_1024: Path, out_icns: Path) -> None:
    """Build a PNG-encoded Apple .icns file containing all standard icon sizes."""
    # (OSType, pixel size)
    entries = [
        (b"icp4", 16),
        (b"icp5", 32),
        (b"icp6", 64),
        (b"ic07", 128),
        (b"ic08", 256),
        (b"ic09", 512),
        (b"ic10", 1024),
    ]

    with Image.open(src_1024) as src:
        chunks = []
        for ostype, size in entries:
            if size == 16:
                # At 16px, full-canvas keeps the K crisp and legible in Finder lists/menus
                body = trim_to_visible(src)
                frame = body.resize((16, 16), Image.Resampling.LANCZOS)
            else:
                frame = make_macos_icon(src, size)

            buf = io.BytesIO()
            frame.save(buf, format="PNG", optimize=True)
            png_bytes = buf.getvalue()
            chunk_len = 8 + len(png_bytes)
            chunks.append(struct.pack(">4sI", ostype, chunk_len) + png_bytes)

    body = b"".join(chunks)
    total_len = 8 + len(body)
    out_icns.write_bytes(struct.pack(">4sI", b"icns", total_len) + body)
    print(f"Wrote {out_icns.relative_to(ROOT)} ({total_len:,} bytes)")


def build_mac_dock_pngs(app_icons_dir: Path, out_dir: Path, size: int = 512) -> None:
    """Generate 512x512 macOS HIG-padded PNGs for every selectable app icon."""
    out_dir.mkdir(parents=True, exist_ok=True)
    for src_path in sorted(app_icons_dir.glob("*.png")):
        with Image.open(src_path) as src:
            mac_img = make_macos_icon(src, size)
            dst_path = out_dir / src_path.name
            mac_img.save(dst_path, format="PNG", optimize=True)
            print(f"Wrote {dst_path.relative_to(ROOT)} ({size}x{size})")


def build_linux_icons(src_1024: Path, out_dir: Path) -> None:
    """
    Generate Linux hicolor icons with a modest optical margin (92% body on >= 64px,
    full crispness at <= 48px) so rounded-square icons sit naturally beside circular
    and padded icons in GNOME/Ubuntu Dock and KDE Plasma.
    """
    out_dir.mkdir(parents=True, exist_ok=True)
    sizes = [16, 24, 32, 48, 64, 128, 256, 512]
    with Image.open(src_1024) as src:
        body = trim_to_visible(src)
        for size in sizes:
            if size <= 48:
                canvas = body.resize((size, size), Image.Resampling.LANCZOS)
            else:
                target = round(size * 0.92)
                offset = (size - target) // 2
                canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
                resized = body.resize((target, target), Image.Resampling.LANCZOS)
                canvas.alpha_composite(resized, (offset, offset))
            dst = out_dir / f"{size}x{size}.png"
            canvas.save(dst, format="PNG", optimize=True)
            print(f"Wrote {dst.relative_to(ROOT)} ({size}x{size})")


def main() -> None:
    parser = argparse.ArgumentParser(description="Build macOS (and optional Linux) fitted app icons.")
    parser.add_argument("--linux", action="store_true", help="Also regenerate build/icons/*.png with optical margin.")
    args = parser.parse_args()

    build_icns(ROOT / "build" / "icon.png", ROOT / "build" / "icon.icns")
    build_mac_dock_pngs(ROOT / "resources" / "app-icons", ROOT / "resources" / "app-icons" / "mac", size=512)
    if args.linux:
        build_linux_icons(ROOT / "build" / "icon.png", ROOT / "build" / "icons")


if __name__ == "__main__":
    main()
