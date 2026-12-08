// The recipes the library offers, read from each recipes/<name>/recipe.json.

// Imports
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { listFiles, readJson } from "./files.mjs";

/** Every recipe in the library, by name. */
export const loadRecipes = (source) => {
  const folder = join(source.root, "recipes");
  return Object.fromEntries(
    readdirSync(folder, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .filter((entry) => existsSync(join(folder, entry.name, "recipe.json")))
      .map((entry) => {
        const manifest = readJson(join(folder, entry.name, "recipe.json"));
        return [
          entry.name,
          {
            requires: [],
            shared: [],
            dependencies: [],
            ...manifest,
            name: entry.name,
            // Library paths: recipes/<name>/…
            files: listFiles(join(folder, entry.name), source.root),
          },
        ];
      }),
  );
};

/**
 * The recipes to add for `names`, each after the ones it requires. Throws
 * for a name the library doesn't have.
 */
export const resolveRecipes = (names, recipes) => {
  const order = [];
  const visit = (name, from) => {
    const recipe = recipes[name];
    if (!recipe) {
      const known = Object.keys(recipes).join(", ");
      throw new Error(
        from
          ? `${from} requires "${name}", which the library doesn't have.`
          : `No recipe called "${name}". Recipes: ${known}.`,
      );
    }
    if (order.includes(recipe)) return;
    recipe.requires.forEach((required) => visit(required, name));
    order.push(recipe);
  };
  names.forEach((name) => visit(name));
  return order;
};
