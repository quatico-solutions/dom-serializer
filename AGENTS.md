<!--
 ---------------------------------------------------------------------------------------------
   Copyright (c) Quatico Solutions AG. All rights reserved.
   Licensed under the MIT License. See LICENSE in the project root for license information.
 ---------------------------------------------------------------------------------------------
-->

# @quatico/dom-serializer

Serializes a complete DOM structure, including shadow DOM and slotted content, into a string. Consumers use it as a Jest snapshot serializer (`bin/serializer`), as `renderToString()`, or as a markup view in Storybook. Public API: `src/index.ts` exports `DomSerializer`, `RenderOptions`, `createSerializer`, `renderToString`. Hosted on GitHub (`quatico-solutions/dom-serializer`), published to npm. Known consumers: `CDS/cpq-cds` (client), `WVZ.Kundenportal/wvz-portal` (frontend).

## Critical Rules

1. **NEVER change rendered output without a test.** Every change to markup, indentation, or line breaks breaks consumer snapshots. Add or update an inline snapshot in the matching `*.spec.ts` and add a `Release-Notes.md` entry.
2. **NEVER run `pnpm test:update-snapshots` to make a failing test pass.** Read the snapshot diff first; update snapshots only when the new output is intended.
3. **ALWAYS add the MIT license header** to every new `.ts`, `.js`, and `.md` file, except `CLAUDE.md`, `.claude/` and `.plot/` (excluded in `license-config.json`). Run `pnpm license:add` to insert it.
4. **ALWAYS keep defaults in sync** across `renderToString.ts` (source of truth), the JSDoc in `RenderOptions.ts`, and the option list in `README.md`.
5. **NEVER use `any` casts in test fixtures.** Build fixtures with `create()` from `src/custom-element.ts`.
6. **ALWAYS log user-visible changes** under `## [Unreleased]` in `Release-Notes.md` (keep-a-changelog; Feature :sparkles: / Improvement :gift_heart: / Bugfix :pill:).

## Commands

| Task | Command |
|------|---------|
| Install | `pnpm install --frozen-lockfile` (Node 20, pnpm 9, as in CI) |
| Test with coverage | `pnpm test` |
| Test one file | `pnpm jest src/renderSlot.spec.ts` |
| Lint | `pnpm lint` (runs `eslint --fix` and changes files) |
| Build | `pnpm build` (`tsc` to `bin/`) |
| License headers | `pnpm license:check`, `pnpm license:add` |
| Full release check | `pnpm dist` (clean, lint, license check, test, build) |

## Pre-Commit Checklist

- [ ] `pnpm lint`, `pnpm test`, `pnpm build` pass (the CI job runs the same three on every PR)
- [ ] `pnpm license:check` passes
- [ ] `Release-Notes.md` has an entry for user-visible changes
- [ ] Commit message uses Arlo notation (`F`, `B`, `r`, `t`, `d`, `e`, …; see the `commit-notation` skill)

## Architecture

- Flat `src/`: one exported function per file, with its spec beside it (`renderX.ts` + `renderX.spec.ts`).
- Call chain: `renderToString` → `renderElement` → `renderAttributes`, `renderShadowContent`, `renderChildren` → `renderNodes` → `renderNode`; `renderSlot` handles `slottedContent`.
- `renderToString` applies all option defaults and returns `""` for anything that is not an element node.
- `serializer.ts` is the Jest entry point (`module.exports = new DomSerializer()`); `DomSerializer.test()` accepts any value with `hasChildNodes`.
- Tests run in jsdom and assert with `toMatchInlineSnapshot`.

## Release Process

1. Move `[Unreleased]` entries to a new `## [x.y.z] - YYYY-MM-DD` section in `Release-Notes.md`.
2. Bump `version` in `package.json` (commit: `e Upgrades version to x.y.z`).
3. Push a tag `vx.y.z`. The `npm-publish.yml` workflow builds, creates the GitHub release from the release notes, and publishes to npm.

## Important Notes

- `createSerializer(options)` ignores its options and returns a default `DomSerializer`.
- `bin/` is build output and git-ignored; never edit it.

## Plot Config

- **Branch prefixes:** idea/, feature/, bug/, docs/, infra/
- **Plan directory:** docs/plans/
- **Active index:** docs/plans/active/
- **Delivered index:** docs/plans/delivered/
- **Definition of Done:** lint, test, build, license:check
- **Git host:** github
- **Tracker:** github-issues
- **CI:** github-actions
- **Worktree root:** .worktrees
- **Board port:** 7778
- **Worker command:** PLOT_UNATTENDED=1 plot-worker-loop.sh
- **Idea command:** PLOT_UNATTENDED=1 CLAUDE_CODE_AUTO_COMPACT_WINDOW=200000 claude -p --model sonnet ${PLOT_AGENT_SETTINGS:+--settings "$PLOT_AGENT_SETTINGS"} --strict-mcp-config --permission-mode bypassPermissions
- **Implement command:** PLOT_UNATTENDED=1 CLAUDE_CODE_AUTO_COMPACT_WINDOW=200000 claude -p --model opus ${PLOT_AGENT_SETTINGS:+--settings "$PLOT_AGENT_SETTINGS"} --strict-mcp-config --permission-mode bypassPermissions
- **Commit style:** arlo (letter, space, subject: `e Upgrades version to 0.6.3`; the colon form `E: …` is also valid)

<!-- Written by /plot-init.
     Definition of Done: confirmed
     Git host: the remote
     CI: confirmed
     Commit style: corrected by hand — the probe proposed arlo-colon from 2 of 68 subjects; 45 of 62 non-merge subjects use the space form
-->
