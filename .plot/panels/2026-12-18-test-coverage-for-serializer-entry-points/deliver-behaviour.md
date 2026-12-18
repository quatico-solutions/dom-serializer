# Delivery verdict: behaviour lens

Position: supported
Evidence: executed

Subject: docs/plans/2026-12-18-test-coverage-for-serializer-entry-points.md, delivered by PR #10 (merge 44e7d22). All commands ran in a fresh clone at /private/tmp/claude-501/s/442866879500/scratchpad/cov-juror-behaviour checked out at 44e7d223.

## Findings per deliverable

- **Approach 1, `src/DomSerializer.spec.ts`: supported.** The file exists with `test()` cases for an element and a text node (true) and an `it.each` over null, undefined, a string, a number and a plain object `{ nodeType: 1 }` (false). The `print()` case uses `new DomSerializer({ filterTags: ["p"] })` and an inline snapshot without the `<p>`. Mutations M1, M2 and M3 each fail this spec.
- **Approach 2, `src/createSerializer.spec.ts`: supported.** The spec asserts `toBeInstanceOf(DomSerializer)` and equality with `new DomSerializer().print(target)` for a shadow-root element. Mutation M5 (createSerializer honours a `filterTags` option) fails 1 test, so the spec pins that options are ignored.
- **Approach 3, `src/serializer.spec.ts`: supported.** The spec loads the module with `jest.requireActual<DomSerializer>("./serializer")`, asserts the instance type, and calls `expect.addSnapshotSerializer(serializer)` with an inline snapshot of `<my-host>` with a declarative shadow root. Mutation M4 (module exports a plain object) fails 2 tests. Mutation M1 also fails this spec, which proves the snapshot passes through `test()`.
- **Approach 4, `src/renderToString.spec.ts`: supported.** Two cases (text node, `null`) return `""`. `renderToString.ts` moves from 87.5% statements with line 46 uncovered (baseline sources) to 100%. Mutation M6 (non-element returns `"x"`) fails 2 tests.
- **Approach 5, `src/renderNode.spec.ts`: supported, with a plan defect.** Two cases cover `<!--note-->` with `filterComments: false` and `""` by default. Mutation M7 (inverted `filterComments` check) fails 6 tests. However, `renderNode.ts` still reports 90% statements with line 25 uncovered, both on baseline sources and at 44e7d22. Line 25 is the `default: return ""` branch, not the comment branch the plan's Motivation names; the comment lines 20-23 were already covered before the PR. The plan's Verification does not require `renderNode.ts` coverage, so this is a wrong line reference in the plan, not a missing deliverable.
- **Fixture rule (no `any`, `create()`): supported.** `grep any` over the three new specs returns nothing; element fixtures use `create()`. Text and comment nodes use `document.createTextNode`/`createComment`, which `create()` cannot build.
- **License headers: supported.** All three new specs carry the MIT header; `pnpm license:check` prints "All files have licenses." and exits 0.
- **Verification: supported.** `pnpm test`: 12 suites, 94 tests passed; `DomSerializer.ts`, `createSerializer.ts`, `serializer.ts` all 100/100/100/100. `pnpm lint` exits 0 and leaves `git status` empty. `pnpm build` exits 0.
- **Kept behaviour (no source change): supported.** PR #10 touches only five `*.spec.ts` files (`gh pr view 10 --json files`).
- **Decided open point `jest.requireActual`: supported.** `serializer.spec.ts` line 10 uses `jest.requireActual<DomSerializer>("./serializer")`; no `require(` call exists in the file.
- **Changelog "None": supported.** PR #10 does not touch `Release-Notes.md`, consistent with a test-only change.

## Executed

- `git clone` + `git checkout 44e7d223`, `npx -y pnpm@9 install --frozen-lockfile` → "Done in 4.1s using pnpm v9.15.9".
- `pnpm test` → "Test Suites: 12 passed, 12 total", "Tests: 94 passed, 94 total", "All files 98.33 | 89.6 | 96.55 | 98.13", "DomSerializer.ts 100 | 100 | 100 | 100", "createSerializer.ts 100 | 100 | 100 | 100", "serializer.ts 100 | 100 | 100 | 100", "renderToString.ts 100 | 100 | 100 | 100", "renderNode.ts 90 | 77.77 | 100 | 88.88 | 25".
- `pnpm test` with `src/` non-spec sources reset to 17d3886 → "renderToString.ts 87.5 | 100 | 100 | 85.71 | 46", "renderNode.ts 90 | 77.77 | 100 | 88.88 | 25" (unchanged).
- `pnpm lint` → exit 0, `git status --short` empty afterwards.
- `pnpm build` → exit 0, `bin/` populated.
- `pnpm license:check` → "All files have licenses.", exit 0.
- Mutations (one at a time, reverted with `git checkout -- src`, final `git status` empty):
  - M1 `DomSerializer.test` returns `false` → "FAIL src/serializer.spec.ts", "FAIL src/DomSerializer.spec.ts", 3 failed.
  - M2 `DomSerializer.test` returns `true` → "FAIL src/DomSerializer.spec.ts", 5 failed.
  - M3 `print` calls `renderToString(value)` without options → "FAIL src/DomSerializer.spec.ts", 1 failed.
  - M4 `serializer.ts` exports `{ test: () => true, print: () => "" }` → "FAIL src/serializer.spec.ts", 2 failed.
  - M5 `createSerializer` returns `new DomSerializer({ filterTags: ["p"] })` → "FAIL src/createSerializer.spec.ts", 1 failed.
  - M6 `renderToString` returns `"x"` for non-elements → 2 failed.
  - M7 `renderNode` comment check inverted → "FAIL src/renderNode.spec.ts", 6 failed.

## Read

- The plan file in full.
- `gh pr view 10 --json title,files,commits` and `git diff 17d3886..44e7d223 -- src` (the five spec hunks).
- `src/DomSerializer.ts`, `src/createSerializer.ts`, `src/serializer.ts`, `src/renderToString.ts:40-47`, `src/renderNode.ts:10-27`.
