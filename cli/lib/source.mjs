// Where the library comes from: the Continuum repo, at some version.
//
// In order:
// 1. --source <folder>: a local clone (working on the library itself).
// 2. The repo this CLI is part of, when it's running from inside one: a
//    clone, or the copy `npx github:dadateniola/continuum` downloads.
// 3. A fresh shallow clone of --repo (default: the GitHub repo) at --ref,
//    with your own git login. For the CLI published on its own.

// Imports
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readJson } from "./files.mjs";

export const DEFAULT_REPO = "https://github.com/dadateniola/continuum.git";

const CLI_REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

/** A folder that holds the whole library. */
const isLibrary = (root) =>
  ["transition", "starter", "recipes", "lib/gsap.ts"].every((path) =>
    existsSync(join(root, path)),
  );

/** The commit a folder is at, if it's a git checkout. */
const commitOf = (root) => {
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: root,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
  } catch {
    return null;
  }
};

/**
 * The library to copy from. Call `done()` when finished: it removes a
 * temporary clone.
 */
export const openSource = ({ source, repo, ref } = {}) => {
  if (source) {
    const root = resolve(source);
    if (!isLibrary(root)) {
      throw new Error(`${root} isn't a Continuum repo (no transition/, starter/, recipes/).`);
    }
    return describe(root, { label: root, from: "local" });
  }

  if (!repo && !ref && isLibrary(CLI_REPO)) {
    const installed = installedFrom(CLI_REPO);
    return installed
      ? describe(CLI_REPO, { label: installed.from, from: installed.from, commit: installed.commit })
      : describe(CLI_REPO, { label: "this copy of Continuum", from: "local" });
  }

  const url = repo ?? DEFAULT_REPO;
  const folder = mkdtempSync(join(tmpdir(), "continuum-"));
  const args = ["clone", "--depth", "1", "--quiet"];
  if (ref) args.push("--branch", ref);
  try {
    execFileSync("git", [...args, url, folder], { stdio: ["ignore", "ignore", "pipe"] });
  } catch (error) {
    rmSync(folder, { recursive: true, force: true });
    const detail = error.stderr?.toString().trim();
    throw new Error(
      `Couldn't download ${url}${ref ? ` (${ref})` : ""}.` +
        (detail ? `\n${detail}` : "") +
        "\nCheck that git is installed and that you can clone the repo.",
    );
  }
  return describe(folder, {
    label: url + (ref ? `#${ref}` : ""),
    from: url + (ref ? `#${ref}` : ""),
    done: () => rmSync(folder, { recursive: true, force: true }),
  });
};

/**
 * Where npm got this copy, when the CLI runs from one it installed (npx
 * github:…): the repo and the exact commit, from npm's own lockfile.
 */
const installedFrom = (root) => {
  const modules = dirname(root);
  if (basename(modules) !== "node_modules") return null;
  try {
    const lock = readJson(join(modules, ".package-lock.json"));
    const entry = Object.entries(lock.packages ?? {}).find(([key]) =>
      key.endsWith(`node_modules/${basename(root)}`),
    )?.[1];
    const [url, commit] = (entry?.resolved ?? "").split("#");
    return url ? { from: url.replace(/^git\+/, ""), commit: commit ?? null } : null;
  } catch {
    return null;
  }
};

const describe = (root, { label, from, commit, done = () => {} }) => ({
  root,
  label,
  from,
  version: readJson(join(root, "package.json")).version ?? null,
  commit: commit ?? commitOf(root),
  /** Version ranges for npm packages, from the repo's package.json. */
  versions: {
    ...readJson(join(root, "package.json")).devDependencies,
    ...readJson(join(root, "package.json")).dependencies,
  },
  done,
});
