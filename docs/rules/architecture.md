<!--
 ---------------------------------------------------------------------------------------------
   Copyright (c) Quatico Solutions AG. All rights reserved.
   Licensed under the MIT License. See LICENSE in the project root for license information.
 ---------------------------------------------------------------------------------------------
-->

# Architecture

- Flat `src/`: one exported function per file, with its spec beside it (`renderX.ts` + `renderX.spec.ts`).
- Call chain: `renderToString` → `renderElement` → `renderAttributes`, `renderShadowContent`, `renderChildren` → `renderNodes` → `renderNode`; `renderSlot` handles `slottedContent`.
- `renderToString` applies all option defaults and returns `""` for anything that is not an element node.
- `serializer.ts` is the Jest entry point (`module.exports = new DomSerializer()`); `DomSerializer.test()` accepts any value with `hasChildNodes`.
- Tests run in jsdom and assert with `toMatchInlineSnapshot`.
