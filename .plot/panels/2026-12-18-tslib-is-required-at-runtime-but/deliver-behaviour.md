# Delivery juror: behaviour

Position: supported
Evidence: executed

Lens: behaviour. The juror built and packed the merge commit `cfb5f1c8` and its first parent `114a01b` in fresh clones under `/private/tmp/claude-501/s/442866879500/scratchpad/juror-behaviour/` and ran the plan's smoke test in every consumer the plan names. The refutation attempt failed: every red run fails as predicted, and every green run passes.

## Findings per deliverable

- **Approach** — supported. PR #9 adds `"dependencies": { "tslib": "^2" }` to `package.json`. `pnpm-lock.yaml` gains 4 lines in `importers['.']` (`specifier: ^2`, `version: 2.6.2`) and resolves no new package. `tsconfig.json` keeps `"importHelpers": true`. The packed `package.json` in the tarball carries the dependency.
- **Step 1 (branch from main with `ad0731f`)** — supported. `git merge-base --is-ancestor ad0731f 2970d4e` succeeds.
- **Step 2 (red run)** — supported by reproduction. At `114a01b` the main entry and the `tslib` resolve fail in npm, pnpm 9 and Yarn 4 PnP; esbuild reports `Could not resolve "tslib"`. The juror cannot observe that the implementer ran it, but the PR body table matches the juror's output line for line.
- **Step 3 (`pnpm@9 add tslib@^2`)** — supported. `pnpm install --frozen-lockfile` with pnpm 9 succeeds at the merge commit, so manifest and lockfile agree.
- **Step 4 (Release-Notes)** — supported. `## [Unreleased]` holds the exact Changelog line; the Feature and Improvement `TBD` lines remain.
- **Step 5 (green run)** — supported. See the smoke test below.
- **Step 6 (Definition of Done)** — supported. lint, test, build and license:check exit 0 at `cfb5f1c8`; lint changes no file (`git status --porcelain` is empty).
- **Step 7 (commit and PR)** — supported, with one deviation. Commit `2970d4e` is `B Declare tslib as a runtime dependency`; `#8` is on its own line, but the `Co-Authored-By` trailer follows it, so `#8` is not literally the last line. PR #9 runs from `bug/declare-tslib-runtime-dependency` into `main`.
- **Smoke test** — supported. Green: all three lines succeed in npm, pnpm 9 and Yarn 4.19.0 PnP, and the esbuild browser bundle builds (32.9 kB). Red: the first two lines throw and esbuild fails, as the plan predicts.
- **Kept: `tslib` helper import** — supported. `bin/index.js` is the only emitted file with `require("tslib")`.
- **Kept: `bin/serializer` loads without `tslib`** — supported. It loads in all three red consumers, where `tslib` is absent.
- **Kept: public API and rendered markup** — supported. `git diff 114a01b cfb5f1c8 -- src tsconfig.json` is empty; 78 tests and 67 snapshots pass without snapshot changes.
- **Kept: emitted output identical** — supported with one deviation from the plan text. `diff -r` of `bin/` shows only `bin/tsconfig.tsbuildinfo` differing; all `.js` and `.d.ts` files are identical. The plan states "no difference"; the PR body discloses the `tsbuildinfo` change. `tsbuildinfo` is not runtime code.
- **Kept: published file set** — supported. `tar tzf` lists of red and green tarballs are identical (108 entries).
- **Changelog** — supported. See Step 4.

## Executed

- `git clone` of the repo twice; `checkout cfb5f1c8` (green) and `cfb5f1c8^1` = `114a01b` (red).
- `npx -y pnpm@9 install --frozen-lockfile && npx -y pnpm@9 build && npx -y pnpm@9 pack` in both: all exit 0, `quatico-dom-serializer-0.6.3.tgz`.
- `diff -rq red/bin green/bin`: `Files red/bin/tsconfig.tsbuildinfo and green/bin/tsconfig.tsbuildinfo differ` (only line); with `-x tsconfig.tsbuildinfo`: exit 0.
- `diff <(tar tzf red) <(tar tzf green)`: exit 0, 108 entries. Packed `package.json`: `"dependencies": { "tslib": "^2" }`.
- Smoke test (Node 26.13.1), red npm and pnpm 9: `main FAIL Cannot find module 'tslib'`, `resolve-tslib FAIL Cannot find module 'tslib'`, `serializer OK`.
- Smoke test, red Yarn 4.19.0 PnP (via `npx -y @yarnpkg/cli-dist@4`, `.pnp.cjs` present): `main FAIL @quatico/dom-serializer tried to access tslib, but it isn't declared in its dependencies`, same for resolve, `serializer OK`.
- Smoke test, green npm: `main OK`, `resolve-tslib OK node_modules/tslib/tslib.js`, `serializer OK`.
- Smoke test, green pnpm 9: `main OK`, `resolve-tslib OK node_modules/.pnpm/tslib@2.9.1/...`, `serializer OK`.
- Smoke test, green Yarn 4 PnP: `main OK`, `resolve-tslib OK .yarn/cache/tslib-npm-2.9.1-...zip/node_modules/tslib/tslib.js`, `serializer OK`.
- `npx -y esbuild@0.28 entry.mjs --bundle --platform=browser --format=esm`: red `✘ [ERROR] Could not resolve "tslib"`; green `out.js 32.9kb`.
- DoD at `cfb5f1c8`: `pnpm lint` exit 0 (no file changed); `pnpm test` exit 0, `Tests: 78 passed`, `Snapshots: 67 passed`; `pnpm build` exit 0; `pnpm license:check` exit 0, `All files have licenses.`
- `git merge-base --is-ancestor ad0731f 2970d4e`: true. `git diff --stat 114a01b cfb5f1c8`: 3 files, `Release-Notes.md`, `package.json`, `pnpm-lock.yaml`.

## Read

- The plan `docs/plans/2026-12-18-tslib-is-required-at-runtime-but.md`.
- `gh pr view 9` (title, body, files, commits) and `gh pr diff 9`.
- `tsconfig.json` `importHelpers`; `Release-Notes.md` at `cfb5f1c8`; commit message of `2970d4e`.
