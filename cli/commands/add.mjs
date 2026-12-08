// continuum add <recipe…>: copies recipes into the site, with whatever they
// need (other recipes, shared files, npm packages, their stylesheet).

// Imports
import { existsSync } from "node:fs";
import { join } from "node:path";
import { copyFile, hashFile } from "../lib/files.mjs";
import { loadRecipes, resolveRecipes } from "../lib/recipes.mjs";
import {
  RUN,
  addDependencies,
  findSite,
  importCss,
  npm,
  readRecord,
  writeRecord,
} from "../lib/site.mjs";

export const add = (source, names, options, say) => {
  if (names.length === 0) throw new Error(`Which recipe? ${RUN} add <name>  (${RUN} list shows them)`);

  const site = findSite();
  const record = readRecord(site);
  const recipes = resolveRecipes(names, loadRecipes(source));
  const todo = recipes.filter((recipe) => !record.recipes[recipe.name]);

  for (const recipe of recipes) {
    if (record.recipes[recipe.name]) say(`${recipe.name}: already in this site (${RUN} update ${recipe.name} brings changes).`);
  }
  // A folder the record doesn't know about: someone copied it in by hand
  for (const recipe of todo) {
    if (existsSync(join(site, "recipes", recipe.name)) && !options.force) {
      throw new Error(
        `recipes/${recipe.name} exists but wasn't added by the CLI. Move it away, or pass --force to replace it.`,
      );
    }
  }
  if (todo.length === 0) return;

  const packages = new Set();
  for (const recipe of todo) {
    for (const path of recipe.files) copyFile(join(source.root, path), join(site, path));
    record.recipes[recipe.name] = {
      files: Object.fromEntries(recipe.files.map((path) => [path, hashFile(join(source.root, path))])),
    };

    // Shared files (utils/cn.ts…): the site's own copy wins
    for (const path of recipe.shared) {
      const local = join(site, path);
      if (record.shared[path]) continue;
      if (existsSync(local) && hashFile(local) !== hashFile(join(source.root, path))) {
        say(`${path}: kept yours (it differs from the library's).`);
        continue;
      }
      copyFile(join(source.root, path), local);
      record.shared[path] = hashFile(join(source.root, path));
    }

    recipe.dependencies.forEach((name) => packages.add(name));

    if (recipe.css) {
      const result = importCss(site, recipe.name, recipe.css);
      if (result === "added") say(`app/globals.css: imports recipes/${recipe.name}/${recipe.css}.`);
      if (result === "missing") {
        say(`Import recipes/${recipe.name}/${recipe.css} in your global CSS, after Tailwind.`);
      }
    }
    say(`Added ${recipe.name}: recipes/${recipe.name}/`);
  }

  const added = addDependencies(site, [...packages], source.versions);
  writeRecord(site, record, source);

  if (added.length > 0) {
    say(`package.json: added ${added.join(", ")}.`);
    if (options.install !== false) npm(site, ["install", "--no-audit", "--no-fund"]);
    else say("Run npm install.");
  }

  say(
    `\nNext: wire ${todo.length > 1 ? "them" : "it"} in, as the Setup section of ` +
      todo.map((recipe) => `recipes/${recipe.name}/README.md`).join(" and ") +
      ` describes. Each PROMPT.md says the same for an AI assistant.`,
  );
};
