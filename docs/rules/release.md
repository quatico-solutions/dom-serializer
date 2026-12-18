<!--
 ---------------------------------------------------------------------------------------------
   Copyright (c) Quatico Solutions AG. All rights reserved.
   Licensed under the MIT License. See LICENSE in the project root for license information.
 ---------------------------------------------------------------------------------------------
-->

# Release Process

1. Move `[Unreleased]` entries to a new `## [x.y.z] - YYYY-MM-DD` section in `Release-Notes.md`.
2. Bump `version` in `package.json` (commit: `e Upgrades version to x.y.z`).
3. Push a tag `vx.y.z`. The `npm-publish.yml` workflow builds, creates the GitHub release from the release notes, and publishes to npm.
