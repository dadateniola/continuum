// continuum create <folder>: a new site, ready to run.

// Imports
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { basename, isAbsolute, join, relative, resolve } from "node:path";
import { copyFile, hashAll, listFiles } from "../lib/files.mjs";
import { ENGINE, RUN, emptyRecord, npm, writeRecord } from "../lib/site.mjs";

export const create = (source, [target], options, say) => {
  if (!target) throw new Error("Which folder? continuum create <folder>");

  const site = resolve(target);
  if (existsSync(site) && readdirSync(site).length > 0) {
    throw new Error(`${site} already exists and isn't empty.`);
  }
  const inside = relative(source.root, site);
  if (!inside || (!inside.startsWith("..") && !isAbsolute(inside))) {
    throw new Error("Create the site outside the Continuum repo, e.g. ../my-site.");
  }

  // The starter: the site's own files from now on
  const starter = join(source.root, "starter");
  for (const path of listFiles(starter)) {
    copyFile(join(starter, path), join(site, path));
  }
  // npm leaves .gitignore files out of packages: the starter keeps it as
  // `gitignore`
  if (existsSync(join(site, "gitignore"))) {
    renameSync(join(site, "gitignore"), join(site, ".gitignore"));
  }

  // The engine: tracked, so `update` can bring newer versions
  const engine = ENGINE.flatMap((path) => listFiles(join(source.root, path), source.root));
  for (const path of engine) copyFile(join(source.root, path), join(site, path));

  // In the repo, `@/` points one folder up (the repo root); here, the site
  edit(site, "tsconfig.json", (text) => text.replace('"@/*": ["../*"]', '"@/*": ["./*"]'));
  const name =
    basename(site).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "site";
  edit(site, "package.json", (text) =>
    text.replace(/"name": "[^"]*"/, `"name": "${name}"`),
  );

  const record = emptyRecord();
  record.engine.files = hashAll(site, engine);
  writeRecord(site, record, source);

  say(`Created ${display(site)} from ${source.label}${source.commit ? ` (${source.commit.slice(0, 7)})` : ""}.`);

  if (options.git !== false) gitInit(site, say);
  if (options.install !== false) {
    say("\nInstalling packages…");
    npm(site, ["install", "--no-audit", "--no-fund"]);
  }

  say(`
Next:
  cd ${display(site)}${options.install === false ? "\n  npm install" : ""}
  npm run dev

Pages go in site.ts, not app/. README.md says what each file is for.
Recipes: ${RUN} list, then ${RUN} add <name>.`);
};

const edit = (site, file, change) => {
  const path = join(site, file);
  writeFileSync(path, change(readFileSync(path, "utf8")));
};

const display = (path) => relative(process.cwd(), path) || ".";

/** A fresh repository, like create-next-app (skipped if git isn't there). */
const gitInit = (site, say) => {
  try {
    execFileSync("git", ["init", "--quiet"], { cwd: site, stdio: "ignore" });
    say("Initialised a git repository.");
  } catch {
    say("git isn't available: skipped `git init`.");
  }
};
