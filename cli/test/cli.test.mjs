// The CLI against a real copy of the library, in a temporary folder:
// create, add, list, and update in each case (library changes, your edits,
// both). No installs: `npm run test:cli` takes a few seconds.

// Imports
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const BIN = join(REPO, "cli/bin.mjs");

let work;
let library;
let site;

/** Runs the CLI in `cwd`; returns its output, or throws with it. */
const run = (cwd, ...args) => {
  try {
    return execFileSync(process.execPath, [BIN, ...args, "--source", library, "--no-install"], {
      cwd,
      env: { ...process.env, CONTINUUM_RUN: "continuum" },
      stdio: ["ignore", "pipe", "pipe"],
    }).toString();
  } catch (error) {
    const output = `${error.stdout}${error.stderr}`;
    throw Object.assign(new Error(output), { output });
  }
};

const read = (...path) => readFileSync(join(...path), "utf8");
const record = () => JSON.parse(read(site, "continuum.json"));

before(() => {
  work = mkdtempSync(join(tmpdir(), "continuum-test-"));
  // A copy of the library we can change, standing in for a newer version
  library = join(work, "library");
  for (const path of ["transition", "starter", "recipes", "lib", "utils", "package.json"]) {
    cpSync(join(REPO, path), join(library, path), {
      recursive: true,
      filter: (source) => !/node_modules|\.next|test-results/.test(source),
    });
  }
  site = join(work, "my-site");
});

after(() => rmSync(work, { recursive: true, force: true }));

describe("create", () => {
  test("makes a standalone site", () => {
    const output = run(work, "create", "my-site", "--no-git");
    assert.match(output, /Created my-site/);

    for (const path of ["site.ts", "shell.tsx", "app/layout.tsx", "transition/index.ts", "lib/gsap.ts", ".gitignore", "continuum.json"]) {
      assert.ok(existsSync(join(site, path)), `${path} is there`);
    }
    assert.ok(!existsSync(join(site, "gitignore")), "gitignore was renamed");
    assert.match(read(site, "tsconfig.json"), /"@\/\*": \["\.\/\*"\]/);
    assert.match(read(site, "package.json"), /"name": "my-site"/);

    const { engine, recipes } = record();
    assert.ok(engine.files["transition/index.ts"]);
    assert.ok(engine.files["lib/gsap.ts"]);
    assert.deepEqual(recipes, {});
  });

  test("one word that isn't a command means create (npm create continuum <folder>)", () => {
    assert.match(run(work, "other-site", "--no-git"), /Created other-site/);
    assert.ok(existsSync(join(work, "other-site/site.ts")));
  });

  test("refuses a folder that isn't empty", () => {
    assert.throws(() => run(work, "create", "my-site"), /isn't empty/);
  });

  test("refuses a folder inside the library", () => {
    assert.throws(() => run(work, "create", join(library, "inside")), /outside the Continuum repo/);
  });
});

describe("add", () => {
  test("copies a recipe with what it needs", () => {
    const output = run(site, "add", "picture");
    assert.match(output, /Added picture/);
    assert.ok(existsSync(join(site, "recipes/picture/picture.tsx")));
    assert.ok(existsSync(join(site, "utils/cn.ts")), "the shared file came too");

    const pkg = JSON.parse(read(site, "package.json"));
    assert.ok(pkg.dependencies.clsx && pkg.dependencies["tailwind-merge"]);
    assert.match(read(site, "app/globals.css"), /@import "tailwindcss";\r?\n@import "\.\.\/recipes\/picture\/picture\.css";/);

    const { recipes, shared } = record();
    assert.ok(recipes.picture.files["recipes/picture/picture.tsx"]);
    assert.ok(shared["utils/cn.ts"]);
  });

  test("works from a subfolder, and doesn't add twice", () => {
    const output = run(join(site, "components"), "add", "picture", "loader");
    assert.match(output, /picture: already in this site/);
    assert.match(output, /Added loader/);
    assert.equal(read(site, "app/globals.css").match(/picture\.css/g).length, 1);
  });

  test("names the recipes when one doesn't exist", () => {
    assert.throws(() => run(site, "add", "nope"), /No recipe called "nope"\. Recipes: .*picture/);
  });

  test("won't replace a folder it didn't add", () => {
    mkdirSync(join(site, "recipes/push-panel"), { recursive: true });
    assert.throws(() => run(site, "add", "push-panel"), /wasn't added by the CLI/);
    rmSync(join(site, "recipes/push-panel"), { recursive: true });
  });

  test("lists recipes, marking the ones in the site", () => {
    const output = run(site, "list");
    assert.match(output, /✓ picture/);
    assert.match(output, / {3}push-panel/);
  });
});

describe("update", () => {
  test("nothing to do when nothing changed", () => {
    assert.match(run(site, "update"), /Already up to date/);
  });

  test("brings library changes into files you haven't touched", () => {
    appendFileSync(join(library, "transition/motion.ts"), "\n// a library change\n");
    writeFileSync(join(library, "transition/new-file.ts"), "export {};\n");
    rmSync(join(library, "recipes/loader/README.md"));

    const output = run(site, "update");
    assert.match(output, /~ transition\/motion\.ts/);
    assert.match(output, /\+ transition\/new-file\.ts/);
    assert.match(output, /- recipes\/loader\/README\.md/);
    assert.match(read(site, "transition/motion.ts"), /a library change/);
    assert.ok(existsSync(join(site, "transition/new-file.ts")));
    assert.ok(!existsSync(join(site, "recipes/loader/README.md")));
    assert.ok(record().engine.files["transition/new-file.ts"]);
  });

  test("keeps your edit when the library didn't change that file", () => {
    appendFileSync(join(site, "transition/hooks.ts"), "\n// my edit\n");
    const output = run(site, "update");
    assert.match(output, /= transition\/hooks\.ts {2}\(kept: your edit/);
    assert.match(read(site, "transition/hooks.ts"), /my edit/);
  });

  test("changes nothing when both sides changed a file", () => {
    appendFileSync(join(library, "transition/hooks.ts"), "\n// a library change\n");
    appendFileSync(join(library, "transition/define.ts"), "\n// another\n");
    const before = read(site, "transition/define.ts");

    assert.throws(() => run(site, "update"), /! transition\/hooks\.ts[\s\S]*Nothing was changed/);
    assert.equal(read(site, "transition/define.ts"), before, "no other file was written either");
  });

  test("--dry-run shows the plan; --force takes the library's version", () => {
    assert.throws(() => run(site, "update", "--dry-run"), /Nothing was changed/);
    run(site, "update", "--force");
    assert.doesNotMatch(read(site, "transition/hooks.ts"), /my edit/);
    assert.match(read(site, "transition/define.ts"), /another/);
  });

  test("line endings alone aren't an edit", () => {
    const path = join(site, "transition/types.ts");
    // To CRLF from either ending (a Windows checkout may have CRLF already)
    writeFileSync(path, read(path).replace(/\r?\n/g, "\r\n"));
    appendFileSync(join(library, "transition/types.ts"), "\n// library\n");
    assert.match(run(site, "update", "engine"), /~ transition\/types\.ts/);
  });

  test("updates only what's named", () => {
    appendFileSync(join(library, "recipes/picture/types.ts"), "\n// picture change\n");
    appendFileSync(join(library, "transition/index.ts"), "\n// engine change\n");
    const output = run(site, "update", "picture");
    assert.match(output, /~ recipes\/picture\/types\.ts/);
    assert.doesNotMatch(output, /transition\/index\.ts/);
    assert.throws(() => run(site, "update", "push-panel"), /isn't in this site/);
  });
});
