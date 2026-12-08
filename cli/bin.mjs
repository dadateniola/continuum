#!/usr/bin/env node
// The Continuum CLI: start sites from the library, and bring the library's
// recipes and engine updates into them. No dependencies: Node 20+ and git.
//
//   npx github:dadateniola/continuum create my-site
//   npx github:dadateniola/continuum add picture
//
// See cli/README.md.

// Imports
import { add } from "./commands/add.mjs";
import { create } from "./commands/create.mjs";
import { list } from "./commands/list.mjs";
import { update } from "./commands/update.mjs";
import { openSource } from "./lib/source.mjs";
import { RUN } from "./lib/site.mjs";

const COMMANDS = { create, add, update, list };

const HELP = `Continuum: page transitions for Next.js and GSAP.

Usage: ${RUN} <command> [options]

Commands
  create <folder>        a new site: the starter and the engine, packages installed
  list                   the recipes in the library (✓ = in this site)
  add <recipe…>          copy recipes into this site, with what they need
  update [<name>…]       bring library changes into this site: the engine and
                         every recipe, or only the ones named ("engine" for it)

Options
  --ref <branch|tag>     use the library at this branch or tag
  --repo <git url>       use another copy of the library (default: GitHub)
  --source <folder>      use a local clone of the library
  --no-install           don't run npm install
  --no-git               create: don't run git init
  --dry-run              update: show what would change, change nothing
  --force                update: take the library's version of files you
                         edited too; add: replace a recipe folder the CLI
                         didn't add
  -h, --help             this help
`;

/** Splits argv into the command, its names, and options. */
const parse = (argv) => {
  const options = {};
  const rest = [];
  const VALUE = { "--ref": "ref", "--repo": "repo", "--source": "source" };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (VALUE[arg]) {
      const value = argv[++i];
      if (!value || value.startsWith("--")) throw new Error(`${arg} needs a value.`);
      options[VALUE[arg]] = value;
    } else if (arg === "--no-install") options.install = false;
    else if (arg === "--no-git") options.git = false;
    else if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--force") options.force = true;
    else if (arg === "-h" || arg === "--help") options.help = true;
    else if (arg.startsWith("-")) throw new Error(`Unknown option ${arg}.`);
    else rest.push(arg);
  }
  // `npm create continuum my-site` runs the create-continuum bin with just
  // the folder: that's `create`
  const invokedAsCreate = /create-continuum/.test(process.argv[1] ?? "");
  if (invokedAsCreate && rest.length > 0 && !COMMANDS[rest[0]]) rest.unshift("create");
  const [command, ...names] = rest;
  return { command, names, options };
};

const main = () => {
  const { command, names, options } = parse(process.argv.slice(2));
  if (options.help || !command) return console.log(HELP);

  const run = COMMANDS[command];
  if (!run) throw new Error(`Unknown command "${command}". ${RUN} --help lists them.`);

  const source = openSource(options);
  try {
    run(source, names, options, (line) => console.log(line));
  } finally {
    source.done();
  }
};

try {
  main();
} catch (error) {
  console.error(`\n✗ ${error.message}`);
  process.exit(1);
}
