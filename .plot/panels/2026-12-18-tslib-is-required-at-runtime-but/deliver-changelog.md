# Delivery juror: Changelog

Position: supported
Evidence: executed

## Findings

- **Changelog line vs. Release-Notes entry:** supported. The `## Changelog` line in the plan and the line PR #9 put under `## [Unreleased]` in `Release-Notes.md` are identical, character for character (hunk `@@ -16,7 +16,7 @@`).
- **Entry vs. diff:** supported. The entry claims one change, "declares `tslib` in `dependencies`". The diff adds `"dependencies": { "tslib": "^2" }` to `package.json` and 4 lines in `pnpm-lock.yaml` `importers['.']`. No other file changes, so the entry neither omits nor overstates a change.
- **Claim "works without tslib in the consumer project":** supported. At `cfb5f1c`, `pnpm build` emits 105 files in `bin/`. The only non-relative `require`/`import` in `bin/*.js` is `require("tslib")` in `bin/index.js`. `tslib` is in `dependencies`; no other undeclared runtime package exists. `bin/*.d.ts` import no external package.
- **Declared range `^2`:** supported. An npm consumer with `overrides: { tslib: "2.0.0" }` (lowest version in `^2`) loads the main entry, so the range floor provides `__importDefault`.
- **npm / pnpm / bundler sub-claims:** supported by execution: npm consumer loads main entry, resolves `tslib` from the package and loads `bin/serializer`; pnpm 9 consumer loads main entry; `esbuild --bundle --platform=browser --format=esm` builds. Yarn PnP sub-claim: not executed by this juror; it follows from the declared dependency, and the PR body reports Yarn 4.19.0 PnP OK.
- **Step 4 (replace exactly the Bugfix TBD line):** supported. The diff is 1 addition, 1 deletion: `- Bugfix :pill:: TBD` replaced. `Feature :sparkles:: TBD` and `Improvement :gift_heart:: TBD` remain at `cfb5f1c`.
- **Keep-a-changelog style:** supported. The entry uses the `- Bugfix :pill:: …` prefix under `### Changed`, as the 0.6.3 entries do. Minor: the 0.6.2 section files bugfixes under `### Fixed`; the `[Unreleased]` template puts all three kinds under `### Changed`, and the PR follows the template. Not a refutation.
- **Approach, Steps 1-3, 5-7, Smoke test, Kept behaviour:** outside this lens. Observed in passing: commit `2970d4e` subject is `B Declare tslib as a runtime dependency` with `#8` before the trailer (step 7); `files` in `package.json` is unchanged (Kept behaviour); `bin/serializer` loads (Kept behaviour).

Executed:

- `gh pr view 9 --json title,body,files,commits`, `gh pr diff 9`
- `git show cfb5f1c:Release-Notes.md`, `git show cfb5f1c:package.json`, `git log -- Release-Notes.md`
- `git archive cfb5f1c` into scratchpad; `pnpm@9 install --frozen-lockfile` (exit 0); `pnpm@9 build` (exit 0)
- `grep` of `bin/*.js` and `bin/*.d.ts` for non-relative `require`/`import`: only `require("tslib")` in `bin/index.js`
- `pnpm@9 pack`; npm consumer: main entry, `require.resolve("tslib")` from the package, `bin/serializer` all OK; esbuild browser ESM bundle OK
- npm consumer with `tslib` overridden to 2.0.0: main entry OK
- pnpm 9 consumer: main entry OK

Read:

- `docs/plans/2026-12-18-tslib-is-required-at-runtime-but.md`
- PR #9 body (Yarn PnP result, `diff -r` of `bin/`, DoD results; not re-executed)
