# Delivery juror: Changelog lens

Position: supported
Evidence: executed

Subject: plan `docs/plans/2026-12-18-test-coverage-for-serializer-entry-points.md`, PR #10, merge commit `44e7d223` (first parent `c8214e0`). Scratch clones: `/private/tmp/claude-501/s/442866879500/scratchpad/cov-juror-changelog/`.

## Changelog "None"

- Supported. `git diff --name-only c8214e0 44e7d223` lists 5 files, all `src/*.spec.ts`: `DomSerializer.spec.ts`, `createSerializer.spec.ts`, `serializer.spec.ts` (added), `renderNode.spec.ts`, `renderToString.spec.ts` (modified). No non-spec `src/` file, no `package.json`, no `tsconfig.json`, no `Release-Notes.md`.
- Tarball: `pnpm pack` at both commits (both version 0.6.3). File count goes from 108 to 120. The 12 added entries are `bin/{DomSerializer,createSerializer,serializer}.spec.{js,js.map,d.ts,d.ts.map}`. `diff -rq` of the extracted tarballs shows, beside the spec files, only `bin/tsconfig.tsbuildinfo` as changed. Every runtime file (`index.js`, `DomSerializer.js`, `serializer.js`, `render*.js`, all `.d.ts`) is byte-identical.
- User-visible: no. The tarball already shipped 6 compiled specs before this PR (`tsconfig.json` `include: ["src/*.ts"]`, `package.json` `files: ["bin"]`), and no consumer imports a `*.spec` path. The added files carry no exports for consumers, and `main`/`types` resolve to unchanged files. The extra files are a packaging defect that already existed, not a change in behaviour. Excluding specs from `bin/` is a separate fix and does not need a Release-Notes entry under this plan.

## Rendered output (AGENTS.md Critical Rule 1)

- Supported. `jest --ci --coverage` at `44e7d223`: 12 suites, 94 tests, 69 snapshots passed. `--ci` blocks snapshot writes, and `git status --porcelain` was empty after the run, so the inline snapshots in `DomSerializer.spec.ts` and `serializer.spec.ts` match current rendered output. No renderer source changed, so the output cannot have changed.

## Approach items 1-5

- 1 `DomSerializer.spec.ts`: supported. Present, passes; `DomSerializer.ts` 100% statements/branches.
- 2 `createSerializer.spec.ts`: supported. Present, passes; `createSerializer.ts` 100%.
- 3 `serializer.spec.ts`: supported. `jest.requireActual<DomSerializer>("./serializer")`, `toBeInstanceOf(DomSerializer)`, `expect.addSnapshotSerializer(serializer)` with a shadow-root inline snapshot; `serializer.ts` 100%.
- 4 `renderToString.spec.ts`: supported. Two cases for a text node and `null` returning `""`; `renderToString.ts` 100%.
- 5 `renderNode.spec.ts`: supported as written (comment with `filterComments: false` yields `<!--note-->`, default yields `""`). Caveat: coverage still reports `renderNode.ts` line 25 uncovered (90% statements, 77.77% branches). Line 25 is the `default: return ""` branch, not the comment branch; the plan's Motivation mislabels line 25. The plan's Approach and Verification do not require that branch, so this is not a refutation.

## Fixture rule, license headers, Verification

- Fixture rule: supported. `create()` builds the element fixtures; text and comment nodes use `document.createTextNode`/`createComment` because `create()` builds elements only. `grep` finds no `any` and no `require(` in the new specs.
- License headers: supported. `pnpm license:check` prints "All files have licenses"; the new specs start with the MIT header.
- Verification: supported. 100% statements for the three entry-point files; `eslint src` (no `--fix`) exit 0; `pnpm build` exit 0 (run before `pnpm pack`); `license:check` passes.

## Kept behaviour and open point

- Kept behaviour: supported. No source file changed, and the runtime files in the tarball are byte-identical between `c8214e0` and `44e7d223`.
- `[question-serializer-import]`: supported. `serializer.spec.ts` uses `jest.requireActual<DomSerializer>("./serializer")` with no `require` call.

## Executed

- `git clone` into the scratch directory and `git checkout` of `44e7d223` and `c8214e0`
- `git diff --name-only c8214e0 44e7d223`; `git diff c8214e0 44e7d223 -- src/renderNode.spec.ts src/renderToString.spec.ts`
- `npx -y pnpm@9 install --frozen-lockfile`, `pnpm build`, `pnpm pack` at both commits
- `tar tzf` on both tarballs, sorted and diffed; `diff -rq` on extracted tarballs
- `npx -y pnpm@9 jest --ci --coverage` at `44e7d223`; `git status --porcelain` afterwards
- `npx -y pnpm@9 license:check`; `npx eslint src`
- `grep` for `any`, `require(`, `requireActual`, `create(` in the specs

## Read

- The plan file; `gh pr view 10 --json title,body,files,commits`; `git show --stat 44e7d223`
- `tsconfig.json`, `package.json` (`files`, `main`, `types`), `src/renderNode.ts` lines 15-27, `src/serializer.spec.ts`
