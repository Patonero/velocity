// Finds known emulators in a folder the user picked. No Electron dependency,
// so it can be unit tested directly.

import * as fs from "fs";
import * as path from "path";
import { FoundEmulator } from "./types";

// [executable name, display name, system type]. The type must be an option
// value of #emulator-type-source in renderer/index.html (checked by a test).
export const KNOWN_EMULATORS: ReadonlyArray<readonly [RegExp, string, string]> = [
  [/^retroarch\.exe$/i, "RetroArch", "RetroArch"],
  [/^emuhawk\.exe$/i, "BizHawk", "Multi-System"],
  [/^ares\.exe$/i, "ares", "Multi-System"],
  [/^mesen\.exe$/i, "Mesen", "Multi-System"],
  [/^fbneo(64)?\.exe$/i, "FinalBurn Neo", "Multi-System"],
  [/^mame(64)?\.exe$/i, "MAME", "MAME"],
  [/^duckstation-qt.*\.exe$/i, "DuckStation", "PlayStation 1"],
  [/^epsxe\.exe$/i, "ePSXe", "PlayStation 1"],
  [/^pcsx2(-qt)?(x64)?(-avx2|-sse4)?\.exe$/i, "PCSX2", "PlayStation 2"],
  [/^rpcs3\.exe$/i, "RPCS3", "PlayStation 3"],
  [/^ppsspp(windows|qt)?(64|arm64)?\.exe$/i, "PPSSPP", "PlayStation Portable"],
  [/^vita3k\.exe$/i, "Vita3K", "PlayStation Vita"],
  [/^fceux(64)?\.exe$/i, "FCEUX", "Nintendo Entertainment System"],
  [/^nestopia\.exe$/i, "Nestopia", "Nintendo Entertainment System"],
  [/^snes9x(-x64)?\.exe$/i, "Snes9x", "Super Nintendo"],
  [/^bsnes\.exe$/i, "bsnes", "Super Nintendo"],
  [/^project64(kse)?\.exe$/i, "Project64", "Nintendo 64"],
  [/^simple64-gui\.exe$/i, "simple64", "Nintendo 64"],
  [/^rmg\.exe$/i, "RMG", "Nintendo 64"],
  [/^dolphin\.exe$/i, "Dolphin", "GameCube"],
  [/^cemu\.exe$/i, "Cemu", "Wii U"],
  [/^ryujinx\.exe$/i, "Ryujinx", "Switch"],
  [/^sameboy\.exe$/i, "SameBoy", "Game Boy"],
  [/^mgba\.exe$/i, "mGBA", "Game Boy Advance"],
  [/^visualboyadvance(-m)?\.exe$/i, "VisualBoyAdvance", "Game Boy Advance"],
  [/^melonds\.exe$/i, "melonDS", "Nintendo DS"],
  [/^desmume.*\.exe$/i, "DeSmuME", "Nintendo DS"],
  [/^azahar\.exe$/i, "Azahar", "Nintendo 3DS"],
  [/^citra-qt\.exe$/i, "Citra", "Nintendo 3DS"],
  [/^fusion\.exe$/i, "Kega Fusion", "Sega Genesis"],
  [/^blastem\.exe$/i, "BlastEm", "Sega Genesis"],
  [/^ssf\.exe$/i, "SSF", "Sega Saturn"],
  [/^flycast\.exe$/i, "Flycast", "Sega Dreamcast"],
  [/^redream\.exe$/i, "redream", "Sega Dreamcast"],
  [/^xemu\.exe$/i, "xemu", "Xbox"],
  [/^xenia(_canary)?\.exe$/i, "Xenia", "Xbox 360"],
  [/^stella\.exe$/i, "Stella", "Atari 2600"],
  [/^bigpemu\.exe$/i, "BigPEmu", "Atari Jaguar"],
  [/^bluemsx\.exe$/i, "blueMSX", "MSX"],
];

const MAX_DEPTH = 4;
const MAX_ENTRIES = 50000;

export async function findEmulators(
  root: string,
  existingPaths: readonly string[],
  maxEntries: number = MAX_ENTRIES
): Promise<{ found: FoundEmulator[]; truncated: boolean }> {
  const existing = new Set(existingPaths.map((p) => path.normalize(p).toLowerCase()));
  const found: FoundEmulator[] = [];
  let level = [root];
  let seen = 0;

  // Level by level, so the entry limit cuts off the deepest folders first
  for (let depth = 0; depth <= MAX_DEPTH && level.length > 0; depth++) {
    const next: string[] = [];
    for (const dir of level) {
      let entries: fs.Dirent[];
      try {
        entries = await fs.promises.readdir(dir, { withFileTypes: true });
      } catch {
        continue; // no permission, or removed during the search
      }
      for (const entry of entries) {
        if (++seen > maxEntries) {
          return { found, truncated: true };
        }
        const fullPath = path.join(dir, entry.name);
        // Links and junctions are neither isDirectory() nor isFile(), so they are skipped
        if (entry.isDirectory()) {
          next.push(fullPath);
        } else if (entry.isFile() && !existing.has(fullPath.toLowerCase())) {
          const known = KNOWN_EMULATORS.find(([pattern]) => pattern.test(entry.name));
          if (known) {
            found.push({ executablePath: fullPath, name: known[1], emulatorType: known[2] });
          }
        }
      }
    }
    level = next;
  }
  return { found, truncated: false };
}
