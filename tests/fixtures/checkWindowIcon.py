"""Check the icon pixels exported to X11, independently of Electron's JS API."""
import ctypes as c
import sys

lib = c.CDLL('libX11.so.6')
lib.XOpenDisplay.restype = c.c_void_p
display = c.c_void_p(lib.XOpenDisplay(None))
assert display.value, 'No X11 display'
atom = lib.XInternAtom(display, b'_NET_WM_ICON', False)
kind, fmt, count, remaining = c.c_ulong(), c.c_int(), c.c_ulong(), c.c_ulong()
pixels = c.POINTER(c.c_ulong)()
result = lib.XGetWindowProperty(display, int(sys.argv[1]), atom, 0, 4194304, False, 0,
                                c.byref(kind), c.byref(fmt), c.byref(count),
                                c.byref(remaining), c.byref(pixels))
assert result == 0 and fmt.value == 32 and count.value > 2, 'Missing window icon'
expected = sys.stdin.buffer.read()
width, height = pixels[0], pixels[1]
assert width * height + 2 <= count.value and len(expected) == width * height * 4, (width, height, len(expected))
# X11 stores ARGB. Electron's bitmap is premultiplied BGRA on little-endian machines.
opaque = [i for i in range(0, len(expected), 4 * 31) if expected[i + 3] == 255]
assert opaque and all((pixels[2 + i // 4] & 0xffffffff) == int.from_bytes(expected[i:i+4], 'little') for i in opaque)
