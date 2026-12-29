# Roadmap

Rough, unpromised, and subject to change. Suggestions welcome via a
[feature request](https://github.com/Patonero/velocity/issues/new?template=feature_request.md).

## Near term

1. **winget / Scoop packages** - install and update from the command line
   ([#5](https://github.com/Patonero/velocity/issues/5))
2. **Easier to trust** - build attestations and fewer, larger releases
   ([#15](https://github.com/Patonero/velocity/issues/15))
3. **Promotion** - listings and community posts, after the items above
   ([#16](https://github.com/Patonero/velocity/issues/16))

## Later

- **Find installed emulators** - pick a folder and add several at once, if there
  is interest ([#21](https://github.com/Patonero/velocity/issues/21))
- **Emulator update checks** - only if users ask for it ([#17](https://github.com/Patonero/velocity/issues/17))
- **Code signing** - a signed app and installer ([#4](https://github.com/Patonero/velocity/issues/4))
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

The reasons behind these choices are in
[docs/competitor-research.md](docs/competitor-research.md).
