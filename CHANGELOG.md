# Changelog

All notable changes to Velocity Launcher are documented here.
Format loosely follows [Keep a Changelog](https://keepachangelog.com/).

## [1.8.1] - 2026-12-29

### Fixed
- A settings change can no longer remove an emulator that you just added. Only
  one copy of the app runs at a time.
- Launch arguments: double quotes keep a path with spaces together, and
  `( ) [ ] &` are allowed. A blocked argument now shows a message. Before, it was
  removed without one.
- A double click on Add no longer adds an emulator twice.
- A rejected edit shows an error and keeps the dialog open.
- The icon updates when you change an emulator's executable. Icons also work for
  folders with brackets in the name.
- Escape in the System Type list closes only the list.
- The sort order applies after you add or launch an emulator.
- Settings controls have names for screen readers.

### Changed
- If the working directory is blank, the emulator starts in its own folder.
  Before, it started in the folder of Velocity Launcher. If an emulator looks
  reset, its data may be in the old folder.

## [1.8.0] - 2026-12-29

### Added
- Find in a Folder. Pick a folder, tick the emulators you want, and add them
  all at once. It is in the Add Emulator dialog and on the empty screen. It
  recognizes common emulators by file name and fills in the name, system type
  and icon.
- Release installers now have a GitHub build attestation, so you can check
  that a download was built from this repository.

## [1.7.0] - 2026-12-29

### Added
- Export and Import in Settings > General. Export saves your emulators and
  settings to one file. Import replaces the current emulators and settings
  after a confirmation, and extracts the icons again.
- Import checks every entry. If one is invalid, the file is rejected and
  nothing changes.

## [1.6.2] - 2026-12-28

### Fixed
- A damaged config file no longer erases the emulator list. The app keeps a
  backup of the previous save and restores it. The damaged file is kept.
- Config saves are atomic, so a crash during a save cannot damage the file.
- An emulator that requires administrator rights now shows an error when
  Windows blocks it. Before, there was no message and the launch was counted.

### Changed
- File dialogs open in the Downloads folder by default.
- The installer is larger (about 122 MB) because of the newer Electron version.

### Security
- Updated Electron from 37 to 45, which receives current Chromium security
  fixes. Updated the auto-updater and its dependencies.

## [1.6.1] - 2026-12-28

### Changed
- New app icon: a D-pad with a launch arrow. It replaces the old icon in the
  app, installer, shortcuts, taskbar, and Settings > About.
- The Windows icon now has 14 sizes (16 to 256 px), so it stays sharp at
  125%, 150%, and 200% display scaling.
- The splash screen shows the app icon instead of a generic gamepad.

## [1.6.0] - 2026-12-28

### Changed
- New minimal look: neutral charcoal surfaces (and a matching neutral light
  theme), a monochrome accent, and no glow. System labels are plain text
  instead of bordered pills.
- One compact toolbar row. The in-window "Velocity Launcher" heading is
  gone (the title bar already shows it), and "Add Emulator" is now a
  secondary button so the library is the focus.
- Cards are compact tiles: click anywhere to launch. The play button,
  footer, and launch-count / last-launched text are removed. Launch
  tracking still runs, so sorting by "Last Used" and "Launch Count" works
  as before.
- Every icon sits in the same fixed-size frame, so icons with and without
  their own background line up.
- The subtitle under each name is now the emulator's executable name (full
  path on hover), and it is hidden when it only repeats the name.
- List view has three columns: Name, Emulator, and actions. Stats and
  Last Used columns are removed. Launch and `⋯` appear on row hover/focus.
- Edit and Delete moved from always-visible buttons into a `⋯` menu that
  appears on hover or keyboard focus. The menu also has Open Folder.
- Add/Edit, Settings, Delete-confirmation, and Update dialogs use the same
  compact layout as the main window: 32px controls, smaller headings, no
  nested boxes, and action buttons that stay visible while the form
  scrolls. Working Directory and Launch Arguments are stacked instead of
  side by side.
- About tab shows the app icon and has a flat layout.
- Thin neutral scrollbars replace the default bright ones.
- The theme button switches between light and dark. "Auto" is still in
  Settings. Before, the button also cycled through "Auto", which often
  looked like a no-op.
- The empty state is one line and an Add button, without the onboarding
  steps.
- Only the visible view (grid or list) is built, and running status is
  checked with one call per render instead of one per emulator.

### Added
- Right-click menu on cards and rows: Launch, Edit, Open Folder, Delete.
  "Open Folder" shows the emulator's executable in File Explorer.
- Keyboard shortcuts: `/` or `Ctrl+K` focuses search, `Esc` closes the
  menu or clears search, arrow keys move between emulators, `Enter`
  launches, `Shift+F10` / the Menu key opens the item menu.
- The list view now shows when an emulator is running, like the grid.
- Drag an emulator's `.exe` onto the window to open the Add dialog with
  the path filled in.
- Toast messages are announced by screen readers.

### Fixed
- Broken icon files now fall back to the controller icon. The old inline
  `onerror` fallback was blocked by the Content Security Policy.
- Clicking an emulator again while it was still launching could start a
  second copy.
- Turning off "Launch Tracking" in Settings had no effect. Launches are
  no longer counted while it is off.

### Security
- External links open only for `https` URLs on the app's own hosts
  (GitHub, Ko-fi). Before, any URL the page passed was handed to the OS.

## [1.5.7] - 2026-09-10

### Fixed
- The settings cog from 1.5.6 had lopsided teeth (its path was
  approximated by hand). Replaced with the exact Heroicons `cog-6-tooth`
  geometry.

## [1.5.6] - 2026-09-10

### Fixed
- The settings icon (header and the Settings modal's "General" tab) was a
  circle with straight radial spokes — nearly indistinguishable from the
  sun theme icon beside it. It's now a proper cog.

### Changed
- "Check for Updates" setting relabelled "Automatic Updates" with copy
  that matches the background-download behaviour introduced in 1.5.5.

## [1.5.5] - 2026-09-10

### Changed
- The splash screen no longer blocks launch on an update check. It's now
  pure branding shown while the main window loads, and the app opens as
  soon as it's ready instead of after a network round-trip to GitHub.
- Updates are fully background: any update downloads silently, then a
  toast ("Update ready — restart to apply") appears in the app with a
  Restart button. Nothing interrupts you mid-use.
- After a silent update, the app shows a brief "Updated to vX.Y.Z" toast
  on next launch instead of the version changing with no acknowledgement.

### Fixed
- Removed the "Update failed" flash that could appear on the splash right
  before the app opened. It was caused by an update check with no update
  available spuriously kicking off a download, which errored. Failed
  background update checks/downloads are now silent — they retry on the
  next launch.

## [1.5.4] - 2026-09-10

### Fixed
- Task Manager now shows the app and its helper processes as "Velocity
  Launcher" instead of the full "A modern, secure emulator launcher for
  Windows" description. The Windows executable's `FileDescription` (which
  Task Manager uses as the process name, and which every Electron child
  process inherits) is now set explicitly rather than derived from the
  npm package description.

## [1.5.3] - 2026-09-10

### Fixed
- Taskbar icon of the running app is no longer clipped/distorted. The
  window icon now uses a square, multi-resolution `.ico` on Windows
  (was a non-square 355x338 PNG that Windows squashed into the square
  taskbar slot); the source icon art is now a proper 512x512 square.
- The window icon file is now actually bundled into the installed app
  (`assets/` was only copied to `resources/`, so the packaged build
  silently fell back to the executable icon).

### Changed
- App now sets an explicit AppUserModelID (`com.velocity.launcher`) so
  Windows associates the running window with the pinned/Start-Menu
  shortcut (shared taskbar button, consistent icon).

## [1.5.2] - 2026-09-09

Maintenance release - no user-facing feature changes.

### Changed
- Release pipeline reworked: releases are now cut from a `vX.Y.Z` git tag
  and published as a single, normal GitHub Release (previously every push
  to `main` created a per-commit pre-release, which broke auto-update
  resolution). Auto-update behaviour for end users is unchanged.
- Project documentation consolidated and corrected (README install steps,
  contributing guide, changelog); stale docs removed.

### Added
- Test coverage for the emulator sort comparator.

## [1.5.1] - 2026-09-09

### Changed
- Auto-updates are now fully silent (Discord/Slack-style): the installer
  runs with no wizard and no clicks, then the app relaunches itself
  automatically

## [1.5.0] - 2026-09-08

### Added
- Searchable System Type combobox in Add/Edit Emulator, replacing the
  50+ option dropdown (type to filter, arrow keys + Enter, click, Escape
  reverts cleanly)
- Full keyboard accessibility pass: modals trap Tab focus and restore it
  on close, confirmation dialogs default focus to Cancel, `aria-label`s
  on every icon-only control
- Jest test suite covering the security-critical validation logic
  (path/argument validation, storage validation, PowerShell invocation,
  update caching) plus CI now runs it on every push before packaging a
  release

### Fixed
- Native `alert()` popups replaced with the in-app toast notifications
  used everywhere else
- The Add/Edit Emulator modal no longer discards a filled-out form on a
  stray backdrop click
- `Escape` now closes whichever modal is open

## [1.4.0] - 2026-09-08

### Changed
- Full UI redesign to a flatter "clean utility" look: single accent
  color, no gradients or glass blur, inline SVG icons throughout
  (replacing emoji), redesigned splash screen
- Grid card size and description visibility are now actually
  configurable (they existed in settings but did nothing before)

### Added
- Search/filter box for the emulator list

## [1.3.1] - 2025-08-28
### Added
- Toast notification system
- Settings for auto-update behavior and launch tracking

## [1.3.0] - 2025-08-04
### Added
- Settings modal with theme and default view mode options

## [1.2.3] - 2025-08-04
### Fixed
- Installer language/locale format corrections
### Changed
- Electron build process improvements (caching, packaging commands)

## [1.2.2] - 2025-08-04
### Added
- Delta patch support for smaller update downloads
- Improved splash screen update messaging

## [1.2.1] - 2025-08-04
### Added
- Update check caching and optimized startup checks

## [1.2.0] - 2025-08-04
### Added
- Splash screen with update-check/download flow and version display

## [1.1.0] - 2025-08-03
### Added
- Automatic update system with in-app notifications
- Hot-reload support for development

## Earlier
Initial implementation: emulator management (add/edit/delete/launch),
automatic icon extraction, theme support (auto/light/dark), security
validation for paths/arguments/input, and the security-hardened
Electron configuration this project is built around.
