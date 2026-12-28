# Assets Directory

Application icon files for Velocity Launcher.

- `icon.svg` - Vector source. Not packaged.
- `icon.ico` - Windows icon for the executable, installer, shortcuts, windows and taskbar.
  - Sizes: 16, 20, 24, 30, 32, 36, 40, 48, 60, 64, 72, 80, 96, 256.
  - 256 px is PNG-compressed. Smaller sizes are 32-bit BMP.
- `icon.png` - 512x512. Used by the splash screen, the About section and non-Windows windows.

## Changing the Icon

1. Edit `icon.svg`.
2. Render each size from the SVG. Do not downscale one bitmap.
3. Replace `icon.ico` and `icon.png`. Keep the filenames.
