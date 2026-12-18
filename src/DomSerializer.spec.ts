/*
 * ---------------------------------------------------------------------------------------------
 *   Copyright (c) Quatico Solutions AG. All rights reserved.
 *   Licensed under the MIT License. See LICENSE in the project root for license information.
 * ---------------------------------------------------------------------------------------------
 */
import { create } from "./custom-element";
import { DomSerializer } from "./DomSerializer";

describe("DomSerializer", () => {
    describe("test()", () => {
        it("returns true with an element", () => {
            const target = create("div", false).root();

            const actual = new DomSerializer().test(target);

            expect(actual).toBe(true);
        });

        it("returns true with a text node", () => {
            const target = document.createTextNode("text");

            const actual = new DomSerializer().test(target);

            expect(actual).toBe(true);
        });

        it.each([
            ["null", null],
            ["undefined", undefined],
            ["a string", "<div></div>"],
            ["a number", 42],
            ["a plain object", { nodeType: 1 }],
        ])("returns false with %s", (_label, value) => {
            const actual = new DomSerializer().test(value);

            expect(actual).toBe(false);
        });
    });

    describe("print()", () => {
        it("forwards constructor options to renderToString", () => {
            const target = create("div", false).html("<span>kept</span><p>dropped</p>").root();

            const actual = new DomSerializer({ filterTags: ["p"] }).print(target);

            expect(actual).toMatchInlineSnapshot(`
"<div>
    <span>
        kept
    </span>
</div>"
`);
        });
    });
});
