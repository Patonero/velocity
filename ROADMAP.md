# Roadmap

Rough, unpromised, and subject to change. Suggestions welcome via a
[feature request](https://github.com/Patonero/velocity/issues/new?template=feature_request.md).

## Near term

1. **Supported Electron version** - current security fixes ([#1](https://github.com/Patonero/velocity/issues/1))
2. **Config protection** - atomic writes, a backup, and recovery from a
   damaged file ([#2](https://github.com/Patonero/velocity/issues/2))
3. **Launch error handling** - show a message when an emulator fails to
   start ([#3](https://github.com/Patonero/velocity/issues/3))
4. **Code signing** - a signed app and installer ([#4](https://github.com/Patonero/velocity/issues/4))
5. **winget / Scoop packages** - install and update from the command line
   ([#5](https://github.com/Patonero/velocity/issues/5))

## Later

- **Import / export** - move emulators and settings between PCs
  ([#6](https://github.com/Patonero/velocity/issues/6))
- **macOS / Linux builds** - only if there is demand. The blockers are
  platform-specific icon extraction, path validation, and process launching
  ([#7](https://github.com/Patonero/velocity/issues/7))

## Not planned

- **Game library scraping / box art / metadata** - Velocity launches emulators,
  it isn't a front-end for your ROM collection. Use Playnite or LaunchBox
  if that's what you want.
- **Theme editor / custom CSS** - it conflicts with the minimal design, and
  imported CSS adds a security risk.
- **Nightly or pre-release channel** - there are not enough testers to justify it.
