# Maintainer and release lens

Position: amend
Evidence: ran

All commands ran in a scratch copy (`git archive HEAD` of the worktree, pnpm 9.15.9 via npx, Node from PATH). Nothing in the worktree was changed except this file.

## 1. Problem statement against the repository

- Correct: `tsconfig.json` sets `"importHelpers": true`; `package.json` 0.6.3 has no `dependencies` or `peerDependencies` block and no `tslib` devDependency.
- Correct: `pnpm build` emits `require("tslib")` in exactly one file, `bin/index.js`, and the only helper used is `tslib_1.__importDefault` (`grep -ho 'tslib_1\.__[a-zA-Z]*' bin/*.js` → `1 tslib_1.__importDefault`). The plan says "`bin/*.js` files" (plural); it is one file.
- Wrong: Motivation says `tslib` "reaches the lockfile only through `rxjs`". `pnpm-lock.yaml:5263-5266` shows `synckit@0.8.8 → tslib: 2.6.2` as well, and `pnpm-lock.yaml:5329-5331` shows `tsutils@3.21.0 → tslib: 1.14.1`. Fix the sentence to "only transitively (rxjs, synckit; tsutils pulls 1.14.1)".
- Imprecise: "fails with `Calling require for "tslib"` on every import" is the Vitest browser-mode message from the issue. Plain Node gives `Error: Cannot find module 'tslib'` (reproduced, see 2). State both, or say "fails to resolve `tslib`".
- Branch is stale: `git log feature/tslib-is-required-at-runtime-but..main` → `ad0731f E Exclude .worktrees and docs/plans from the license header check`, `ab44f63 d Move Architecture and Release Process into docs/rules spokes`. On this branch `docs/rules/release.md` does not exist and the release process still lives in `AGENTS.md:48-52`; on main it is in `docs/rules/release.md` (same three steps). The plan's reference to "the release process in `AGENTS.md`" is stale against main.
- Status says `Type: feature` and the branch uses `feature/`, but the change is a bugfix (`Changelog` line is `Bugfix :pill:`, Plot Config offers `bug/`). Cosmetic, but the type should be `bug`.

## 2. Does the approach fix the failure, and does the verification prove it

- Before fix (HEAD tarball, `pnpm pack`): empty npm project → `npm i <tgz>` → `node -e 'require("@quatico/dom-serializer")'` → `Error: Cannot find module 'tslib'`. Same failure in an empty pnpm project (`pnpm add <tgz>`).
- After fix (`"dependencies": {"tslib": "^2"}`, `pnpm install`): `pnpm install --frozen-lockfile` exit 0; `pnpm lint` 0, `pnpm test` 0, `pnpm build` 0; npm consumer gets `node_modules/tslib` and `require` returns `[ 'DomSerializer', 'createSerializer', 'renderToString' ]`; pnpm consumer returns the same keys.
- Lockfile delta is exactly 4 lines in `importers['.']` (`dependencies: tslib: specifier ^2, version 2.6.2`); no new packages resolved. Plan claim "manifest and `pnpm-lock.yaml` only" holds.
- Verification gap: the plan's step only runs the fixed tarball. Amend it to run the same smoke test on the unfixed tarball first (red), then on the fixed one (green), and to cover a pnpm consumer, because the issue names strict installers. Without the red run the check does not prove the fix caused the change.
- Verification gap: the check is manual and leaves no regression guard. Acceptable for this slice; a CI pack-and-require step is a possible follow-up, not a merge blocker.

## 3. What the plan leaves out for landing on this repository's rules

- Rebase onto main before implementation. On HEAD, `pnpm license:check` fails: `License not found in docs/plans/2026-12-18-tslib-is-required-at-runtime-but.md` and `docs/plans/active/tslib-is-required-at-runtime-but.md`. `license:check` is in the Definition of Done (`AGENTS.md:65`) and in `pnpm dist`, which `prepublishOnly` runs during `npm publish` in `npm-publish.yml`. main commit `ad0731f` adds `docs/plans` to `license-config.json` ignores and fixes it. The plan must name the rebase as its first step.
- `Release-Notes.md:15-19`: `## [Unreleased]` holds `### Changed` with three `TBD` placeholder lines. The plan says "add the entry under `## [Unreleased]`" but must say how: replace the `Bugfix :pill:: TBD` line, or add a `### Fixed` section as 0.6.2 did (`Release-Notes.md`, `## [0.6.2]`). Leaving the TBD lines produces a release body with placeholders, because `ffurrer2/extract-release-notes` copies the section verbatim.
- Commit message: the slice names no commit subject. Pre-Commit Checklist requires Arlo notation; propose `B Declare tslib as a runtime dependency` (bugfix, verified by the pack smoke test, not provably safe by tooling).
- PR CI (`continuous-build-multi.yml`) runs on this change because `package.json` and `pnpm-lock.yaml` are not `**.md`; it runs lint, test, build only, not `license:check`. The license check therefore surfaces only at publish time; one more reason the rebase must be explicit.
- Pre-existing, not this slice: `Release-Notes.md` heading `## [0.6.3]- 2024-08-17` misses a space before the dash.

## 4. Open Points

- `[question-version-range]`: real but low-stakes. Answer `^2`. Evidence: the only emitted helper is `__importDefault`, which every tslib 2.x has (oldest 2.x on npm is `2.0.0`, `npm view tslib@2.0.0 version` → `2.0.0`); `^2` gives consumers the widest dedupe and matches the issue. `^2.6.2` buys nothing today. If a later TypeScript upgrade emits newer helpers, raise the floor then; `tsc` reports a missing helper against the installed tslib at build time.
- `[question-release-bump]`: not an open decision. Adding a runtime dependency with no API or output change is a patch: 0.6.4. The release is a separate step per `docs/rules/release.md` on main (move `[Unreleased]` to `## [0.6.4] - YYYY-MM-DD`, commit `e Upgrades version to 0.6.4`, push tag `v0.6.4`). Record it as decided and keep the version bump out of this slice.

## 5. What changes my position

- To proceed: (a) add the rebase onto main (`ad0731f`) as the first step, (b) correct the "only through `rxjs`" claim, (c) make the verification red-then-green and include a pnpm consumer, (d) say how the `[Unreleased]` TBD lines are handled. Items (a) and (c) are the ones that block my sign-off; (b), (d), the `Type: feature` label and the commit subject are small edits.
- Nothing found argues for reject: option 1 fixes the reported failure for npm and pnpm consumers with a 1-line manifest change and a 4-line lockfile change.
