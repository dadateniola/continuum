// Keeps the docs honest.
//
//   node scripts/docs.mjs sync    copy docs/examples/* into the pages
//   node scripts/docs.mjs check   fail if anything below is wrong
//
// Checks:
// - every `<!-- example: docs/examples/… -->` marker is followed by a code
//   block identical to that file (TypeScript and ESLint check the files);
// - every file in docs/examples is shown somewhere (pages.tsx, the stand-in
//   pages the others import, excepted);
// - every relative link in docs/, llms.txt and the READMEs points at a file
//   that exists;
// - every name a docs code block imports from an engine entry point
//   (`@/transition`, `/advanced`, `/presets`, `/server`) is exported by it.

// Imports
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXAMPLES = "docs/examples";
const SUPPORT = new Set(["pages.tsx"]);
const mode = process.argv[2];

if (mode !== "sync" && mode !== "check") {
  console.error("Usage: node scripts/docs.mjs sync|check");
  process.exit(2);
}

// Files ------------------------------------------------------------------

const walk = (dir) =>
  readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "examples" ? [] : walk(path);
    return path.endsWith(".md") ? [path] : [];
  });

// Line endings don't count (a Windows checkout has CRLF)
const read = (path) =>
  readFileSync(join(ROOT, path), "utf8").replace(/\r\n/g, "\n");

const pages = walk("docs");
const linkedFiles = [
  ...pages,
  "llms.txt",
  "README.md",
  "transition/README.md",
  "cli/README.md",
  "starter/README.md",
  ...readdirSync(join(ROOT, "recipes")).map((name) => `recipes/${name}/README.md`),
].filter((path) => existsSync(join(ROOT, path)));

const errors = [];

// Examples ---------------------------------------------------------------

// A marker, then (optionally) the fenced block that follows it
const MARKER = /<!-- example: (\S+) -->\n(?:```\w*\n[\s\S]*?\n```\n)?/g;

const block = (path) => {
  const lang = path.endsWith(".tsx") ? "tsx" : "ts";
  return `\`\`\`${lang}\n${read(path).trimEnd()}\n\`\`\`\n`;
};

const shown = new Set();

for (const page of pages) {
  const text = read(page);
  const next = text.replace(MARKER, (whole, path) => {
    shown.add(path);
    if (!existsSync(join(ROOT, path))) {
      errors.push(`${page}: example ${path} doesn't exist`);
      return whole;
    }
    const expected = `<!-- example: ${path} -->\n${block(path)}`;
    if (mode === "check" && whole !== expected) {
      errors.push(`${page}: out of date with ${path} (run docs:sync)`);
    }
    return expected;
  });
  if (mode === "sync" && next !== text) {
    writeFileSync(join(ROOT, page), next);
    console.log(`synced ${page}`);
  }
}

for (const name of readdirSync(join(ROOT, EXAMPLES))) {
  const path = `${EXAMPLES}/${name}`;
  if (!SUPPORT.has(name) && !shown.has(path)) {
    errors.push(`${path} isn't shown on any page`);
  }
}

// Links ------------------------------------------------------------------

const LINK = /\]\(([^)\s]+)\)/g;

for (const file of linkedFiles) {
  for (const [, href] of read(file).matchAll(LINK)) {
    if (/^[a-z]+:/i.test(href) || href.startsWith("#")) continue;
    const target = join(dirname(file), href.split("#")[0]);
    if (!existsSync(join(ROOT, target))) {
      errors.push(`${file}: broken link ${href}`);
    }
  }
}

// Imports in docs code ---------------------------------------------------

const ENTRIES = {
  "@/transition": "transition/index.ts",
  "@/transition/advanced": "transition/advanced.ts",
  "@/transition/presets": "transition/presets/index.ts",
  "@/transition/server": "transition/server.ts",
};

const exportsOf = (file) => {
  const names = new Set();
  const text = read(file);
  for (const [, list] of text.matchAll(/export (?:type )?\{([^}]*)\}/g)) {
    for (const part of list.split(",")) {
      const name = part.trim().split(/\s+as\s+/).pop();
      if (name) names.add(name);
    }
  }
  return names;
};

const IMPORT = /import (?:type )?\{([^}]*)\} from "(@\/transition[^"]*)"/g;

for (const page of [...pages, "llms.txt"].filter((p) => existsSync(join(ROOT, p)))) {
  for (const [, list, from] of read(page).matchAll(IMPORT)) {
    const entry = ENTRIES[from];
    if (!entry) {
      errors.push(`${page}: imports from ${from}, which isn't an entry point`);
      continue;
    }
    const available = exportsOf(entry);
    for (const part of list.split(",")) {
      const name = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0];
      if (name && !available.has(name)) {
        errors.push(`${page}: ${name} isn't exported from ${from}`);
      }
    }
  }
}

// Result -----------------------------------------------------------------

if (errors.length) {
  console.error(errors.map((error) => `✗ ${error}`).join("\n"));
  process.exit(1);
}

console.log(
  `docs ${mode === "sync" ? "synced" : "ok"}: ${pages.length} pages, ` +
    `${shown.size} examples, links and imports checked`,
);
