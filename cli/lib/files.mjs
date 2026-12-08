// Files: walking, hashing and copying, with paths always written with "/"
// so a site's record reads the same on Windows, macOS and Linux.

// Imports
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, sep } from "node:path";

/** What never comes along: installs, builds, test output, local junk. */
export const SKIP = new Set([
  "node_modules",
  ".next",
  ".git",
  "test-results",
  "playwright-report",
  "blob-report",
  "next-env.d.ts",
  "tsconfig.tsbuildinfo",
  ".DS_Store",
]);

export const toPosix = (path) => path.split(sep).join("/");

/** Every file under `dir`, as "/" paths relative to `base`. */
export const listFiles = (dir, base = dir) => {
  if (!existsSync(dir)) return [];
  if (statSync(dir).isFile()) return [toPosix(relative(base, dir))];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => !SKIP.has(entry.name))
    .flatMap((entry) => listFiles(join(dir, entry.name), base))
    .sort();
};

/**
 * A file's fingerprint. Line endings don't count: Git on Windows may check
 * a file out with CRLF, and that isn't a change.
 */
export const hashFile = (path) =>
  createHash("sha1")
    .update(readFileSync(path, "utf8").replace(/\r\n/g, "\n"))
    .digest("hex")
    .slice(0, 12);

/** Fingerprints for `paths` (relative to `root`). */
export const hashAll = (root, paths) =>
  Object.fromEntries(paths.map((path) => [path, hashFile(join(root, path))]));

export const copyFile = (from, to) => {
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, readFileSync(from));
};

export const removeFile = (path) => rmSync(path, { force: true });

export const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

export const writeJson = (path, value) =>
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
