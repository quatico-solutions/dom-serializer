# Cover DomSerializer, createSerializer and serializer.ts with tests

> The three Jest entry points have 0% coverage; add specs for them and for the two uncovered branches in `renderToString` and `renderNode`.

## Status

- **State:** Released
- **Type:** infra
- **Sprint:** ship-0-6-4
- **Assignee:** jwloka
- **Review:** in-session
- **Impl:** own branches
- **Approved:** 2026-12-18, jwloka, in-session
- **Started:** 2026-12-18, Jan Wloka, `infra/serializer-entry-point-specs`
- **Delivered:** 2026-12-18
- **Released:** 2026-12-18, v0.6.4

## Changelog

- None: test-only change, no user-visible behaviour changes and no `Release-Notes.md` entry.

## Motivation

`pnpm test` on `main` (`ad0731f`) passes 78 tests in 9 suites with 89.16% statement and 87.2% branch coverage. Three files have 0% coverage: `src/DomSerializer.ts` (lines 7–17), `src/createSerializer.ts` (lines 7–17) and `src/serializer.ts` (lines 7–9). These are the entry points consumers use: `snapshotSerializers: ["@quatico/dom-serializer/bin/serializer"]` loads `serializer.ts`, and `DomSerializer.test()` decides whether Jest hands a value to this serializer at all. No test fails if `test()` stops matching DOM nodes or `print()` stops forwarding its options. Two more branches are uncovered: `src/renderToString.ts:46` (a value that is not an element node returns `""`) and `src/renderNode.ts:25` (a comment node renders as `<!--…-->` when `filterComments` is `false`).

## Design

### Approach

One spec file beside each entry point, following the repository's layout (`renderX.ts` + `renderX.spec.ts`), plus cases added to two existing specs:

1. `src/DomSerializer.spec.ts` — `test()` returns `true` for an element and a text node, and `false` for `null`, `undefined`, a string, a number and a plain object. `print()` renders an element through `renderToString` with the constructor options, e.g. `new DomSerializer({ filterTags: ["p"] })` drops a `<p>` child; assert with `toMatchInlineSnapshot`.
2. `src/createSerializer.spec.ts` — `createSerializer(options)` returns a `DomSerializer` instance, and its output equals the default serializer's output for the same element, which pins that `options` is ignored today.
3. `src/serializer.spec.ts` — loaded with `jest.requireActual<DomSerializer>("./serializer")`; the module export is a `DomSerializer` instance, and `expect.addSnapshotSerializer()` with it renders an element with a shadow root through `toMatchInlineSnapshot`, which is the path consumers use.
4. `src/renderToString.spec.ts` — a text node and `null` return `""`.
5. `src/renderNode.spec.ts` — a comment node renders as `<!--text-->` with `filterComments: false`, and as `""` with the default.

Build fixtures with `create()` from `src/custom-element.ts`, with no `any` casts (AGENTS.md Critical Rule 5). Add the MIT header to each new spec (`pnpm license:add`). Verification: `pnpm test` reports 100% statements for the three entry-point files, and `pnpm lint`, `pnpm build` and `pnpm license:check` pass.

### Kept behaviour

The plan changes no source file; the new tests pin this existing behaviour:

- `DomSerializer.test()` accepts any value with a `hasChildNodes` function — `src/DomSerializer.ts`, `DomSerializer.test`.
- `DomSerializer.print()` renders through `renderToString` with the constructor options — `src/DomSerializer.ts`, `DomSerializer.print`.
- `createSerializer(options)` ignores `options` and returns a default `DomSerializer` — `src/createSerializer.ts`, default export.
- `serializer.ts` exports a default `DomSerializer` instance through `module.exports` — `src/serializer.ts`, loaded by consumers as `bin/serializer`.
- `renderToString` returns `""` for a value that is not an element node — `src/renderToString.ts:46`.
- `renderNode` renders a comment only with `filterComments: false` — `src/renderNode.ts:20-23`.

### Open Points

- [x] `[question-serializer-import]` `serializer.ts` assigns `module.exports`, so a typed import is not available; `require("./serializer")` returns `any` and `@typescript-eslint/no-var-requires` warns. Decided 2026-12-18 (jwloka): load it with `jest.requireActual<DomSerializer>("./serializer")`, which types the export as `DomSerializer` without `any` and without a `require` call.
- [ ] `[decision-create-serializer-options]` The spec pins that `createSerializer` ignores `options`. Changing that is a behaviour change for a separate plan; this one documents it only.

## Slices

### Entry-point specs (Branch: infra/serializer-entry-point-specs, PR: #10)

- `infra/serializer-entry-point-specs` — Add `DomSerializer.spec.ts`, `createSerializer.spec.ts`, `serializer.spec.ts` and the two missing cases in `renderToString.spec.ts` and `renderNode.spec.ts` <!-- builds: DomSerializer.spec.ts, createSerializer.spec.ts, serializer.spec.ts -->

## Notes

Coverage figures from `pnpm test` on `main` at `ad0731f`, 2026-12-18.
