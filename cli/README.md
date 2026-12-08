# The Continuum CLI

One command starts a site; one more brings in a recipe, or the library's
latest fixes. The library (this repo) holds everything; each site gets a
copy of only what it uses, and the copy is the site's own code.

```bash
npx github:dadateniola/continuum create my-site    # instead of create-next-app
cd my-site
npm run dev

npx github:dadateniola/continuum list              # the recipes
npx github:dadateniola/continuum add picture       # one of them, with what it needs
npx github:dadateniola/continuum update            # later: fixes to the engine and recipes
```

Needs Node 20+ and git, and (while the repo is private) a git login that can
read it.

## Commands

| Command | What it does |
| --- | --- |
| `create <folder>` | Copies `starter/` and the engine (`transition/`, `lib/gsap.ts`) into a new folder, points `@/` at it, runs `git init` and `npm install`. The folder must be empty, and outside this repo. |
| `list` | The recipes, with ✓ next to the ones already in this site. |
| `add <recipe…>` | Copies `recipes/<name>/` in, plus what its `recipe.json` lists: other recipes, shared files (`utils/cn.ts`), npm packages (added to `package.json` and installed), and a stylesheet (imported in `app/globals.css`). Then wire it in as its README says. |
| `update [<name>…]` | Brings the library's changes into the engine and every recipe in the site, or only the ones named (`engine` for the engine). |

Options: `--ref <branch or tag>` (the library at that version), `--no-install`,
`--no-git`, `--dry-run` (update: show, change nothing), `--force` (see below).
`--help` lists them all.

## What belongs to whom

| In a site | Whose | `update` |
| --- | --- | --- |
| `site.ts`, `shell.tsx`, `app/`, `components/`, `tests/`, config files | yours from the moment the site is created | never touches them |
| `transition/`, `lib/gsap.ts` | the library's, copied in | updates them |
| `recipes/<name>/`, `utils/cn.ts` | the library's, copied in by `add` | updates them |
| `continuum.json` | the CLI's record | rewrites it |

`continuum.json` records each library file's fingerprint when it arrived.
On `update`, each file is compared three ways (then, the site now, the
library now):

| You changed it | The library changed it | `update` |
| --- | --- | --- |
| no | no | nothing |
| no | yes | takes the library's version |
| yes | no | keeps yours |
| yes | yes | **stops**: lists the clash and writes nothing at all |

On a clash, commit or copy your edit somewhere, then run `update --force` to
take the library's version, and put your change back on top. Files the
library adds come in; files it removes go, unless you've edited them. Line
endings don't count as edits (a Windows checkout can change them).

Updates are never automatic: a site stays on the version it was made with
until you run `update`. Run it on a clean git working tree, check the site
(`npm run dev`, `npm run test:e2e`), then commit.

## In this repo

`starter/` uses the engine from the repo root (its `@/` points one folder
up), so the repo's test suite runs the starter's tests against the current
engine. Run the CLI from a clone with `npm run continuum -- <command>`, and
its own tests with `npm run test:cli`.

A recipe is a folder in `recipes/` with a `recipe.json`
([schema](recipe.schema.json)):

```json
{
  "name": "picture",
  "description": "An image in a frame: placeholder, states, parallax…",
  "requires": [],
  "shared": ["utils/cn.ts"],
  "dependencies": ["clsx", "tailwind-merge"],
  "css": "picture.css"
}
```

`requires` names other recipes it imports; `dependencies` takes its version
ranges from this repo's `package.json`. Adding a recipe to the library is
adding a folder: code, README, PROMPT.md, recipe.json.

## Later: a shorter command

`cli/package.json` is ready to publish on its own as `create-continuum` (the
name is free on npm). Then:

```bash
npm create continuum@latest my-site
```

and, if the starter adds it as a dev dependency, `npx continuum add picture`
inside a site. Published on its own, the CLI downloads the library with
`git clone` (`--repo`, `--ref`), so the repo must be public, or readable by
whoever runs it.
