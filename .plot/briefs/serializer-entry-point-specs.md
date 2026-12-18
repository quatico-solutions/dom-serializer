## Implementation brief — test-coverage-for-serializer-entry-points (slice: Entry-point specs)

- **Plan (canonical):** `docs/plans/2026-12-18-test-coverage-for-serializer-entry-points.md` on `main`
- **Approved:** 2026-12-18, jwloka, in-session
- **Branch:** `infra/serializer-entry-point-specs` (base: `main`)
- **Ends as:** one PR to `main`
- **Review of the code:** per repo convention (GitHub PR, CI runs lint, test, build)

Single slice; nothing waits on it and it waits on nothing. The remote ref `infra/test-coverage-for-serializer-entry-points` is the old plan branch, not this slice — do not reuse it.

### What to build

Tests only — no file under `src/` other than `*.spec.ts` changes. `pnpm test` on `main` reports 0% coverage for `src/DomSerializer.ts`, `src/createSerializer.ts` and `src/serializer.ts`: the three files consumers actually load (`snapshotSerializers: ["@quatico/dom-serializer/bin/serializer"]`). Today no test fails if `DomSerializer.test()` stops matching DOM nodes or `print()` stops forwarding its constructor options. Add:

1. `src/DomSerializer.spec.ts` — `test()` is `true` for an element and a text node; `false` for `null`, `undefined`, a string, a number and a plain object. `print()` with `new DomSerializer({ filterTags: ["p"] })` drops a `<p>` child (`toMatchInlineSnapshot`).
2. `src/createSerializer.spec.ts` — returns a `DomSerializer` instance; its output equals `new DomSerializer().print(...)` for the same element.
3. `src/serializer.spec.ts` — the module export is a `DomSerializer` instance; `expect.addSnapshotSerializer(serializer)` renders an element with a shadow root via `toMatchInlineSnapshot`.
4. `src/renderToString.spec.ts` — a text node and `null` return `""` (covers `renderToString.ts:46`).
5. `src/renderNode.spec.ts` — a comment node renders as `<!--text-->` with `filterComments: false`, and as `""` with no `filterComments` (covers `renderNode.ts:20-23`).

The plan is canonical; this is orientation.

### Settled decisions — do not re-derive them

- **Loading `serializer.ts`: `jest.requireActual<DomSerializer>("./serializer")`.** `serializer.ts` assigns `module.exports = new DomSerializer()`, so `import serializer from "./serializer"` has no typed default, and `require("./serializer")` returns `any` and triggers `@typescript-eslint/no-var-requires`. Decided 2026-12-18 by jwloka. Do not add a default export to `serializer.ts` to make the import nicer — that changes a published file.
- **`createSerializer` ignores `options` — pin it, do not fix it.** Open point `[decision-create-serializer-options]` stays open; changing the behaviour is a separate plan. The spec asserts equality with the default serializer's output, which is exactly what breaks if someone starts honouring options.
- **No source change, no `Release-Notes.md` entry.** The plan's Changelog says "None: test-only change". If a test seems to need a source change, stop and report instead.
- **Fixtures with `create()` from `src/custom-element.ts`, no `any` casts** (AGENTS.md Critical Rule 5). Text and comment nodes come from `document.createTextNode` / `document.createComment` (as `renderNode.spec.ts` already does).
- **Never run `pnpm test:update-snapshots`.** Write inline snapshots fresh (Jest fills an empty `toMatchInlineSnapshot()` on first run) and read every snapshot it writes before committing — the snapshot is the assertion.

Repository facts that bite:

- `src/renderNode.spec.ts` mocks `./renderElement` (`jest.mock`). The comment case does not touch `renderElement`, so it works in that file; do not assert element markup there.
- `jest.config.js` sets `resetMocks: true` — mock implementations reset before each test.
- `renderNode` takes full internal options (`indent`, `diffable`, `shadowDepth`, `shadowRoots`); copy the option literal from the existing cases and add `filterComments`.
- The `filterComments` default is `true` (`bb6d9db` corrected the JSDoc to say so); the "default" comment case therefore returns `""`.

### Done when

The plan's Design → Verification is the specification: `pnpm test` reports 100% statements for `DomSerializer.ts`, `createSerializer.ts` and `serializer.ts`; `pnpm lint`, `pnpm build` and `pnpm license:check` pass. Assertions that exist because a naive implementation would pass without them:

- `test()` false cases for a **plain object** and a **string** — a naive `value != null` check passes the true cases alone.
- `print()` with **non-default** options (`filterTags: ["p"]`) — a `print()` that drops `this.options` still renders the default case correctly.
- `serializer.spec.ts` going through **`expect.addSnapshotSerializer`** with a **shadow root** — asserting only `instanceof DomSerializer` would not exercise the consumer path.
- Both comment branches (`false` → rendered, default → `""`).

Plus: new spec files carry the MIT header (`pnpm license:add`). `pnpm lint` runs `eslint --fix` and may rewrite files — commit its result. Before each push, run `node /Users/jwloka/.claude/plugins/cache/plot-marketplace/plot/3.0.0/skills/plot/scripts/board/plot-local-checks.mjs` and run what it prints; the suites in the `CI suites` config key run in CI, and a failure there comes back as a correction. The shell gate `scripts/check-shell-lines.sh` does not apply: this slice touches no `.sh` file. Commit messages use Arlo notation (`t Add DomSerializer spec …`).

### Bookkeeping

- Claim the branch first: `git checkout -b infra/serializer-entry-point-specs origin/main && git push -u origin infra/serializer-entry-point-specs`.
- Push the first real commit as soon as it exists.
- Open the PR with `/Users/jwloka/.claude/plugins/cache/plot-marketplace/plot/3.0.0/skills/plot/scripts/plot-open-pr.sh` (`--draft` while the work moves). It records `→ #<number>` in the plan. Do not run `gh pr create` and do not edit the plan by hand.
- No project board is configured; no board status to set.

### Scope guard

This branch owns: `src/DomSerializer.spec.ts`, `src/createSerializer.spec.ts`, `src/serializer.spec.ts` (new), and additions to `src/renderToString.spec.ts` and `src/renderNode.spec.ts`. It owns no file under `src/` that is not a spec, and not `package.json`, `Release-Notes.md`, `README.md` or `RenderOptions.ts`.

Other work in flight (verified 2026-12-18): plan `tslib-is-required-at-runtime-but`, slice `bug/declare-tslib-runtime-dependency` (not yet claimed) — touches `package.json`, `pnpm-lock.yaml` and `Release-Notes.md`. No overlap with this slice.

If you find something the plan did not anticipate, report it rather than improvising outside scope.
