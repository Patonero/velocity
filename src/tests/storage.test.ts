import * as fs from "fs";
import * as os from "os";
import * as path from "path";

jest.mock("electron", () => ({
  app: {
    getPath: jest.fn(),
  },
}));

import { app } from "electron";
import { StorageService, isValidEmulatorData, sanitizeString } from "../storage";
import { EmulatorConfig } from "../types";

const mockGetPath = app.getPath as jest.Mock;

const validEmulatorInput = (
  overrides: Partial<Omit<EmulatorConfig, "id" | "dateAdded" | "launchCount">> = {}
) => ({
  name: "Dolphin",
  executablePath: "C:\\Emulators\\Dolphin\\Dolphin.exe",
  emulatorType: "GameCube/Wii",
  platform: "Windows",
  ...overrides,
});

describe("isValidEmulatorData", () => {
  it("accepts a minimal valid emulator", () => {
    expect(isValidEmulatorData(validEmulatorInput())).toBe(true);
  });

  it.each(["name", "executablePath", "emulatorType", "platform"])(
    "rejects a missing required field: %s",
    (field) => {
      const data: any = validEmulatorInput();
      delete data[field];
      expect(isValidEmulatorData(data)).toBe(false);
    }
  );

  it("rejects a name over 100 characters", () => {
    expect(
      isValidEmulatorData(validEmulatorInput({ name: "a".repeat(101) }))
    ).toBe(false);
  });

  it("rejects a description over 500 characters", () => {
    expect(
      isValidEmulatorData(
        validEmulatorInput({ description: "a".repeat(501) })
      )
    ).toBe(false);
  });

  it("rejects arguments over 1000 characters", () => {
    expect(
      isValidEmulatorData(validEmulatorInput({ arguments: "a".repeat(1001) }))
    ).toBe(false);
  });

  it.each(["executablePath", "workingDirectory", "iconPath"])(
    "rejects path traversal in %s",
    (field) => {
      const data = validEmulatorInput({ [field]: "..\\..\\evil.exe" } as any);
      expect(isValidEmulatorData(data)).toBe(false);
    }
  );
});

describe("sanitizeString", () => {
  it("removes HTML/JS injection characters", () => {
    expect(sanitizeString(`<script>alert('x')</script>`)).toBe(
      "scriptalert(x)/script"
    );
  });

  it("trims whitespace", () => {
    expect(sanitizeString("  Dolphin  ")).toBe("Dolphin");
  });

  it("limits length to 1000 characters", () => {
    expect(sanitizeString("a".repeat(2000))).toHaveLength(1000);
  });

  it("returns an empty string for non-string input", () => {
    expect(sanitizeString(null as unknown as string)).toBe("");
    expect(sanitizeString(undefined as unknown as string)).toBe("");
  });
});

describe("StorageService", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "velocity-storage-"));
    mockGetPath.mockReturnValue(tmpDir);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("creates a default config file on first use", () => {
    new StorageService();
    const configFile = path.join(tmpDir, "velocity-launcher-config.json");
    expect(fs.existsSync(configFile)).toBe(true);

    const settings = JSON.parse(fs.readFileSync(configFile, "utf-8"));
    expect(settings.emulators).toEqual([]);
    expect(settings.theme).toBe("auto");
  });

  it("throws when adding invalid emulator data", () => {
    const service = new StorageService();
    expect(() =>
      service.addEmulator(validEmulatorInput({ name: "" }))
    ).toThrow();
  });

  it("saves preferences without touching the stored emulators", () => {
    const service = new StorageService();
    const stale = service.loadSettings();
    const id = service.addEmulator(validEmulatorInput());

    service.savePreferences({ ...stale, theme: "dark", gridSize: "huge" });

    const settings = service.loadSettings();
    expect(settings.emulators.map((e) => e.id)).toEqual([id]);
    expect(settings.theme).toBe("dark");
    expect(settings.gridSize).toBe("medium");
  });

  it("keeps quotes and other path characters in arguments", () => {
    const service = new StorageService();
    const args = '--rom "C:\\Rock & Roll\\Kirby\'s.iso"';
    const id = service.addEmulator(validEmulatorInput({ arguments: args }));
    expect(service.loadSettings().emulators[0].arguments).toBe(args);
    service.updateEmulator(id, { arguments: `${args} --full` });
    expect(service.loadSettings().emulators[0].arguments).toBe(`${args} --full`);
  });

  it("adds a valid emulator and generates an id", () => {
    const service = new StorageService();
    const id = service.addEmulator(validEmulatorInput());

    expect(id).toMatch(/^emulator-\d+-\d+$/);

    const settings = service.loadSettings();
    expect(settings.emulators).toHaveLength(1);
    expect(settings.emulators[0].id).toBe(id);
    expect(settings.emulators[0].launchCount).toBe(0);
  });

  it("sanitizes the name and description on add", () => {
    const service = new StorageService();
    const id = service.addEmulator(
      validEmulatorInput({
        name: `<script>alert('x')</script>`,
        description: `hello "world"`,
      })
    );

    const settings = service.loadSettings();
    const saved = settings.emulators.find((e) => e.id === id)!;
    expect(saved.name).toBe("scriptalert(x)/script");
    expect(saved.description).toBe("hello world");
  });

  it("round-trips dateAdded as a real Date after reload", () => {
    const service = new StorageService();
    service.addEmulator(validEmulatorInput());

    const reloaded = new StorageService().loadSettings();
    expect(reloaded.emulators[0].dateAdded).toBeInstanceOf(Date);
  });

  it("updates an existing emulator and persists the change", () => {
    const service = new StorageService();
    const id = service.addEmulator(validEmulatorInput());

    const result = service.updateEmulator(id, { name: "New Name" });
    expect(result).toBe(true);

    const settings = service.loadSettings();
    expect(settings.emulators.find((e) => e.id === id)!.name).toBe(
      "New Name"
    );
  });

  it("rejects updating an unknown id", () => {
    const service = new StorageService();
    expect(service.updateEmulator("does-not-exist", { name: "x" })).toBe(
      false
    );
  });

  it("rejects an oversized name on update without partially writing it", () => {
    const service = new StorageService();
    const id = service.addEmulator(validEmulatorInput());

    const result = service.updateEmulator(id, { name: "a".repeat(200) });
    expect(result).toBe(false);

    const settings = service.loadSettings();
    expect(settings.emulators.find((e) => e.id === id)!.name).toBe(
      "Dolphin"
    );
  });

  it("removes an emulator", () => {
    const service = new StorageService();
    const id = service.addEmulator(validEmulatorInput());

    expect(service.removeEmulator(id)).toBe(true);
    expect(service.loadSettings().emulators).toHaveLength(0);
  });

  it("returns false when removing an unknown id", () => {
    const service = new StorageService();
    expect(service.removeEmulator("does-not-exist")).toBe(false);
  });

  it("increments launch count and sets lastLaunched", () => {
    const service = new StorageService();
    const id = service.addEmulator(validEmulatorInput());

    service.incrementLaunchCount(id);

    const settings = service.loadSettings();
    const emulator = settings.emulators.find((e) => e.id === id)!;
    expect(emulator.launchCount).toBe(1);
    expect(emulator.lastLaunched).toBeInstanceOf(Date);
  });

  it("falls back to defaults when the config file is corrupt", () => {
    const service = new StorageService();
    const configFile = path.join(tmpDir, "velocity-launcher-config.json");
    fs.writeFileSync(configFile, "{ not valid json", "utf-8");

    const settings = service.loadSettings();
    expect(settings.emulators).toEqual([]);
    expect(settings.theme).toBe("auto");
  });

  it("round-trips an export, without icon paths and with new ids", () => {
    const service = new StorageService();
    const id = service.addEmulator(
      validEmulatorInput({ iconPath: "C:\\icons\\a.png", arguments: "--fullscreen" })
    );
    service.incrementLaunchCount(id);
    service.saveSettings({ ...service.loadSettings(), theme: "dark", viewMode: "list" });
    const original = service.loadSettings();

    const imported = service.parseImport(service.exportSettings());

    expect(imported).toEqual({
      ...original,
      emulators: [
        { ...original.emulators[0], id: imported.emulators[0].id, iconPath: undefined },
      ],
    });
    expect(imported.emulators[0].id).not.toBe(id);
  });

  it.each([
    ["not JSON", "{ nope"],
    ["null", "null"],
    ["no emulator list", "{}"],
    ["a null entry", JSON.stringify({ emulators: [null] })],
    [
      "one invalid entry among valid ones",
      JSON.stringify({
        emulators: [validEmulatorInput(), validEmulatorInput({ executablePath: "..\\..\\evil.exe" })],
      }),
    ],
  ])("rejects an import with %s and leaves the config unchanged", (_name, data) => {
    const service = new StorageService();
    service.addEmulator(validEmulatorInput());
    const before = service.loadSettings();
    expect(() => service.parseImport(data)).toThrow();
    expect(service.loadSettings()).toEqual(before);
  });

  it("sanitizes imported entries and replaces unknown setting values", () => {
    const imported = new StorageService().parseImport(
      JSON.stringify({
        emulators: [
          {
            ...validEmulatorInput({ name: "<b>Dolphin</b>" }),
            id: "../../evil",
            iconPath: "\\\\server\\share\\a.png",
            launchCount: "9",
            dateAdded: "never",
          },
        ],
        theme: "<script>",
        showDescriptions: "yes",
        extra: true,
      })
    );
    const [emulator] = imported.emulators;
    expect(emulator.name).toBe("bDolphin/b");
    expect(emulator.id).toMatch(/^emulator-\d+-\d+$/);
    expect(emulator.iconPath).toBeUndefined();
    expect(emulator.launchCount).toBe(0);
    expect(emulator.dateAdded.getTime()).not.toBeNaN();
    expect(imported.theme).toBe("auto");
    expect(imported.showDescriptions).toBe(true);
    expect(imported).not.toHaveProperty("extra");
  });

  it("restores from the backup and keeps the damaged file", () => {
    const service = new StorageService();
    service.addEmulator(validEmulatorInput());
    service.saveSettings(service.loadSettings());
    const configFile = path.join(tmpDir, "velocity-launcher-config.json");
    fs.writeFileSync(configFile, "{ not valid json", "utf-8");

    // Same order as app startup: construct, load, save
    const restarted = new StorageService();
    const restored = restarted.loadSettings();
    restarted.saveSettings(restored);

    expect(restored.emulators).toHaveLength(1);
    expect(restarted.loadSettings().emulators).toHaveLength(1);
    const damaged = fs.readdirSync(tmpDir).filter((f) => f.includes(".damaged-"));
    expect(damaged).toHaveLength(1);
    expect(fs.readFileSync(path.join(tmpDir, damaged[0]), "utf-8")).toBe(
      "{ not valid json"
    );
  });

  it("restores from the backup when the config file is missing", () => {
    const service = new StorageService();
    service.addEmulator(validEmulatorInput());
    service.saveSettings(service.loadSettings());
    fs.rmSync(path.join(tmpDir, "velocity-launcher-config.json"));

    expect(new StorageService().loadSettings().emulators).toHaveLength(1);
  });

  it("does not leak emulators into the defaults after a failed load", () => {
    const service = new StorageService();
    const configFile = path.join(tmpDir, "velocity-launcher-config.json");
    fs.writeFileSync(configFile, "broken", "utf-8");
    service.loadSettings().emulators.push({} as EmulatorConfig);
    expect(service.loadSettings().emulators).toEqual([]);
  });
});
