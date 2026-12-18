# Delivery panel — test-coverage-for-serializer-entry-points

Delivery round, 2026-12-18, on merge commit `44e7d22` (PR #10). Lenses: deliverable, behaviour, changelog. Reconciliation: **unanimous `supported`**. Every juror committed `Evidence: executed`.

## What each juror looked at

- **Deliverable:** read the PR #10 diff (5 `src/*.spec.ts` files, +150 −0) against Approach items 1-5. Fixtures use `create()` with no `any`, the 3 new specs carry the MIT header, and `serializer.spec.ts` loads the module with `jest.requireActual<DomSerializer>`. In a fresh clone: 94 tests in 12 suites pass, and lint, build and license:check pass.
- **Behaviour:** ran the Definition of Done in a fresh clone (lint changes no file). `DomSerializer.ts`, `createSerializer.ts`, `serializer.ts` and `renderToString.ts` report 100% statements. Seven mutations (M1-M7) of the entry points, the `renderToString` fallback and the `renderNode` comment check each fail at least one test.
- **Changelog:** PR #10 changes no shipped source, `package.json`, `tsconfig.json` or `Release-Notes.md`. Rendered output is unchanged (69 snapshots pass). The tarball grows from 108 to 120 files: the 12 new files are compiled specs, and every runtime file and `.d.ts` is byte-identical.

## Deviations from the plan text

- The plan's Motivation names `src/renderNode.ts:25` as the comment branch. Line 25 is the `default: return ""` branch and stays uncovered (`renderNode.ts` 90% statements). The comment branch, lines 20-23, is covered. The plan's Verification does not require `renderNode` coverage, so no deliverable is missing.

## Shared blind spot

All three jurors confirmed that the tarball ships compiled specs, 12 more after this PR. The plan's Notes of the tslib plan record this as a known packaging defect (`tsconfig.json` `include: ["src/*.ts"]`). No lens asked whether adding specs should wait for that fix.
