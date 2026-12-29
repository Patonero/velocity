import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { findEmulators, KNOWN_EMULATORS } from "../emulator-finder";

describe("KNOWN_EMULATORS", () => {
  it("uses only system types that the Add dialog offers", () => {
    const html = fs.readFileSync(path.join(__dirname, "../../renderer/index.html"), "utf-8");
    const source = html.slice(html.indexOf('id="emulator-type-source"'));
    const types = [...source.slice(0, source.indexOf("</select>")).matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
    for (const [, , type] of KNOWN_EMULATORS) {
      expect(types).toContain(type);
    }
  });

  it.each([
    ["pcsx2-qt.exe", "PCSX2"],
    ["pcsx2x64-avx2.exe", "PCSX2"],
    ["PPSSPPWindows64.exe", "PPSSPP"],
    ["Project64KSE.exe", "Project64"],
    ["duckstation-qt-x64-ReleaseLTCG.exe", "DuckStation"],
    ["snes9x-x64.exe", "Snes9x"],
  ])("recognizes %s", (file, name) => {
    expect(KNOWN_EMULATORS.find(([p]) => p.test(file))?.[1]).toBe(name);
  });

  it.each(["DolphinTool.exe", "pcsx2-updater.exe", "unins000.exe", "dolphin.exe.bak", "fusion360.exe"])(
    "ignores %s",
    (file) => {
      expect(KNOWN_EMULATORS.some(([p]) => p.test(file))).toBe(false);
    }
  );
});

describe("findEmulators", () => {
  let root: string;
  const add = (...parts: string[]) => {
    const file = path.join(root, ...parts);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "");
    return file;
  };

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "velocity-find-"));
  });
  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it("finds known emulators in subfolders and ignores other files", async () => {
    const dolphin = add("Dolphin", "Dolphin.exe");
    add("Dolphin", "DolphinTool.exe");
    add("readme.txt");
    expect(await findEmulators(root, [])).toEqual({
      found: [{ executablePath: dolphin, name: "Dolphin", emulatorType: "GameCube" }],
      truncated: false,
    });
  });

  it("leaves out emulators that are already added, ignoring case", async () => {
    const file = add("mGBA", "mGBA.exe");
    expect((await findEmulators(root, [file.toUpperCase()])).found).toEqual([]);
  });

  it("stops at four folder levels", async () => {
    add("1", "2", "3", "4", "cemu.exe");
    add("1", "2", "3", "4", "5", "rpcs3.exe");
    expect((await findEmulators(root, [])).found.map((f) => f.name)).toEqual(["Cemu"]);
  });

  it("stops at the entry limit and says so", async () => {
    ["a", "b", "c"].forEach((f) => add(f));
    expect((await findEmulators(root, [], 2)).truncated).toBe(true);
  });

  it("does not follow junctions", async () => {
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), "velocity-outside-"));
    fs.writeFileSync(path.join(outside, "xemu.exe"), "");
    fs.symlinkSync(outside, path.join(root, "link"), "junction");
    expect((await findEmulators(root, [])).found).toEqual([]);
    fs.rmSync(outside, { recursive: true, force: true });
  });

  it("returns nothing for a folder that cannot be read", async () => {
    expect((await findEmulators(path.join(root, "missing"), [])).found).toEqual([]);
  });
});
