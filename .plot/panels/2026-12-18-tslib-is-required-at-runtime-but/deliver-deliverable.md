# Delivery juror: Deliverable lens

Position: supported
Evidence: executed

Every deliverable the plan names appears in the merged diff of PR #9 (merge cfb5f1c, ancestor of origin/main). I found no refuting evidence.

## Findings per deliverable

- **Approach** — supported. `package.json` adds `"dependencies": { "tslib": "^2" }`. `tsconfig.json` on main still has `"importHelpers": true`. `pnpm-lock.yaml` changes by exactly 4 added lines under `importers['.']` (`dependencies: tslib: specifier ^2, version 2.6.2`). The package entries `tslib@1.14.1` and `tslib@2.6.2` exist both before (lines 2362/2365, 5325/5327) and after (2366/2369, 5329/5331); no other line in the lockfile changes, so no new package resolves.
- **Step 1 (branch from main with ad0731f)** — supported. Branch base is main@17d3886; `git merge-base --is-ancestor ad0731f 2970d4e` succeeds.
- **Step 2 (red run)** — supported only by the PR body table; not reproduced by me. Not visible in a diff by nature.
- **Step 3 (pnpm 9 add)** — supported. Lockfile shape matches pnpm 9 (`specifier`/`version`); `pnpm@9 install --frozen-lockfile` on the merged tree passes.
- **Step 4 (Release-Notes)** — supported. Hunk replaces `- Bugfix :pill:: TBD` with the plan's Changelog line verbatim; the Feature and Improvement `TBD` lines stay.
- **Step 5 (green run)** — supported for npm and pnpm 9 by my own run (see Executed); Yarn 4 PnP and esbuild only per PR body.
- **Step 6 (Definition of Done)** — partly executed: `pnpm build` passes on the merged tree. lint, test and license:check only per PR body.
- **Step 7 (commit and PR)** — supported. Commit 2970d4e headline is `B Declare tslib as a runtime dependency`; `#8` is the last line of the body before the `Co-Authored-By` trailer (a git trailer, not message content). PR #9 is from `bug/declare-tslib-runtime-dependency` into `main`. The PR also carries a `plot: claim` commit (2f7c427) that changes no file in the PR diff.
- **Smoke test** — supported for npm and pnpm 9: in empty consumers, `require` of the main entry, `require.resolve("tslib", …)` from the package, and `require` of `bin/serializer` all succeed. Yarn PnP and esbuild not executed by me.
- **Kept behaviour** — supported. PR diff touches only `Release-Notes.md`, `package.json`, `pnpm-lock.yaml`: no `src/`, `tsconfig.json`, or `files` change. The build of the merged tree still emits `require("tslib")` in `bin/index.js` only.
- **Changelog** — supported (see Step 4).

Minor observation, not refuting: pnpm 9 consumer resolved `tslib@2.9.1` (latest within `^2`), as `^2` intends.

## Executed

- `gh pr view 9 --json title,body,files,commits,mergeCommit,state`, `gh pr diff 9`
- `git merge-base --is-ancestor cfb5f1c origin/main`, `git merge-base --is-ancestor ad0731f 2970d4e`
- `git log -1 --format=%B 2970d4e`, `git diff --stat` of the commit and the merge
- `git diff 2970d4e^ 2970d4e -- pnpm-lock.yaml`; grep of `tslib@` package keys in the lockfile before and after
- In scratchpad copy of cfb5f1c (`git archive`): `pnpm@9 install --frozen-lockfile` (exit 0), `pnpm@9 build` (exit 0), grep `require("tslib")` in `bin/*.js` (only `bin/index.js`), `pnpm@9 pack`; packed `package.json` lists `tslib: ^2`
- npm and pnpm 9 empty consumers: installed the tarball, ran the three smoke-test lines; all succeed

## Read

- The plan `docs/plans/2026-12-18-tslib-is-required-at-runtime-but.md`
- PR #9 body (red/green table, Yarn PnP and esbuild results, lint/test/license:check results)
- `package.json`, `Release-Notes.md`, `tsconfig.json` on origin/main
