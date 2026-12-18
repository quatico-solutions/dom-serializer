# Skeptic verdict (build configuration)

Position: amend
Evidence: ran

Scratch build: `git archive HEAD` into `/private/tmp/claude-501/s/442866879500/scratchpad/juror-skeptic/repo`, `pnpm@9 install --frozen-lockfile`, `pnpm@9 build` (tsc 5.4.5).

## 1. Problem statement against the repository

- True: `tsconfig.json:24` sets `importHelpers: true`; `package.json` (0.6.3) has no `dependencies`/`peerDependencies` and no `tslib` devDependency.
- Imprecise: "The compiled `bin/*.js` files call `require("tslib")`" — only 1 of 26 emitted `.js` files does. `grep -l 'require("tslib")' bin/*.js` returns `bin/index.js` only; the sole helper call is `tslib_1.__importDefault` (bin/index.js:13), caused by the default import at `src/index.ts:9` (`import createSerializer from "./createSerializer"` with `esModuleInterop`). target es2015, `downlevelIteration` and `emitDecoratorMetadata` emit no other helper with this source.
- False: "reaches the lockfile only through `rxjs`". `pnpm-lock.yaml:5263-5265` shows `synckit@0.8.8` also depends on `tslib: 2.6.2`, and `pnpm-lock.yaml:5329-5331` shows `tsutils@3.21.0` pulls `tslib@1.14.1`.
- Overstated: "fails ... on every import". Ran `node -e 'require("@quatico/dom-serializer/bin/serializer")'` in a clean npm consumer of the current tarball: it loads. Only the main entry (`bin/index.js`) fails with `MODULE_NOT_FOUND`.
- True: the `^2` range resolves to the locked 2.6.2. Ran `pnpm@9 add tslib@^2` in scratch: lockfile diff is +4 lines in `importers['.'].dependencies` (`specifier: ^2`, `version: 2.6.2`), no new package entry.

## 2. Does the approach fix the failure, and does the verification prove it

- Option 1 fixes it. Ran: current tarball in an empty npm project → `require("@quatico/dom-serializer")` throws `MODULE_NOT_FOUND` for tslib; patched tarball → npm installs `tslib` beside it and the require returns `DomSerializer, createSerializer, renderToString`. Same result in an empty pnpm 9 consumer (strict layout).
- Reporter's path (Vitest browser mode, esbuild pre-bundle) also fixed. Ran `esbuild --bundle --format=esm --platform=browser` on `import {renderToString} from "@quatico/dom-serializer"`: current tarball → build error `Could not resolve "tslib"`; patched tarball → bundle builds and runs.
- Verification gap: the plan has no red step. Add "install the current 0.6.3 tarball into an empty directory and observe the `tslib` failure" before the green step, otherwise "tslib installed beside it" proves the manifest, not the fix.
- Verification gap: the plan names npm only, but Motivation names pnpm and Yarn PnP. Add one pnpm consumer run (cheap, proven above) or drop the claim.
- Verification gap: the browser/bundler path that the issue reports is not exercised. Add the esbuild browser bundle check above, or state that node `require` stands in for it.

## 3. What the plan omits for this repository's rules

- Blocking: `pnpm license:check` (Definition of Done, Pre-Commit Checklist) fails on this branch's HEAD. Ran it in scratch: `License not found in docs/plans/2026-12-18-tslib-is-required-at-runtime-but.md` and `docs/plans/active/tslib-is-required-at-runtime-but.md`. `license-config.json` ignores `.plot` and `CLAUDE.md` but not `docs/plans`. With `Impl: same branch`, the slice cannot meet DoD until the plan files get the MIT header (Critical Rule 3) or `docs/plans` is added to the ignore list.
- The plan's verification lists only build/pack/install; it must also name the DoD commands `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm license:check`.
- `Release-Notes.md` `## [Unreleased]` holds `- Bugfix :pill:: TBD`; the slice must replace that placeholder, not add a second Bugfix line.
- `docs/rules/release.md` does not exist (`ls docs` → `plans` only); the release rules live in `AGENTS.md` `## Release Process`. The plan correctly cites AGENTS.md.
- Inconsistency: `Type: feature` and branch `feature/` for a change the plan's own Changelog labels Bugfix; AGENTS.md offers the `bug/` prefix. Cosmetic, not blocking.
- Out of scope but visible: `tsconfig.json` `include: ["src/*.ts"]` compiles the `*.spec.ts` files into `bin/`, and the tarball ships 11 `bin/*.spec.js` files plus `bin/tsconfig.tsbuildinfo`. The "published file set stays the same" claim is true; worth a separate issue.

## 4. Open Points

- `[question-version-range]` is a real but small decision. Answer: `^2.6.2`. Today `__importDefault` exists since tslib 1.10, so `^2` works; but tsc type-checks emitted helpers against the installed devtree tslib (2.6.2), and newer TS emits helpers that only exist in later 2.x (e.g. `__addDisposableResource` in 2.6). A floor equal to the version the build is checked against prevents a consumer deduping to an older 2.x. Cost is zero: the lockfile already resolves 2.6.2, and `pnpm add tslib` writes `^2.6.2` by default.
- `[question-release-bump]` is not a decision for this plan. AGENTS.md `## Release Process` step 2 puts the bump in a separate `e Upgrades version to x.y.z` commit at release time. Answer: patch 0.6.4 (adding a runtime dependency that already resolves is a fix), done by the release, not in this slice. Remove it from Open Points or mark it as a release note.

## 5. Option 2 rejection and what would change my position

- Option 2 was rejected on false grounds. Ran `tsc --importHelpers false` into a second outDir and diffed: exactly one file changes (`bin/index.js`), +3 lines inlining `__importDefault`, −1 `require("tslib")`. "Every emitted file grows and the compiled output changes" is wrong for this source. Option 2 removes the runtime dependency entirely and is the more robust fix for bundler/browser consumers.
- Option 1 is still acceptable (it is the reporter's first suggestion and verified above); the plan must state the real trade-off: option 1 adds a dependency, option 2 changes 3 lines of one emitted file and drops `tslib` from the consumer tree. A third option exists: replace the default import/export of `createSerializer` so no helper is emitted at all.
- Findings that move me to proceed if fixed: (a) license:check failure on the plan files; (b) correct the rxjs-only, every-file and every-import claims; (c) restate the option 2 rejection with the measured diff; (d) add a red step and the DoD commands to verification. The Open Point answers are recommendations, not blockers.
