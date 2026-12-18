# Panel moderation: tslib-is-required-at-runtime-but

- **Subject:** `docs/plans/2026-12-18-tslib-is-required-at-runtime-but.md` (Draft, round 1)
- **Lenses:** skeptic (build configuration), maintainer (release), consumer (npm, pnpm, Yarn PnP)
- **Commitment:** `Position: proceed|amend|reject`, `Evidence: read|ran`
- **Gate:** all three verdicts committed (`plot-panel.mjs check`, exit 0)
- **Reconcile:** unanimous `amend` (skeptic, maintainer, consumer)

## Evidence per juror

All three jurors ran commands in scratch copies (`git archive HEAD`, pnpm 9 install, build and pack). None based a position on reading alone.

- **Skeptic:** built the package, grepped `bin/*.js` for helpers, reproduced the failure in empty npm and pnpm consumers and in an esbuild browser bundle, and compiled once with `--importHelpers false` to measure option 2.
- **Maintainer:** reproduced the failure in npm and pnpm consumers, ran `pnpm lint`, `pnpm test`, `pnpm build` and `license:check` on the patched copy, and measured the lockfile delta.
- **Consumer:** installed published 0.6.3 and a patched tarball under npm, pnpm 9 and Yarn 4 PnP, built an esbuild browser bundle, and loaded the Jest entry `bin/serializer` separately from the main entry.

## Findings all three hold

1. Option 1 (`"tslib"` in `dependencies`) fixes the failure. Every installer and the esbuild bundle fail on 0.6.3 and load with the patched tarball. `bin/` output stays identical, and `pnpm-lock.yaml` changes by 4 lines.
2. The Motivation has three factual errors:
   - Only `bin/index.js` requires `tslib`, for `__importDefault`. The other emitted files do not.
   - The Jest entry `bin/serializer` loads without `tslib`. Only the main entry fails.
   - `tslib` reaches the lockfile through `rxjs` and `synckit`, and `tsutils` pulls `tslib@1.14.1`.
3. The verification does not prove the fix. It has no failing "before" run, and npm hoists, so an npm install cannot tell a declared dependency from one that happens to resolve.
4. The branch was behind `main`. On it, `license:check` (Definition of Done) failed on the plan files. `main` commit `ad0731f` fixes that.
5. The `Release-Notes.md` `## [Unreleased]` section holds `TBD` placeholders. The slice must replace the Bugfix placeholder, not add a line beside it.
6. `Type` should be `bug`, not `feature`.

## Disagreements

- **Version range.** The skeptic wants `^2.6.2`: the build type-checks helpers against tslib 2.6.2, and a floor at that version stops a consumer from deduping to an older 2.x. The maintainer and the consumer want `^2`: the only emitted helper, `__importDefault`, exists in every 2.x, and the wider range dedupes better. They disagree about whether to guard now against helpers a later TypeScript upgrade could emit, or to raise the floor when that happens. Today's emit does not settle it.
- **Option 2.** The skeptic measured `importHelpers: false`. It changes only `bin/index.js`, adds 3 lines, and removes the runtime dependency. The skeptic calls option 2 more robust for bundler consumers and the plan's reason for rejecting it false. The maintainer and the consumer accept option 1 and did not evaluate option 2. All three agree that the plan must state the measured trade-off; none rejects option 1.
- **Release bump.** All three name a patch 0.6.4 that the release process makes as its own step. The consumer asks the plan to say whether that release is part of this plan or a follow-up. The other two treat it as out of scope.

## Shared blind spot

All three lenses look at installation and loading. None asked whether a consumer that already pins `tslib@1` at its root gets a second copy. Under npm and pnpm the declared `^2` nests beside the package, so this is a size cost and not a failure. No juror measured it.

## Outcome

The plan needs amendment before approval. The juror findings close every gap that blocks a `proceed`: correct the Motivation, keep the branch on `main`, make the verification red then green under npm, pnpm and Yarn PnP, name pnpm 9 for the lockfile, replace the `TBD` line, and decide both open points.
