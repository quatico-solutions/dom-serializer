## Implementation brief — tslib-is-required-at-runtime-but (slice: Declare tslib)

- **Plan (canonical):** `docs/plans/2026-12-18-tslib-is-required-at-runtime-but.md` on `main`
- **Approved:** 2026-12-18, jwloka, in-session
- **Branch:** `bug/declare-tslib-runtime-dependency` (base: `main`)
- **Ends as:** one PR to `main`
- **Review of the code:** per repo convention (GitHub PR; CI runs lint, test, build)

This plan has one slice. Nothing waits on it inside the plan. The 0.6.4 release (version bump, tag) follows after the merge as its own step and is not part of this slice.

### What to build

Published 0.6.3 fails on `require("@quatico/dom-serializer")` in empty npm, pnpm 9 and Yarn 4 PnP consumers (`Cannot find module 'tslib'`), and esbuild reports `Could not resolve "tslib"` (issue #8). The cause: `tsconfig.json` sets `importHelpers: true`, so `bin/index.js` calls `require("tslib")` for `__importDefault`, and `package.json` does not declare `tslib`. The Jest entry `bin/serializer` is not affected.

The fix is one manifest change: add `"tslib": "^2"` to `dependencies` with `npx pnpm@9 add tslib@^2`, then replace `- Bugfix :pill:: TBD` in `Release-Notes.md` with the plan's Changelog line. The plan is canonical; this brief is orientation.

### Settled decisions — do not re-derive them

- **Declare the dependency; do not turn off `importHelpers`.** Option 2 (`importHelpers: false`) was measured: it rewrites `bin/index.js` to inline `__importDefault` and drops `require("tslib")`. It was rejected because option 1 keeps `bin/` byte-identical (`diff -r` before and after shows no difference), and because every later helper would be inlined per file. Leave `tsconfig.json` untouched.
- **Do not change `src/index.ts`.** Replacing the default import/export of `createSerializer` with named ones would avoid the helper, but changes source for a packaging defect. Rejected.
- **Range is `^2`, not `^2.6.2`.** `__importDefault` exists in every tslib 2.x; `^2` gives consumers the widest dedupe. The skeptic juror's `^2.6.2` was considered and declined.
- **Use pnpm 9, not the local pnpm.** Local pnpm is 12; CI uses `pnpm/action-setup` version 9 with `--frozen-lockfile`. A lockfile written by pnpm 12 can fail CI. Expected lockfile diff: about 4 lines in `importers['.']`, no new package resolved (tslib@2.6.2 is already in the lockfile through `rxjs` and `synckit`). A larger diff means the wrong pnpm ran.
- **Smoke test checks resolution, not `node_modules/tslib`.** npm hoists it, pnpm keeps it under `.pnpm`, PnP has no `node_modules`. Use the three `require` lines from the plan's Smoke test section plus the esbuild browser bundle.
- **No version bump in this slice.** Leave `version` at 0.6.3 and leave the Feature and Improvement `TBD` lines in `Release-Notes.md`.

### Done when

The plan's Steps and Smoke test are the specification. The assertions a naive implementation would pass without:

- **Red run before the change** (plan step 2): pack the current tree and confirm the main-entry `require` fails in each consumer. This proves the smoke test detects the defect; a smoke test that never went red proves nothing.
- **Green run after the change** in all three consumers (npm, pnpm 9, Yarn 4 PnP) plus the esbuild bundle. Yarn PnP is the strictest check: it refuses any undeclared access, so a hoisting accident cannot hide a missing declaration.
- **`bin/` output unchanged:** `diff -r` of the build before and after shows no difference. This catches an accidental `tsconfig.json` edit.
- **`bin/serializer` still loads** (third `require` line). This catches a regression on the Jest entry.
- **Lockfile diff is small** (about 4 lines) and `pnpm install --frozen-lockfile` passes with pnpm 9.

Plus the repo's gates: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm license:check` (Definition of Done). No rendered output changes, so no snapshot changes; if a snapshot diff appears, stop and report. Commit as `B Declare tslib as a runtime dependency` with `#8` on the last line (Arlo notation). Run `node /Users/jwloka/.claude/plugins/cache/plot-marketplace/plot/3.0.0/skills/plot/scripts/board/plot-local-checks.mjs` before each push and run what it prints; the suites in the `CI suites` config key run in CI, and a failure there comes back as a correction. The shell gate `scripts/check-shell-lines.sh` refuses a PR whose shell under `skills/` grows; this slice touches no `.sh` file.

Keep smoke-test consumer projects and tarballs outside the repository (e.g. under `mktemp -d`) so they are not committed.

### Bookkeeping

- Push the first real commit as soon as it exists.
- Open the PR with `../plot/scripts/plot-open-pr.sh` (resolve the path from the plot plugin: `/Users/jwloka/.claude/plugins/cache/plot-marketplace/plot/3.0.0/skills/plot/scripts/plot-open-pr.sh`). It titles the PR from the slice heading and records `→ #<number>` in the plan. Do not run `gh pr create`, and do not edit the plan by hand.
- Mention in the PR body that it fixes #8.

### Scope guard

This branch owns `package.json` (`dependencies` only), `pnpm-lock.yaml` and the Bugfix line under `## [Unreleased]` in `Release-Notes.md`.

Other work in flight, verified at dispatch on 2026-12-18:

- `infra/serializer-entry-point-specs` (plan `test-coverage-for-serializer-entry-points`) adds new `src/*.spec.ts` files and extends `src/renderToString.spec.ts` and `src/renderNode.spec.ts`. No file overlap with this slice.
- `feature/tslib-is-required-at-runtime-but` holds this plan's draft and review history; do not build on it.

Out of scope (the plan names them as follow-ups): specs shipped in the tarball through `tsconfig.json` `include`, the missing space in the `## [0.6.3]- 2024-08-17` heading, and a CI pack-and-require check.

If you find something the plan did not anticipate, report it rather than improvising outside scope.
