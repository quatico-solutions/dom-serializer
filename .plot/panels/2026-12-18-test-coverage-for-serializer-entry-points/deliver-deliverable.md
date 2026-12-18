# Delivery verdict: deliverable lens

Position: supported
Evidence: executed

Subject: docs/plans/2026-12-18-test-coverage-for-serializer-entry-points.md. Evidence: PR #10, merge commit 44e7d223, diff taken against first parent `44e7d223^1` (5 files, +150 −0, all under `src/`, all `*.spec.ts`). The `docs/` changes visible in `git diff cfb5f1c 44e7d223` come from c8214e0 (delivery of a different plan), not from PR #10.

## Findings per deliverable

- **Approach 1, `src/DomSerializer.spec.ts` (new, 56 lines): supported.** `test()` returns `true` for `create("div", false).root()` and for `document.createTextNode("text")`; an `it.each` returns `false` for `null`, `undefined`, a string, `42` and the plain object `{ nodeType: 1 }`. `print()` with `new DomSerializer({ filterTags: ["p"] })` drops the `<p>` child, asserted with `toMatchInlineSnapshot`.
- **Approach 2, `src/createSerializer.spec.ts` (new, 27 lines): supported.** `toBeInstanceOf(DomSerializer)` and `expect(createSerializer(pluginOptions).print(target)).toBe(new DomSerializer().print(target))` with non-default options (`min: true`, custom spacing), which pins that options are ignored.
- **Approach 3, `src/serializer.spec.ts` (new, 31 lines): supported.** `const serializer = jest.requireActual<DomSerializer>("./serializer")`; `toBeInstanceOf(DomSerializer)`; `expect.addSnapshotSerializer(serializer)` then `toMatchInlineSnapshot` on `create("my-host").shadowHtml("<p>inside</p>").root()`, which renders the `<template shadowrootmode="open">` shadow root.
- **Approach 4, `src/renderToString.spec.ts` (+14): supported.** Two cases: a text node returns `""`, `renderToString(null)` returns `""`.
- **Approach 5, `src/renderNode.spec.ts` (+22): supported.** A comment node renders as `<!--note-->` with `filterComments: false` and as `""` with the option omitted. Coverage of `src/renderNode.ts` uncovered lines went from `20-25` (spec at `44e7d223^1`) to `25` (spec at 44e7d223). Residual: line 25 is the `default:` branch, not the comment branch. The plan's Motivation mislabels `renderNode.ts:25` as the comment branch; the comment branch it describes (lines 20-23) is now covered. This is an error in the plan's line reference, not a missing deliverable, and the Verification criterion names only the three entry-point files.
- **Fixture rule (`create()`, no `any`): supported.** Element fixtures use `create()` from `./custom-element` in all three new specs and in `createSerializer`/`serializer`. `grep -nE '\bany\b|as unknown'` over the three new specs and over the added lines of the diff returns nothing. Text and comment nodes use `document.createTextNode`/`document.createComment`, because `create()` builds elements only; no cast is used.
- **License headers: supported.** All three new files start with the MIT header; `pnpm license:check` prints "All files have licenses."
- **No source file changed: supported.** `git diff --name-only 44e7d223^1 44e7d223 -- src | grep -v spec` returns nothing; `src/renderNode.ts` is identical at both commits.
- **Decided open point (`jest.requireActual<DomSerializer>`): supported.** Used verbatim in `src/serializer.spec.ts` line 10; no `require(` call in the added lines.
- **Verification: supported.** `pnpm test`: 12 suites, 94 tests pass; `DomSerializer.ts`, `createSerializer.ts`, `serializer.ts` and `renderToString.ts` at 100% statements/branches/functions/lines. `pnpm lint` exits 0 and leaves the working tree unchanged. `pnpm build` exits 0. `pnpm license:check` succeeds.
- **Kept behaviour: supported.** Each of the six listed behaviours has a pinning test (Approach 1-5 above); no source change.
- **Changelog "None": supported.** PR #10 does not touch `Release-Notes.md`, consistent with a test-only change.

## Executed

- `git clone` into `/private/tmp/claude-501/s/442866879500/scratchpad/cov-juror-deliverable`, `git checkout 44e7d223`
- `git diff --stat 44e7d223^1 44e7d223`, `git diff --name-only ... -- src | grep -v spec`, `grep` for `any`/`as unknown`/`require(` in added lines
- `npx -y pnpm@9 install --frozen-lockfile` (exit 0)
- `npx -y pnpm@9 test` (12 suites, 94 tests pass, coverage table above)
- `npx -y pnpm@9 lint` (exit 0, no file changes), `npx -y pnpm@9 build` (exit 0), `npx -y pnpm@9 license:check` (all files have licenses)
- `pnpm jest src/renderNode.spec.ts --coverage` with the spec at `44e7d223^1` (uncovered 20-25) and at 44e7d223 (uncovered 25)

## Read

- The plan file in full
- `gh pr view 10 --json title,files,commits`, `gh pr diff 10`, `git log cfb5f1c..44e7d223`
- `src/renderNode.ts`, `src/renderToString.ts` (signature takes `unknown`), `src/serializer.ts`
