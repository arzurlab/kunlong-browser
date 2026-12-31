"""Verify that Linux GIO resolves each desktop entry to the selected icon file."""
import ctypes as c
import os
import sys

gio = c.CDLL('libgio-2.0.so.0')
gio.g_desktop_app_info_new_from_filename.restype = c.c_void_p
gio.g_app_info_get_icon.restype = c.c_void_p
gio.g_icon_to_string.restype = c.c_char_p
for file in sys.argv[2:]:
    info = gio.g_desktop_app_info_new_from_filename(os.fsencode(file))
    assert info, file
    icon = gio.g_app_info_get_icon(c.c_void_p(info))
    assert icon and gio.g_icon_to_string(c.c_void_p(icon)) == os.fsencode(sys.argv[1]), file
