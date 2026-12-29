// Pure security-validation functions with no Electron dependency, so they can
// be unit tested directly under Jest/Node without mocking the Electron runtime.

import * as fs from "fs";
import * as path from "path";

// --- Main-process (execution-domain) validation ---
// Used by main.ts before launching an emulator process.

export const isValidExecutablePath = (filePath: string): boolean => {
  try {
    if (!fs.existsSync(filePath)) {
      return false;
    }

    const allowedExtensions = [".exe", ".msi", ".app"];
    const hasValidExtension = allowedExtensions.some((ext) =>
      filePath.toLowerCase().endsWith(ext)
    );

    const normalizedPath = path.normalize(filePath);
    const hasPathTraversal = normalizedPath.includes("..");

    const stats = fs.statSync(filePath);
    const isFile = stats.isFile();

    return hasValidExtension && !hasPathTraversal && isFile;
  } catch (error) {
    return false;
  }
};

// Splits on whitespace. Double quotes group words, and an unclosed quote runs to the end.
const splitArguments = (args: unknown): string[] =>
  typeof args === "string"
    ? (args.match(/(?:"[^"]*(?:"|$)|[^\s"])+/g) ?? [])
        .map((arg) => arg.replace(/"/g, ""))
        .filter((arg) => arg.length > 0)
    : [];

const isDangerousArgument = (arg: string): boolean =>
  [
    // Shell metacharacters. ( ) [ ] & are allowed: ROM names use them, and spawn() uses no shell
    /[;|`${}<>]/,
    /^-{1,2}exec/i, // Execution flags
    /\.\.\//,
    /\.\.\\/, // Path traversal
    /cmd/i,
    /powershell/i,
    /bash/i,
    /sh$/i, // Shell commands
  ].some((pattern) => pattern.test(arg));

export const sanitizeArguments = (args: string): string[] =>
  splitArguments(args)
    .filter((arg) => !isDangerousArgument(arg))
    .slice(0, 50); // Limit number of arguments

// The first argument that sanitizeArguments would drop, so the user can be told
export const findBlockedArgument = (args: unknown): string | undefined =>
  splitArguments(args).find((arg, index) => index >= 50 || isDangerousArgument(arg));

export const isValidWorkingDirectory = (dirPath: string): boolean => {
  try {
    if (!dirPath || typeof dirPath !== "string") {
      return true; // Allow empty/undefined working directory
    }

    if (!fs.existsSync(dirPath)) {
      return false;
    }

    const normalizedPath = path.normalize(dirPath);
    if (normalizedPath.includes("..")) {
      return false;
    }

    const stats = fs.statSync(dirPath);
    return stats.isDirectory();
  } catch (error) {
    return false;
  }
};

// Resolves the path for "Open Folder" from main-side storage by id, so the
// renderer can never supply an arbitrary path to shell.showItemInFolder.
export const resolveRevealPath = (
  emulators: ReadonlyArray<{ id: string; executablePath: string }>,
  emulatorId: unknown
): string | null => {
  if (typeof emulatorId !== "string" || !emulatorId) {
    return null;
  }
  const emulator = emulators.find((e) => e.id === emulatorId);
  if (!emulator || !isValidExecutablePath(emulator.executablePath)) {
    return null;
  }
  return emulator.executablePath;
};

// openExternal hands the URL to the OS shell, so only allow https links to
// the hosts the app actually links to (GitHub repo, donate page).
const EXTERNAL_URL_HOSTS = ["github.com", "ko-fi.com"];

export const isSafeExternalUrl = (url: unknown): boolean => {
  if (typeof url !== "string") {
    return false;
  }
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      EXTERNAL_URL_HOSTS.includes(parsed.hostname) &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
};

// --- Renderer-process (display-domain) validation ---
// renderer.ts is loaded as a plain <script> (no bundler, no module system) so
// it keeps its own private copies of this same logic rather than importing
// from here - see src/renderer.ts's escapeHtml/isValidFilePath/sanitizeInput.
// These canonical, tested versions exist so the validation logic itself has
// coverage; keep them in sync with renderer.ts by hand if either changes.

export const escapeHtmlForDisplay = (text: string): string => {
  if (!text || typeof text !== "string") {
    return "";
  }

  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

export const isValidDisplayPath = (filePath: string): boolean => {
  if (!filePath || typeof filePath !== "string") {
    return false;
  }

  const dangerousPatterns = [
    /\.\.\//, // Path traversal (Unix)
    /\.\.\\/, // Path traversal (Windows)
    /[<>"|?*]/, // Windows forbidden characters (excluding colon for drive letters)
    /javascript:/i, // Protocol injection
    /data:/i, // Data URLs
    /vbscript:/i, // VBScript injection
    /^https?:/i, // HTTP/HTTPS URLs
    /^file:\/\/\//, // File protocol with network path
    /[\x00-\x1f]/, // Control characters
  ];

  if (filePath.includes(":")) {
    const colonIndex = filePath.indexOf(":");
    if (colonIndex !== 1 || !/^[a-zA-Z]:/.test(filePath)) {
      return false;
    }
  }

  return !dangerousPatterns.some((pattern) => pattern.test(filePath));
};

export const sanitizeDisplayInput = (
  input: string,
  maxLength: number = 1000
): string => {
  if (!input || typeof input !== "string") {
    return "";
  }

  return input
    .trim()
    .substring(0, maxLength)
    .replace(/[<>'"&]/g, ""); // Remove potential XSS characters
};
