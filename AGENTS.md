# Agent and contributor guide

Velocity Launcher is an Electron + TypeScript app for Windows. It starts the
emulators a user already has. It is not a game library. See
[ROADMAP.md](ROADMAP.md) for what is out of scope.

## Commands

| Command | Use |
| --- | --- |
| `npm test` | Jest suite |
| `npm run build` | Compile with `tsc` to `dist/` |
| `npm run dev` | Build and start with devtools |
| `npm run electron` | Build and start |
| `npm run pack` | Unpacked build in `release/` |

Run `npm test` and `npm run build` before each commit. CI runs both.

A development run uses the real `%APPDATA%\velocity` data. Pass
`--user-data-dir=<temp folder>` to Electron for a test profile.

## Layout

```
src/
  main.ts            Main process: windows, IPC handlers, process launch
  preload.ts         The API exposed to the renderer
  renderer.ts        All UI logic. A plain script, see below
  storage.ts         Config file: validation, atomic save, backup, import / export
  security-utils.ts  Path, argument and URL checks. No Electron dependency
  emulator-finder.ts Finds known emulators in a folder the user picked
  icon-service.ts    Extracts icons with PowerShell
  sort-utils.ts      Tested copy of the renderer's sort comparator
  update-service.ts  Update check
  update-cache.ts    Cache for update-check results
  app-state.ts       Last launched version, classifyLaunch()
  splash.ts, splash-preload.ts
  types.ts           Shared interfaces
  tests/             Jest suites
renderer/            index.html, styles.css, splash screen
scripts/             release.mjs, extract-changelog.mjs
```

- `dist/` is `tsc` output. `release/` is electron-builder output. Keep them
  separate: the build packages `dist/**/*`, so a shared folder would package old
  installers into the app.
- User data is `velocity-launcher-config.json` in `app.getPath('userData')`.

## Rules

- Do not bypass or loosen a security check for convenience.
- Do not use `as any`. Fix the type.
- `renderer.ts` must not use `import` or `export`. It is loaded with a plain
  `<script>` tag, so the CommonJS output would stop the UI from starting.
- Put path, argument and URL checks in a module without an Electron dependency,
  and add tests with hostile input.
- Never commit secrets.
- Names: `PascalCase` types, `camelCase` functions, `kebab-case` HTML ids and CSS
  classes.
- Add a `CHANGELOG.md` entry for a user-facing change. See
  [VERSIONING.md](VERSIONING.md) for releases.

## Security architecture

Treat the renderer as untrusted. It has context isolation and no Node.js access.
Validate in the main process, also when the renderer already checked the value.

Known gaps. Do not copy these patterns:
- `updateEmulator` stores the paths that the renderer sends without validation.
- `process:launch-emulator` takes the path and arguments from the renderer, not
  from storage by id. `isValidExecutablePath` is the gate.

### Launching
`security-utils.ts`, used by `main.ts`
- `isValidExecutablePath` and `isValidWorkingDirectory` run before `spawn()`.
- `sanitizeArguments` splits on spaces, and double quotes group words. It drops
  blocked arguments and keeps at most 50. `findBlockedArgument` runs first, so the
  launch fails with a message instead.
- Known weakness, also in `isValidIconPath`: `path.normalize` resolves `..` in a rooted path before the
  `includes('..')` check. That check stops only relative paths. The existence,
  extension and file checks do the real work.

### Paths come from the main process
- **Open Folder** takes an emulator id. `resolveRevealPath` looks up the path. Do
  not add renderer-supplied paths to a `shell.*` call.
- **Find in a Folder** (`emulator-finder.ts`): main opens the dialog. The renderer
  adds results by index into the last search. The search has depth and entry
  limits, and skips links. Each system type in `KNOWN_EMULATORS` must exist in
  `#emulator-type-source` (tested).
- **Import / export**: main opens the dialogs and the confirmation. `parseImport`
  uses the same validation as `addEmulator` and assigns new ids. One bad entry
  rejects the file.

### Icons
`icon-service.ts`
- PowerShell gets its values as script parameters. Never build a command from
  strings.
- All extractions share one script file. Run them one at a time.
- `extractIcon` returns an existing icon for the id. Call `removeIcon` first when the
  executable changes.
- Extraction skips network paths, so an imported file cannot start an SMB
  connection.

### Renderer
- Escape user content with `escapeHtml()`, or use `textContent`. `escapeHtml` does
  not escape quotes, so set attributes through the DOM.
- The CSP is `script-src 'self'`. Inline handlers such as `onerror=` do not run.
- External links: only `https:` URLs on `EXTERNAL_URL_HOSTS` reach
  `shell.openExternal`. Add a host for a new link. Do not loosen the scheme check.
- `setupFileDrop` calls `preventDefault` on `dragover` and `drop`. Without it, the
  window navigates to the dropped file. A dropped path only fills the form.

## Settings

- The renderer sends its whole cached settings object. `savePreferences` keeps the
  stored emulators and validates the rest. Never save the renderer's emulator list,
  because it can be out of date.
- Only one instance runs per data folder. A development run exits if the installed
  app is open.
- Save only through `saveSettings()` in `storage.ts`. It writes a temporary file,
  keeps a `.bak`, then renames.
- A new setting needs a change in `types.ts`, the interface copy in `renderer.ts`,
  the defaults and `parseImport` in `storage.ts`, and `executeSettingsReset`.

## Renderer patterns

- Cards and rows share one set of delegated listeners per container
  (`bindItemContainer`). Do not add listeners per card.
- One menu (`#item-menu`) serves the `⋯` button and right-click.
- Cards and rows use a roving `tabindex`. `focusedEmulatorId` survives re-renders.
- Only the visible view is built (`renderEmulators`). Do not query the hidden view.
- Running state is the `is-running` / `is-launching` class, set by
  `setEmulatorButtonState` and applied again after each render.
- Copy icon paths from Heroicons v2. Do not draw icons by hand.

## Startup and updates

- The splash and main windows are created together. The splash is branding only.
  It must never wait for the update check or any network call.
- Updates download in the background and install on quit. The check starts about
  2 s after the main window shows, if `autoUpdateCheck` is on.
- Log `autoUpdater` errors. Show them only for a check or install that the user
  started.
- `NODE_ENV=development` turns updates off.
- `main.ts` keeps a permanent `error` listener on `autoUpdater`. Never call
  `removeAllListeners('error')`. `update-service.ts` removes only its own listeners.

## Tests

Tests are in `src/tests/`, one file per module. Write them with the change.

Jest uses `resetMocks: true`, so set mock implementations in each test.

Not covered: IPC and process launch in `main.ts`, and all DOM code in
`renderer.ts`. Check those in the running app.

`renderer.ts` cannot import, so it keeps private copies of these functions. The
tests cover the other copy, not the shipped one. Change both by hand:

| `renderer.ts` | Tested copy |
| --- | --- |
| `escapeHtml`, `isValidFilePath`, `sanitizeInput` | `escapeHtmlForDisplay`, `isValidDisplayPath`, `sanitizeDisplayInput` in `security-utils.ts` |
| `sortEmulators` comparator | `sort-utils.ts` |
