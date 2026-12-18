# Declare tslib as a runtime dependency

> `bin/index.js` requires `tslib`, but `package.json` does not declare it, so importing the main entry fails wherever no other `tslib` resolves.

## Status

- **State:** Released
- **Type:** bug
- **Sprint:** ship-0-6-4
- **Issue:** #8
- **Assignee:** jwloka
- **Review:** in-session
- **Impl:** own branches
- **Shape:** A — build configuration and package manifest; a technology expert
- **Rounds:** 1
- **Approved:** 2026-12-18, jwloka, in-session
- **Started:** 2026-12-18, Jan Wloka, `bug/declare-tslib-runtime-dependency`
- **Delivered:** 2026-12-18
- **Released:** 2026-12-18, v0.6.4

## Changelog

- Bugfix :pill:: The package declares `tslib` in `dependencies`, so `import … from "@quatico/dom-serializer"` works under npm, pnpm, Yarn PnP and bundlers without `tslib` in the consumer project (issue #8).

## Motivation

`tsconfig.json` sets `importHelpers: true`. With the current source, `pnpm build` emits one `tslib` import: `bin/index.js` calls `require("tslib")` for `tslib_1.__importDefault`, which the default import of `createSerializer` in `src/index.ts` needs. The other 25 emitted `.js` files import no helper.

`package.json` 0.6.3 has no `dependencies` and no `peerDependencies`, and `tslib` is not a devDependency. The lockfile holds `tslib@2.6.2` only transitively (through `rxjs` and `synckit`); `tsutils` pulls `tslib@1.14.1`.

The panel reproduced the failure on published 0.6.3 in empty consumer projects:

| Consumer | Main entry `@quatico/dom-serializer` | Jest entry `@quatico/dom-serializer/bin/serializer` |
|---|---|---|
| npm | `Error: Cannot find module 'tslib'` | loads |
| pnpm 9 | `Error: Cannot find module 'tslib'` | loads |
| Yarn 4 PnP | `tried to access tslib, but it isn't declared in its dependencies` | loads |
| esbuild browser bundle | `Could not resolve "tslib"` | not tested |

Jest users who configure `snapshotSerializers: ["@quatico/dom-serializer/bin/serializer"]` are not affected. Users who import from the main entry, as the README shows for `DomSerializer` and `renderToString`, are affected. The reporter's Vitest browser-mode error (`Calling require for "tslib"`) is the bundler row. The reporter's workaround is to add `tslib` to the consumer project.

## Design

### Approach

Add `"tslib": "^2"` to `dependencies`. `importHelpers` stays on, and the emitted `bin/` output stays identical (`diff -r` before and after: no difference). `pnpm-lock.yaml` changes by 4 lines in `importers['.']` and resolves no new package.

Option 2, `importHelpers: false`, is rejected. Measured: it changes one emitted file, `bin/index.js`, which inlines `__importDefault` in 3 lines and drops `require("tslib")`. It removes the runtime dependency. The plan keeps option 1 for two reasons:

- Option 1 keeps the emitted output identical, so this release changes the manifest and nothing that runs.
- With option 2, every later source change that needs a helper inlines it into each file that uses it. With option 1, the declared dependency covers it.

A third option, replacing the default import and export of `createSerializer` with named ones so that no helper is emitted, changes the source for a packaging defect and is not taken.

### Steps

1. Cut `bug/declare-tslib-runtime-dependency` from `main`, which carries `ad0731f` (`docs/plans` in the license-check ignore list) and the `docs/rules/` spokes.
2. Pack the current tree (`npx pnpm@9 build`, `npx pnpm@9 pack`) and run the smoke test below against it. The main-entry `require` must fail in each consumer. This is the red run.
3. Run `npx pnpm@9 add tslib@^2`. Use pnpm 9: CI installs with `pnpm/action-setup` version 9 and `--frozen-lockfile`, and the local pnpm is 12.
4. In `Release-Notes.md` `## [Unreleased]`, replace the line `- Bugfix :pill:: TBD` with the Changelog line above. Leave the other two `TBD` lines for the release.
5. Pack again and run the smoke test. The main-entry `require` must succeed in each consumer. This is the green run.
6. Run the Definition of Done: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm license:check`.
7. Commit as `B Declare tslib as a runtime dependency` with `#8` on the last line, and open a PR from `bug/declare-tslib-runtime-dependency` into `main`.

### Smoke test

Install the tarball into three empty projects: npm, pnpm 9 and Yarn 4 with PnP. In each, run:

```js
require("@quatico/dom-serializer");
require.resolve("tslib", { paths: [require.resolve("@quatico/dom-serializer")] });
require("@quatico/dom-serializer/bin/serializer");
```

Do not check for `node_modules/tslib`: npm hoists it, pnpm stores it under `.pnpm`, and PnP has no `node_modules`. In addition, build `import { renderToString } from "@quatico/dom-serializer"` with `esbuild --bundle --platform=browser --format=esm`. Red: the first two lines throw and esbuild reports `Could not resolve "tslib"`. Green: all lines succeed and the bundle builds.

### Kept behaviour

- Compiled output keeps its `tslib` helper import — `tsconfig.json` `importHelpers`, emitted to `bin/index.js` by `pnpm build`.
- The Jest entry `bin/serializer` keeps loading without `tslib` — `src/serializer.ts`.
- The public API stays `DomSerializer`, `RenderOptions`, `createSerializer`, `renderToString` — `src/index.ts`.
- Rendered markup is unchanged — `src/renderToString.ts` and the `src/*.spec.ts` inline snapshots.
- The published file set stays the same — `files` in `package.json`.

### Open Points

- [x] `[question-version-range]` Decided: `^2`. The only emitted helper, `__importDefault`, exists in every tslib 2.x, and `^2` gives consumers the widest dedupe. A later TypeScript upgrade that emits a newer helper (for example, `using` needs tslib 2.6) raises the floor in the same change. The skeptic juror preferred `^2.6.2`; see the panel moderation.
- [x] `[question-release-bump]` Decided: patch 0.6.4, released after this PR merges as its own step per `docs/rules/release.md` (move `[Unreleased]` to `## [0.6.4]`, commit `e Upgrades version to 0.6.4`, push tag `v0.6.4`). The version bump is not part of this slice.

## Slices

### Declare tslib (Branch: bug/declare-tslib-runtime-dependency, PR: #9)

- `bug/declare-tslib-runtime-dependency` — Add `tslib` to `dependencies` with pnpm 9, replace the Bugfix `TBD` line in `Release-Notes.md`, verify red then green with the smoke test <!-- builds: tslib runtime dependency in package.json -->

## Notes

- Source: https://github.com/quatico-solutions/dom-serializer/issues/8.
- Panel round 1: `.plot/panels/2026-12-18-tslib-is-required-at-runtime-but/panel.md` (unanimous amend; this version applies the amendments).
- The plan was drafted and reviewed on `feature/tslib-is-required-at-runtime-but`. The implementation slice runs on `bug/declare-tslib-runtime-dependency`, so the fleet can dispatch it (`Impl: own branches`).
- Out of scope, worth an issue: `tsconfig.json` `include: ["src/*.ts"]` compiles the specs, so the tarball ships `bin/*.spec.js`, `bin/*.spec.d.ts` and `bin/tsconfig.tsbuildinfo`. `Release-Notes.md` heading `## [0.6.3]- 2024-08-17` lacks a space before the dash.
- Possible follow-up: a CI step that packs the package and requires the main entry in a pnpm consumer, so that a future undeclared runtime import fails the PR.
