// continuum update [engine | <recipe>…]: brings the library's changes into
// the site. Files you've edited are never overwritten: where the library
// changed one too, nothing is written and the clash is listed (--force
// takes the library's version).

// Imports
import { existsSync } from "node:fs";
import { join } from "node:path";
import { listFiles } from "../lib/files.mjs";
import { loadRecipes } from "../lib/recipes.mjs";
import { ENGINE, RUN, addDependencies, findSite, npm, readRecord, writeRecord } from "../lib/site.mjs";
import { applySync, planSync } from "../lib/sync.mjs";

export const update = (source, names, options, say) => {
  const site = findSite();
  const record = readRecord(site);
  const recipes = loadRecipes(source);
  const installed = Object.keys(record.recipes);

  // What to update: everything, or what was named
  const targets = names.length > 0 ? names : ["engine", ...installed];
  for (const name of targets) {
    if (name !== "engine" && !record.recipes[name]) {
      throw new Error(`${name} isn't in this site (${RUN} add ${name} adds it).`);
    }
  }

  const groups = targets.map((name) => {
    const upstream =
      name === "engine"
        ? ENGINE.flatMap((path) => listFiles(join(source.root, path), source.root))
        : (recipes[name]?.files ?? []);
    const recorded = name === "engine" ? record.engine.files : record.recipes[name].files;
    return {
      name,
      recorded,
      plan: planSync({ siteRoot: site, sourceRoot: source.root, recorded, upstream }),
    };
  });

  // Shared files the updated recipes use (utils/cn.ts…)
  const sharedPaths = Object.keys(record.shared);
  if (sharedPaths.length > 0) {
    groups.push({
      name: "shared",
      recorded: record.shared,
      plan: planSync({
        siteRoot: site,
        sourceRoot: source.root,
        recorded: record.shared,
        upstream: sharedPaths.filter((path) => existsSync(join(source.root, path))),
      }),
    });
  }

  // Report
  const conflicts = groups.flatMap(({ plan }) => plan.conflicts);
  let changes = 0;
  for (const { name, plan } of groups) {
    const lines = [
      ...plan.add.map((path) => `  + ${path}`),
      ...plan.update.map((path) => `  ~ ${path}`),
      ...plan.remove.map((path) => `  - ${path}`),
      ...plan.kept.map(({ path, why }) => `  = ${path}  (kept: ${why})`),
      ...plan.conflicts.map(({ path, why }) => `  ! ${path}  (${why})`),
    ];
    changes += plan.add.length + plan.update.length + plan.remove.length;
    say(lines.length === 0 ? `${name}: up to date` : `${name}:`);
    lines.forEach((line) => say(line));
  }

  if (conflicts.length > 0 && !options.force) {
    throw new Error(
      `Nothing was changed: ${conflicts.length} file${conflicts.length > 1 ? "s" : ""} (!) changed on both sides.\n` +
        "Move your edits somewhere safe (or commit them), then run again with --force to take the library's version.",
    );
  }
  if (options.dryRun) return say("\n--dry-run: nothing was changed.");

  for (const group of groups) {
    const next = applySync(group.plan, {
      siteRoot: site,
      sourceRoot: source.root,
      recorded: group.recorded,
      force: options.force,
    });
    if (group.name === "engine") record.engine.files = next;
    else if (group.name === "shared") record.shared = next;
    else record.recipes[group.name].files = next;
  }

  // Packages a recipe has started to need
  const wanted = targets.flatMap((name) => recipes[name]?.dependencies ?? []);
  const added = addDependencies(site, wanted, source.versions);
  writeRecord(site, record, source);

  if (added.length > 0) {
    say(`package.json: added ${added.join(", ")}.`);
    if (options.install !== false) npm(site, ["install", "--no-audit", "--no-fund"]);
  }
  say(
    changes + conflicts.length === 0
      ? "\nAlready up to date."
      : `\nUpdated from ${source.label}${source.commit ? ` (${source.commit.slice(0, 7)})` : ""}. Check the site (npm run dev, npm run test:e2e), then commit.`,
  );
};
