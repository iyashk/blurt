# dmgbuild settings for the install window. Run through scripts/package.sh.
# Icon positions must match the artwork drawn by scripts/make_dmg_background.swift.
import os.path

app = defines["app"]  # noqa: F821 - provided by dmgbuild (-D app=...)
name = os.path.basename(app)

format = "UDZO"
filesystem = "HFS+"
files = [app]
symlinks = {"Applications": "/Applications"}

icon = "Resources/AppIcon.icns"
background = "Resources/dmg-background.tiff"

default_view = "icon-view"
window_rect = ((240, 160), (660, 472))  # 440 pt of artwork + the title bar
show_toolbar = show_sidebar = show_status_bar = show_pathbar = show_tab_view = False
arrange_by = None
icon_size = 128
text_size = 13
icon_locations = {name: (165, 215), "Applications": (495, 215)}
