# Declare tslib as a runtime dependency

> `bin/index.js` requires `tslib`, but `package.json` does not declare it, so installs without another `tslib` in the tree fail at import.

## Status

- **State:** Draft
- **Type:** feature
- **Issue:** #8
- **Assignee:** jwloka
- **Review:** in-session
- **Impl:** same branch
- **Shape:** A — build configuration and package manifest; a technology expert

## Changelog

- Bugfix :pill:: The package declares `tslib` in `dependencies`, so a consumer without `tslib` in its tree can import `@quatico/dom-serializer` (issue #8).

## Motivation

`tsconfig.json` sets `importHelpers: true`. The compiled `bin/*.js` files call `require("tslib")` and `tslib_1.__importDefault(...)`. `package.json` (0.6.3) has no `dependencies` or `peerDependencies` block; `tslib` is not listed even as a devDependency and reaches the lockfile only through `rxjs`. A consumer whose tree has no other `tslib` (npm workspace with `npm ci`, pnpm, Yarn PnP) fails with `Calling require for "tslib"` on every import. The reporter's workaround is to add `tslib` to the consumer project.

## Design

### Approach

Two fixes exist; the plan picks the first.

1. Add `"tslib": "^2"` to `dependencies`. `importHelpers` stays on, the emitted code stays unchanged, and the output size stays small.
2. Set `importHelpers: false`. The helpers get inlined and the runtime dependency disappears, but every emitted file grows and the compiled output changes.

Option 1 changes the manifest and `pnpm-lock.yaml` only, and leaves `bin/` output identical. The `^2` range matches the `tslib@2.6.2` the lockfile already resolves.

Verification: run `pnpm build`, then `pnpm pack` and install the tarball into an empty directory with npm. Import `bin/index.js` there and confirm `tslib` is installed beside it.

### Kept behaviour

- Compiled output keeps its `tslib` helper imports — `tsconfig.json` `importHelpers`, emitted to `bin/*.js` by `pnpm build`.
- The public API stays `DomSerializer`, `RenderOptions`, `createSerializer`, `renderToString` — `src/index.ts`.
- Rendered markup is unchanged — `src/renderToString.ts` and the `src/*.spec.ts` inline snapshots.
- The published file set stays the same — `files` in `package.json`.

### Open Points

- [ ] `[question-version-range]` Is `^2` the right range, or should it match the locked `2.6.2` as `^2.6.2`? The issue suggests `^2`.
- [ ] `[question-release-bump]` Does this ship as a patch release (0.6.4)? The release process in `AGENTS.md` takes a separate version-bump commit.

## Slices

- `feature/tslib-is-required-at-runtime-but` — Add `tslib` to `dependencies`, update `pnpm-lock.yaml`, add the `Release-Notes.md` entry under `## [Unreleased]`

## Notes

Source: https://github.com/quatico-solutions/dom-serializer/issues/8. The plan only records the issue by reference; nothing was written to the tracker.
