import { app } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import { EmulatorConfig, LauncherSettings } from './types';

// Security validation for storage operations
export const isValidEmulatorData = (emulator: any): boolean => {
  // Check required fields
  if (!emulator.name || typeof emulator.name !== 'string' || emulator.name.length > 100) {
    return false;
  }
  
  if (!emulator.executablePath || typeof emulator.executablePath !== 'string') {
    return false;
  }
  
  if (!emulator.emulatorType || typeof emulator.emulatorType !== 'string') {
    return false;
  }
  
  if (!emulator.platform || typeof emulator.platform !== 'string') {
    return false;
  }

  // Validate optional fields
  if (emulator.description && (typeof emulator.description !== 'string' || emulator.description.length > 500)) {
    return false;
  }
  
  if (emulator.arguments && (typeof emulator.arguments !== 'string' || emulator.arguments.length > 1000)) {
    return false;
  }
  
  if (emulator.workingDirectory && typeof emulator.workingDirectory !== 'string') {
    return false;
  }

  // Check for path traversal in paths
  const pathFields = ['executablePath', 'workingDirectory', 'iconPath'];
  for (const field of pathFields) {
    if (emulator[field] && emulator[field].includes('..')) {
      return false;
    }
  }

  return true;
};

export const sanitizeString = (str: string): string => {
  if (!str || typeof str !== 'string') {
    return '';
  }
  
  // Remove potentially dangerous characters and limit length
  return str
    .replace(/[<>'"&]/g, '') // Remove HTML/JS injection characters
    .trim()
    .substring(0, 1000); // Limit length
};

export class StorageService {
  private readonly configPath: string;
  private readonly backupPath: string;
  private readonly defaultSettings: LauncherSettings = {
    emulators: [],
    theme: 'auto',
    viewMode: 'grid',
    gridSize: 'medium',
    sortBy: 'name',
    showDescriptions: true,
    autoUpdateCheck: true,
    launchTracking: true
  };

  constructor() {
    const userDataPath = app.getPath('userData');
    this.configPath = path.join(userDataPath, 'velocity-launcher-config.json');
    this.backupPath = `${this.configPath}.bak`;
    this.ensureConfigExists();
  }

  private ensureConfigExists(): void {
    if (!fs.existsSync(this.configPath) && !fs.existsSync(this.backupPath)) {
      this.saveSettings(this.defaultSettings);
    }
  }

  public loadSettings(): LauncherSettings {
    try {
      return this.readConfig(this.configPath);
    } catch (error) {
      console.error('Error loading settings:', error);
      this.keepDamagedConfig();
    }

    try {
      return this.readConfig(this.backupPath);
    } catch (error) {
      console.error('Error loading settings backup:', error);
      return { ...this.defaultSettings, emulators: [] };
    }
  }

  private readConfig(filePath: string): LauncherSettings {
    const settings = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as LauncherSettings;

    // Convert date strings back to Date objects
    settings.emulators = settings.emulators.map(emulator => ({
      ...emulator,
      dateAdded: new Date(emulator.dateAdded),
      lastLaunched: emulator.lastLaunched ? new Date(emulator.lastLaunched) : undefined
    }));

    return { ...this.defaultSettings, ...settings };
  }

  // Move the unreadable file aside so the next save cannot overwrite it
  private keepDamagedConfig(): void {
    try {
      if (fs.existsSync(this.configPath)) {
        fs.renameSync(this.configPath, `${this.configPath}.damaged-${Date.now()}`);
      }
    } catch (error) {
      console.error('Error keeping damaged settings file:', error);
    }
  }

  public saveSettings(settings: LauncherSettings): void {
    try {
      const data = JSON.stringify(settings, null, 2);
      const tempPath = `${this.configPath}.tmp`;
      // flush: the data must reach the disk before the rename replaces the old file
      fs.writeFileSync(tempPath, data, { encoding: 'utf-8', flush: true });
      if (fs.existsSync(this.configPath)) {
        fs.copyFileSync(this.configPath, this.backupPath);
      }
      fs.renameSync(tempPath, this.configPath);
    } catch (error) {
      console.error('Error saving settings:', error);
      throw error;
    }
  }

  // For settings sent by the renderer. Its emulator list can be out of date, so the
  // stored list is kept. Emulators change only through the methods below.
  public savePreferences(input: unknown): void {
    this.saveSettings({
      emulators: this.loadSettings().emulators,
      ...this.parsePreferences(input)
    });
  }

  public addEmulator(emulator: Omit<EmulatorConfig, 'id' | 'dateAdded' | 'launchCount'>): string {
    const newEmulator = this.createEmulator(emulator);
    const settings = this.loadSettings();
    settings.emulators.push(newEmulator);
    this.saveSettings(settings);
    
    return newEmulator.id;
  }

  private createEmulator(emulator: Omit<EmulatorConfig, 'id' | 'dateAdded' | 'launchCount'>): EmulatorConfig {
    // Validate input data
    if (!isValidEmulatorData(emulator)) {
      throw new Error('Invalid emulator data: validation failed');
    }

    // Sanitize string inputs
    return {
      id: this.generateId(),
      name: sanitizeString(emulator.name),
      description: emulator.description ? sanitizeString(emulator.description) : undefined,
      executablePath: emulator.executablePath,
      iconPath: emulator.iconPath,
      // Not sanitizeString: it removes characters that paths need. Checked at launch.
      arguments: emulator.arguments?.trim() || undefined,
      workingDirectory: emulator.workingDirectory,
      platform: sanitizeString(emulator.platform),
      emulatorType: sanitizeString(emulator.emulatorType),
      dateAdded: new Date(),
      launchCount: 0
    };
  }

  // Icons are machine-specific, so they are left out and extracted again on import
  public exportSettings(): string {
    const settings = this.loadSettings();
    return JSON.stringify(
      { ...settings, emulators: settings.emulators.map(e => ({ ...e, iconPath: undefined })) },
      null,
      2
    );
  }

  // Validates an exported file without saving it. Throws if any entry is invalid.
  public parseImport(data: string): LauncherSettings {
    const input = JSON.parse(data);
    if (!input || !Array.isArray(input.emulators)) {
      throw new Error('This is not a Velocity Launcher export file.');
    }

    const emulators = input.emulators.map((entry: any, index: number): EmulatorConfig => {
      let emulator: EmulatorConfig;
      try {
        emulator = this.createEmulator({ ...entry, iconPath: undefined });
      } catch {
        throw new Error(`Emulator ${index + 1} in the file is not valid.`);
      }
      const dateAdded = new Date(entry.dateAdded);
      const lastLaunched = new Date(entry.lastLaunched ?? NaN);
      return {
        ...emulator,
        dateAdded: isNaN(dateAdded.getTime()) ? emulator.dateAdded : dateAdded,
        lastLaunched: isNaN(lastLaunched.getTime()) ? undefined : lastLaunched,
        launchCount: Number.isSafeInteger(entry.launchCount) && entry.launchCount > 0 ? entry.launchCount : 0
      };
    });

    return { emulators, ...this.parsePreferences(input) };
  }

  private parsePreferences(data: unknown): Omit<LauncherSettings, 'emulators'> {
    const input = (data ?? {}) as Record<string, unknown>;
    const defaults = this.defaultSettings;
    const oneOf = <T>(value: unknown, allowed: readonly T[], fallback: T): T =>
      allowed.includes(value as T) ? (value as T) : fallback;
    const bools = [true, false];
    return {
      theme: oneOf(input.theme, ['light', 'dark', 'auto'], defaults.theme),
      viewMode: oneOf(input.viewMode, ['grid', 'list'], defaults.viewMode),
      gridSize: oneOf(input.gridSize, ['small', 'medium', 'large'], defaults.gridSize),
      sortBy: oneOf(input.sortBy, ['name', 'dateAdded', 'lastLaunched', 'launchCount', 'emulatorType'], defaults.sortBy),
      showDescriptions: oneOf(input.showDescriptions, bools, defaults.showDescriptions),
      autoUpdateCheck: oneOf(input.autoUpdateCheck, bools, defaults.autoUpdateCheck),
      launchTracking: oneOf(input.launchTracking, bools, defaults.launchTracking)
    };
  }

  public updateEmulator(id: string, updates: Partial<EmulatorConfig>): boolean {
    // Validate ID
    if (!id || typeof id !== 'string' || id.length > 50) {
      return false;
    }

    const settings = this.loadSettings();
    const index = settings.emulators.findIndex(e => e.id === id);
    
    if (index === -1) return false;

    // Validate and sanitize updates
    const sanitizedUpdates: Partial<EmulatorConfig> = {};
    
    if (updates.name !== undefined) {
      if (typeof updates.name !== 'string' || updates.name.length > 100) {
        return false;
      }
      sanitizedUpdates.name = sanitizeString(updates.name);
    }
    
    if (updates.description !== undefined) {
      if (updates.description && (typeof updates.description !== 'string' || updates.description.length > 500)) {
        return false;
      }
      sanitizedUpdates.description = updates.description ? sanitizeString(updates.description) : undefined;
    }
    
    if (updates.arguments !== undefined) {
      if (updates.arguments && (typeof updates.arguments !== 'string' || updates.arguments.length > 1000)) {
        return false;
      }
      sanitizedUpdates.arguments = updates.arguments?.trim() || undefined;
    }

    // Allow path and type updates but don't sanitize them (they're validated elsewhere)
    if (updates.executablePath !== undefined) {
      sanitizedUpdates.executablePath = updates.executablePath;
    }
    if (updates.workingDirectory !== undefined) {
      sanitizedUpdates.workingDirectory = updates.workingDirectory;
    }
    if (updates.iconPath !== undefined) {
      sanitizedUpdates.iconPath = updates.iconPath;
    }
    if (updates.emulatorType !== undefined) {
      sanitizedUpdates.emulatorType = sanitizeString(updates.emulatorType);
    }
    if (updates.platform !== undefined) {
      sanitizedUpdates.platform = sanitizeString(updates.platform);
    }
    if (updates.launchCount !== undefined) {
      sanitizedUpdates.launchCount = updates.launchCount;
    }
    if (updates.lastLaunched !== undefined) {
      sanitizedUpdates.lastLaunched = updates.lastLaunched;
    }
    
    settings.emulators[index] = { ...settings.emulators[index], ...sanitizedUpdates };
    this.saveSettings(settings);
    
    return true;
  }

  public removeEmulator(id: string): boolean {
    const settings = this.loadSettings();
    const index = settings.emulators.findIndex(e => e.id === id);
    
    if (index === -1) return false;
    
    settings.emulators.splice(index, 1);
    this.saveSettings(settings);
    
    return true;
  }

  public incrementLaunchCount(id: string): void {
    const settings = this.loadSettings();
    const emulator = settings.emulators.find(e => e.id === id);
    
    if (emulator) {
      emulator.launchCount++;
      emulator.lastLaunched = new Date();
      this.saveSettings(settings);
    }
  }

  private generateId(): string {
    // Generate ID using only alphanumeric characters and hyphens for compatibility with icon service
    const timestamp = Date.now().toString();
    const random = Math.random().toString().replace('0.', '');
    return `emulator-${timestamp}-${random}`;
  }
}