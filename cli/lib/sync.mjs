// Bringing a set of library files into a site without losing the site's
// own edits. Each file is compared three ways: what the site got last time
// (its fingerprint in continuum.json), what the site has now, and what the
// library has now.

// Imports
import { existsSync } from "node:fs";
import { join } from "node:path";
import { copyFile, hashFile, removeFile } from "./files.mjs";

/**
 * Works out what an update would do.
 * - `recorded`: path → fingerprint when it last arrived (from the record)
 * - `upstream`: the library's paths now (files under `sourceRoot`)
 * Paths are the same in the library and the site.
 */
export const planSync = ({ siteRoot, sourceRoot, recorded, upstream }) => {
  const plan = { add: [], update: [], remove: [], forget: [], kept: [], conflicts: [], same: [] };
  const paths = new Set([...Object.keys(recorded), ...upstream]);

  for (const path of [...paths].sort()) {
    const base = recorded[path];
    const local = join(siteRoot, path);
    const hasLocal = existsSync(local);
    const mine = hasLocal ? hashFile(local) : null;
    const theirs = upstream.includes(path) ? hashFile(join(sourceRoot, path)) : null;

    if (theirs && !base) {
      // New in the library
      if (!hasLocal || mine === theirs) plan.add.push(path);
      else plan.conflicts.push({ path, why: "new in the library, but you have a different file there" });
    } else if (theirs && base) {
      if (!hasLocal) plan.kept.push({ path, why: "you deleted it" });
      else if (mine === theirs) plan.same.push(path);
      else if (mine === base) plan.update.push(path);
      else if (theirs === base) plan.kept.push({ path, why: "your edit (the library hasn't changed it)" });
      else plan.conflicts.push({ path, why: "you edited it, and the library changed it too" });
    } else if (base) {
      // Gone from the library
      if (!hasLocal) plan.forget.push(path);
      else if (mine === base) plan.remove.push(path);
      else plan.kept.push({ path, why: "the library removed it, but you edited it" });
    }
  }
  return plan;
};

/** Carries out a plan; returns the new fingerprints for these paths. */
export const applySync = (plan, { siteRoot, sourceRoot, recorded, force = false }) => {
  const next = { ...recorded };
  const write = (path) => {
    copyFile(join(sourceRoot, path), join(siteRoot, path));
    next[path] = hashFile(join(sourceRoot, path));
  };
  plan.add.forEach(write);
  plan.update.forEach(write);
  plan.same.forEach((path) => (next[path] = hashFile(join(sourceRoot, path))));
  plan.remove.forEach((path) => {
    removeFile(join(siteRoot, path));
    delete next[path];
  });
  plan.forget.forEach((path) => delete next[path]);
  if (force) plan.conflicts.forEach(({ path }) => write(path));
  return next;
};
