Position: amend
Evidence: ran

Lens: npm consumer (npm, pnpm, Yarn PnP; Jest `snapshotSerializers` and application imports). Scratch work in /private/tmp/claude-501/s/442866879500/scratchpad/juror-consumer/ (worktree archive, pnpm@9 install/build/pack, empty consumer projects).

## 1. Problem statement against the repository

- Correct: `tsconfig.json` sets `"importHelpers": true`; `package.json` has no `dependencies` or `peerDependencies`; `tslib` is no devDependency.
- Wrong: "The compiled `bin/*.js` files call `require("tslib")`". `grep -l 'require("tslib")' bin/*.js` after `pnpm build` returns only `bin/index.js`; the only helper is `tslib_1.__importDefault` (1 use). The plan's own one-line summary says `bin/index.js` and is correct; Motivation contradicts it.
- Wrong: "fails ... on every import". The Jest entry `bin/serializer.js` requires only `./DomSerializer`. Published 0.6.3: `require('@quatico/dom-serializer/bin/serializer')` prints `serializer OK` under npm, pnpm and Yarn PnP; only `require('@quatico/dom-serializer')` (main) fails. README line 35 (`snapshotSerializers: ["@quatico/dom-serializer/bin/serializer"]`) users are not affected; README line 59 (`import { DomSerializer } from "@quatico/dom-serializer"`) users and the reporter's Vitest case are.
- Wrong: "reaches the lockfile only through `rxjs`". `pnpm-lock.yaml` lines 5262-5265: `synckit@0.8.8` also depends on `tslib: 2.6.2`; line 5331: `tsutils` pulls `tslib@1.14.1`.
- Correct: `^2` resolves to the locked 2.6.2. With `"tslib": "^2"` added, `pnpm@9 install` changes `pnpm-lock.yaml` by 4 lines only (importer `dependencies: tslib: specifier ^2, version 2.6.2`), no new package entries.
- Correct: `bin/` output stays identical. `diff -r -x tsconfig.tsbuildinfo` before/after the change: no difference.
- Side fact (not in scope, but the plan claims the file set "stays the same"): the tarball already ships `bin/*.spec.js`, `bin/*.spec.d.ts` and `bin/tsconfig.tsbuildinfo` because `tsconfig.json` `include: ["src/*.ts"]` compiles specs. Unchanged by this plan; worth a separate issue.

## 2. Does the approach fix the failure, and does the verification prove it

- Before (published 0.6.3, empty project): npm `Error: Cannot find module 'tslib'`; pnpm@9 same; Yarn 4.19 PnP `@quatico/dom-serializer tried to access tslib, but it isn't declared in its dependencies`; esbuild `--bundle --platform=browser --format=esm` `✘ [ERROR] Could not resolve "tslib"` (the bundler path behind the reporter's Vitest browser-mode error).
- After (`pnpm pack` of the patched copy, empty project): npm `main OK DomSerializer,createSerializer,renderToString`, tslib at `node_modules/tslib`; pnpm@9 `main OK`, tslib at `node_modules/.pnpm/tslib@2.9.1/...`; Yarn PnP `main OK`; esbuild bundle builds and runs (`function`). Option 1 fixes every consumer the plan names.
- Gap: the plan's verification installs with npm only. npm hoists, so it cannot distinguish "declared" from "happens to be resolvable"; the strict installers the issue names (pnpm, Yarn PnP) are the real test. Add pnpm and Yarn PnP installs of the tarball to the verification step.
- Gap: the verification has no "before" run. Require the same smoke test against the unpatched tarball (or published 0.6.3) to fail first, so the step proves the change and not the environment.
- Gap: "confirm `tslib` is installed beside it" is not a check that holds across installers (npm: hoisted `node_modules/tslib`; pnpm: `.pnpm` sibling; PnP: no `node_modules`). Replace it with `require('@quatico/dom-serializer')` succeeding and `require.resolve('tslib', { paths: [require.resolve('@quatico/dom-serializer')] })` resolving.
- Gap: the verification is manual and one-off. Nothing in CI (`continuous-build-multi.yml` runs lint/test/build only) stops a future undeclared runtime import. Optional but cheap: a pack-and-require smoke step.

## 3. What the plan leaves out for this repository's rules

- The branch is 3 commits behind `main` (`git log HEAD..main`: f8630bb, ad0731f, ab44f63). On this branch `pnpm license:check` (a Definition of Done item) fails: `License not found in docs/plans/2026-12-18-tslib-is-required-at-runtime-but.md` and `docs/plans/active/tslib-is-required-at-runtime-but.md`. `main` ad0731f adds `docs/plans` to `license-config.json` ignore. The plan must name a rebase onto `main` before implementation, or DoD fails.
- `docs/rules/release.md`, which the panel brief cites, exists only on `main` (ab44f63); on this branch the release process is still inline in AGENTS.md. Same rebase fixes it; the plan's reference "The release process in `AGENTS.md`" goes stale after rebase.
- `Release-Notes.md` `## [Unreleased]` holds `Bugfix :pill:: TBD` placeholders; the slice must replace the placeholder line, not append beside it.
- The lockfile must be regenerated with pnpm 9 (`lockfileVersion: '9.0'`, CI uses `pnpm/action-setup@v3` `version: 9` with `--frozen-lockfile`). The local pnpm is 12.29.0; the plan does not name the pnpm version. Add "use pnpm 9 (`npx pnpm@9 install`)" to the slice.
- Plan metadata: `Type: feature` while the changelog line and the issue are a bugfix; AGENTS.md offers a `bug/` prefix. Cosmetic, does not block.
- Pre-Commit Checklist items (lint, test, build, license:check, Arlo commit letter `B`) are not listed in the slice; the DoD covers them, so this is a reminder, not a blocker.

## 4. Open Points

- `[question-version-range]`: a real but low-stakes choice; answer `^2`. Evidence: the only emitted helper is `__importDefault`, present across tslib 2.x; `^2` gives the widest dedupe with consumer trees (pnpm consumer resolved 2.9.1, the repo lock 2.6.2, both work). `^2.6.2` only matters once the source uses syntax that needs a newer helper (e.g. `using` needs tslib >= 2.6); the build now type-checks helpers against the declared tslib, so revisit then. Not `peerDependencies`: tslib is an implementation detail of the emit, and a peer would push the workaround onto every consumer.
- `[question-release-bump]`: a real decision, because without a publish no registry consumer gets the fix. Answer: patch 0.6.4. Evidence: adding a runtime dependency is non-breaking; `Release-Notes.md` 0.6.2 is a precedent ("Bugfix release to address installation issues"). Keep it a separate `e Upgrades version to 0.6.4` commit plus tag `v0.6.4` per the release process; the plan should say whether that happens in this plan or as a follow-up.

## 5. What would change my position to proceed

- Correct the three factual errors in Motivation (only `bin/index.js`; Jest serializer entry unaffected; `rxjs` and `synckit`).
- Add rebase onto `main` (license:check DoD) and "pnpm 9" to the slice.
- Extend verification to a before/after run with npm, pnpm and Yarn PnP, using `require` success instead of "installed beside it".
- Decide the two Open Points as above.
- The approach itself (Option 1, `"tslib": "^2"` in `dependencies`) needs no change: verified working in all three installers and the esbuild browser bundle.
