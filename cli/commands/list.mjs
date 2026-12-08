// continuum list: the recipes the library has (✓ = already in this site).

// Imports
import { loadRecipes } from "../lib/recipes.mjs";
import { RUN, findSite, readRecord } from "../lib/site.mjs";

export const list = (source, _names, _options, say) => {
  let installed = {};
  try {
    installed = readRecord(findSite()).recipes;
  } catch {
    // Not inside a site: just list them
  }

  const recipes = Object.values(loadRecipes(source));
  const width = Math.max(...recipes.map(({ name }) => name.length));
  say(`Recipes in ${source.label}:\n`);
  for (const { name, description } of recipes) {
    say(`  ${installed[name] ? "✓" : " "} ${name.padEnd(width)}  ${description}`);
  }
  say(`\n${RUN} add <name> adds one; each has a README in recipes/<name>/.`);
};
