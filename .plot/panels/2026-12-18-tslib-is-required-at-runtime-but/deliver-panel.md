# Delivery panel — tslib-is-required-at-runtime-but

Delivery round, 2026-12-18, on merge commit `cfb5f1c` (PR #9). Lenses: deliverable, behaviour, changelog. Reconciliation: **unanimous `supported`**. Every juror committed `Evidence: executed`.

## What each juror looked at

- **Deliverable:** read the PR #9 diff and commit `2970d4e`. Built and packed `cfb5f1c` and ran the smoke test in npm and pnpm 9 consumers. Took the red run, Yarn PnP and esbuild from the PR body.
- **Behaviour:** built and packed both `cfb5f1c` and its parent `114a01b`. The red run fails as the plan predicts in npm, pnpm 9, Yarn 4.19.0 PnP and esbuild. The green run passes all three smoke lines in all three package managers, and the esbuild browser bundle builds (32.9 kB). `bin/serializer` loads in every consumer. Lint, test (78 tests, 67 snapshots), build and license:check exit 0. The tarball file lists are identical (108 entries).
- **Changelog:** compared the `Release-Notes.md` entry with the plan's Changelog line (identical) and the two remaining `TBD` lines (kept). The only external runtime import in `bin/` is `require("tslib")`. A consumer pinned to `tslib@2.0.0`, the floor of `^2`, works.

## Deviations from the plan text

Neither changes what ships; both are recorded for the next reader.

- The plan claims `diff -r` of `bin/` is empty. `bin/tsconfig.tsbuildinfo` differs; every `.js` and `.d.ts` file is identical. The PR body states this.
- Step 7 asks for `#8` on the last line. In `2970d4e`, a `Co-Authored-By` trailer follows `#8`.

## Shared blind spot

All three lenses tested the package as built from this repository. None installed the package from the npm registry, so the published 0.6.4 tarball is unchecked until it exists. The release workflow publishes what `pnpm publish-npm` builds in CI, not the tarball the jurors packed.
