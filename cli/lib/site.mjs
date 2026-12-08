// A site made by the CLI, and its record (continuum.json): which files came
// from the library and their fingerprints when they arrived. That's how
// `update` tells your edits apart from the library's changes.

// Imports
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { readJson, writeJson } from "./files.mjs";

export const RECORD = "continuum.json";

/** How to run the CLI, for the hints it prints. */
export const RUN = process.env.CONTINUUM_RUN ?? "npx github:dadateniola/continuum";

/** What a site gets of the engine, by path in the library. */
export const ENGINE = ["transition", "lib/gsap.ts"];

const NOTE =
  "Written by the continuum CLI: what came from the library, and each file's fingerprint when it arrived, so `update` can tell your edits from the library's changes. Commit it; don't edit it.";

/** The site folder at or above `from` (the one with continuum.json). */
export const findSite = (from = process.cwd()) => {
  let folder = resolve(from);
  for (;;) {
    if (existsSync(join(folder, RECORD))) return folder;
    const parent = dirname(folder);
    if (parent === folder) {
      throw new Error(
        `No ${RECORD} here or above: run this inside a site made with \`continuum create\`.`,
      );
    }
    folder = parent;
  }
};

export const emptyRecord = () => ({
  $comment: NOTE,
  source: null,
  engine: { files: {} },
  recipes: {},
  shared: {},
});

export const readRecord = (site) => ({
  ...emptyRecord(),
  ...readJson(join(site, RECORD)),
});

export const writeRecord = (site, record, source) =>
  writeJson(join(site, RECORD), {
    ...record,
    $comment: NOTE,
    source: { from: source.from, version: source.version, commit: source.commit },
  });

/** Adds packages to the site's dependencies; returns the ones it added. */
export const addDependencies = (site, names, versions) => {
  const path = join(site, "package.json");
  const pkg = readJson(path);
  const have = { ...pkg.devDependencies, ...pkg.dependencies };
  const added = names.filter((name) => !have[name]);
  if (added.length === 0) return [];
  pkg.dependencies = { ...pkg.dependencies };
  for (const name of added) pkg.dependencies[name] = versions[name] ?? "latest";
  pkg.dependencies = Object.fromEntries(
    Object.entries(pkg.dependencies).sort(([a], [b]) => a.localeCompare(b)),
  );
  writeJson(path, pkg);
  return added;
};

/**
 * Imports a recipe's stylesheet in app/globals.css, after Tailwind. Returns
 * "added", "present", or "missing" (no globals.css to edit).
 */
export const importCss = (site, recipe, file) => {
  const path = join(site, "app/globals.css");
  if (!existsSync(path)) return "missing";
  const line = `@import "../recipes/${recipe}/${file}";`;
  const text = readFileSync(path, "utf8");
  if (text.includes(line)) return "present";
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(/\r?\n/);
  const after = lines.findIndex((l) => l.trim().startsWith('@import "tailwindcss"'));
  lines.splice(after + 1, 0, line);
  writeFileSync(path, lines.join(eol));
  return "added";
};

/** Runs npm in the site (npm.cmd on Windows). */
export const npm = (site, args) =>
  execFileSync(process.platform === "win32" ? "npm.cmd" : "npm", args, {
    cwd: site,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
