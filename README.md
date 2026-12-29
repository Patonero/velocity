<div align="center">

# Velocity Launcher

**A simple emulator launcher for Windows.** Add the emulators you already have
installed, then start any of them from one clean window.

[![Latest release](https://img.shields.io/github/v/release/Patonero/velocity?sort=semver)](https://github.com/Patonero/velocity/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Patonero/velocity/total)](https://github.com/Patonero/velocity/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/Patonero/velocity/ci.yml?branch=main&label=CI)](https://github.com/Patonero/velocity/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/github/license/Patonero/velocity)](LICENSE)

[![Download for Windows](https://img.shields.io/badge/⬇%20Download-Windows%20installer-2563eb?style=for-the-badge&logo=windows)](https://github.com/Patonero/velocity/releases/latest)

![Velocity Launcher - filtering the grid, switching to list view, and toggling the theme](docs/images/demo.gif)

</div>

## Is it for you?

Velocity Launcher starts **emulators**. It does not manage games or ROMs.

| You want | Use |
| --- | --- |
| One tidy window for the emulators you already have | **Velocity Launcher** |
| A game library with box art and metadata | [Playnite](https://playnite.link/) or [LaunchBox](https://www.launchbox-app.com/) |
| Emulators installed and set up for you | [EmuDeck](https://www.emudeck.com/) or [RetroBat](https://www.retrobat.org/) |
| Two or three emulators, one click away | Taskbar or Start menu pins are enough |

You point it at an emulator's `.exe`, with optional arguments and a working
directory. It pulls the icon and adds a tile. Free, open source, no account, no
telemetry.

## Features

- **Find in a Folder** - pick your emulator folder and add everything it recognizes at once
- **Any emulator** - anything with an executable, plus custom arguments and a working directory
- **Automatic icons** - extracted straight from the emulator's `.exe`
- **Search & sort** - filter instantly; sort by name, date added, last launched, launch count, or system type
- **Grid or list view** - with adjustable card density
- **Auto, light & dark themes** - follows your system by default
- **Export & import** - back up your emulators and settings, or move them to another PC
- **Automatic updates** - new versions download in the background and install when you restart the app
- **Keyboard friendly** - `/` or `Ctrl+K` to search, arrow keys to move between emulators, `Enter` to launch, plus screen-reader labels
- **Careful with input** - paths and arguments are validated, and launches never go through a shell

## Install

1. Download **`velocity-<version>-x64.exe`** from the
   [latest release](https://github.com/Patonero/velocity/releases/latest).
2. Run it. It installs per-user (no admin prompt), adds Start Menu and desktop
   shortcuts, and launches automatically.

> **"Windows protected your PC"?** The installer isn't code-signed yet, so
> SmartScreen may warn about an unknown publisher. Click **More info → Run anyway**.
> Code signing is on the [roadmap](ROADMAP.md). You can also
> [build it from source](#building-from-source).

To confirm that this repository built your download (releases after 1.7.0), use
the [GitHub CLI](https://cli.github.com/):

```bash
gh attestation verify velocity-<version>-x64.exe --repo Patonero/velocity
```

Requires Windows 10 or later. Config lives in `%APPDATA%\velocity\` and is created
on first launch.

To uninstall, use Windows **Settings → Apps**. Your config stays in
`%APPDATA%\velocity\`. Delete that folder to remove it.

## Adding emulators

**Several at once:** click **Add Emulator**, then **Find in a Folder**, and pick the
folder that holds your emulators. Tick the ones you want. It recognizes common
emulators by file name, and searches four folder levels down.

![Emulators found in a folder](docs/images/find-in-folder.png)

**One at a time:**

1. Click **Add Emulator**, or drag the emulator's `.exe` onto the window.
2. Fill in:
   - **Name** - e.g. "PlayStation 2"
   - **System Type** - type to filter the list
   - **Executable Path** - browse to the emulator's `.exe`
   - **Working Directory** *(optional)* - the emulator's own folder if you leave it blank
   - **Launch Arguments** *(optional)* - e.g. `--fullscreen`. Put double quotes around a path with spaces
3. Click **Add Emulator** to save.

![Searching for a system type](docs/images/add-emulator-dialog.png)

Then click any card or row to launch it. Hover a card (or focus it with the
keyboard) to show its `⋯` menu with **Edit**, **Open Folder**, and **Delete**
(Delete asks for confirmation). Right-click a card or row, or press `Shift+F10`, for **Launch**,
**Edit**, **Open Folder**, and **Delete**.

![List view](docs/images/list-view.png)

![Light theme](docs/images/light-theme.png)

## Configuration

| What | Where |
| --- | --- |
| Config | `%APPDATA%\velocity\velocity-launcher-config.json` |
| Config backup | `%APPDATA%\velocity\velocity-launcher-config.json.bak` (used if the config is damaged) |
| Icon cache | `%APPDATA%\velocity\icons\` |

To back up or move to another PC, use **Settings → General → Export** and
**Import**. Import replaces your current emulators and settings, and extracts the
icons again. Only import files that you trust. Advanced users can edit
the JSON directly - each emulator entry looks like:

```json
{
  "id": "unique-identifier",
  "name": "PlayStation 2",
  "executablePath": "C:\\Emulators\\PCSX2\\pcsx2-qt.exe",
  "workingDirectory": "C:\\Emulators\\PCSX2\\",
  "emulatorType": "PlayStation 2",
  "arguments": "--fullscreen",
  "dateAdded": "2024-01-01T00:00:00.000Z",
  "launchCount": 5,
  "lastLaunched": "2024-01-15T12:30:00.000Z"
}
```

## How updates work

The app checks GitHub for a newer release shortly after startup. If there is one,
it downloads in the background (delta patches when possible). Click **Restart**
when the app tells you the update is ready, or it installs when you close the app.
To turn this off, use **Settings → General → Automatic Updates**.

## Security

Velocity Launcher treats every emulator path, launch argument, and piece of typed text as
untrusted input:

- **Input & path validation** - traversal attempts, protocol injection, and
  control characters are rejected before anything is trusted
- **Safe process spawning** - arguments are sanitized and launches never go
  through a shell
- **Safe icon extraction** - parameterized PowerShell, no string interpolation
- **XSS protection** - HTML escaping plus a Content Security Policy in the renderer
- **Locked-down links** - only `https` links to the project's own pages can open in your browser
- **Tested** - the path/argument/storage validation logic has automated coverage,
  and CI runs the suite on every push

See [`AGENTS.md`](AGENTS.md) for the full security architecture, and
[SECURITY.md](SECURITY.md) to report a vulnerability.

## Building from source

```bash
git clone https://github.com/Patonero/velocity.git
cd velocity
npm install
npm run build        # compile TypeScript
npm run electron     # run the app
npm test             # run the Jest suite
npm run dist:win     # build the installer locally into release/
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the development workflow and
[VERSIONING.md](VERSIONING.md) for how releases are cut.

## Contributing

Contributions welcome - see [CONTRIBUTING.md](CONTRIBUTING.md). Good places to
start: bug reports, and emulators that **Find in a Folder** does not recognize
(`KNOWN_EMULATORS` in `src/emulator-finder.ts`). For a larger change, open an issue
first. Plans are in [ROADMAP.md](ROADMAP.md).

- 🐛 [Report a bug](https://github.com/Patonero/velocity/issues/new?template=bug_report.md)
- 💡 [Request a feature](https://github.com/Patonero/velocity/issues/new?template=feature_request.md)

## License

[MIT](LICENSE). Built with [Electron](https://www.electronjs.org/).

<div align="center">

**[⭐ Star this repo](https://github.com/Patonero/velocity)** if it's useful to you.

</div>
