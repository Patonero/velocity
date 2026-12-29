# Competitor research

Date: 2026-12-29. Star counts and versions change; check them again before use.

## Summary

- Playnite and LaunchBox are **indirect** competitors. They manage game libraries.
- The main alternative is doing nothing: Start menu folders, taskbar pins, or a
  general launcher such as Flow Launcher or PowerToys Command Palette.
- No established app does exactly the same job as Velocity Launcher.
- Clear demand for a launcher without a game library was **not** found. Do not
  claim that the app fills a proven gap.
- The most requested missing feature is updating emulators.

## Products

| Product | Relation | Notes |
| --- | --- | --- |
| [Playnite](https://playnite.link/) | Indirect, closest of the library managers | Free, MIT. [Software Tools](https://api.playnite.link/docs/manual/features/softwareLaunchSupport.html) starts any app without a game import, in Desktop mode |
| [LaunchBox](https://www.launchbox-app.com/) | Indirect | Free tier and paid licence. For collectors and TV setups. Can install emulators |
| [Wintainium](https://github.com/Ay1man2/Wintainium) | Adjacent, watch this one | GPL-3.0, created 2026-11-15, 35 stars. Installs, updates and starts emulators |
| [EmuDeck](https://www.emudeck.com/) for Windows | Adjacent | Installs and configures emulators, and adds Start menu links |
| [RetroBat](https://www.retrobat.org/) | Indirect | All-in-one, about 35,000 installer downloads of 8.4.1. Hides the emulators |
| [ES-DE](https://es-de.org/), [Pegasus](https://pegasus-frontend.org/) | Indirect | Game frontends |
| [Simple Launcher](https://github.com/purelogiccode/SimpleLauncher) | Indirect, strong | GPL-3.0, since 2023, 279 stars. See below |

### Simple Launcher

Checked from its README and [comparison page](https://github.com/purelogiccode/SimpleLauncher/blob/master/docs/comparison.md).
It was not installed.

- It organizes and starts games. Velocity Launcher starts emulators.
- It can download and set up emulators. It has cover art, RetroAchievements and
  controller support, and runs on Windows, Linux and macOS.
- It is the better choice for someone who wants to pick a game and play it.
- Its README, FAQ, quickstart and comparison page do not describe opening an
  emulator without a game.
- Its comparison page covers LaunchBox, ES-DE, RetroBat and Playnite. It does
  not mention Velocity Launcher.

Ideas from it:

- A comparison that says where other apps are stronger. The README has a short one.
- Import from other launchers. A smaller version for this app is to find
  emulators in a folder ([#21](https://github.com/Patonero/velocity/issues/21)). No user has asked for it yet.

## Honest position

Velocity Launcher is a free, open source, single place to start the emulators
you already have, with no library to set up. It adds launch arguments, sorting,
running state, and export / import. It adds little for someone who is happy
with pinned shortcuts.

## Limits of this research

- Reddit and GBAtemp could not be read. The demand evidence is thin and partly old.
- No competitor was installed or measured.
- Velocity Launcher itself: about 94 MB of private memory with 10 emulators, and
  0.6 s from start to a ready window (1.7 s on the first run). One PC, 4 runs,
  unpacked build. Do not compare these numbers with other apps until both are
  measured the same way.
- User counts were not available for most products.

## Follow-up

Issues [#14](https://github.com/Patonero/velocity/issues/14), [#15](https://github.com/Patonero/velocity/issues/15), [#16](https://github.com/Patonero/velocity/issues/16) and [#17](https://github.com/Patonero/velocity/issues/17).
