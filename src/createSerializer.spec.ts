/*
 * ---------------------------------------------------------------------------------------------
 *   Copyright (c) Quatico Solutions AG. All rights reserved.
 *   Licensed under the MIT License. See LICENSE in the project root for license information.
 * ---------------------------------------------------------------------------------------------
 */
import { create } from "./custom-element";
import createSerializer from "./createSerializer";
import { DomSerializer } from "./DomSerializer";

const pluginOptions = { edgeSpacing: "  ", min: true, spacing: "  " };

describe("createSerializer", () => {
    it("returns a DomSerializer instance", () => {
        const actual = createSerializer(pluginOptions);

        expect(actual).toBeInstanceOf(DomSerializer);
    });

    it("renders the same output as the default DomSerializer", () => {
        const target = create("div").html("<p>light</p>").shadowHtml("<span>shadow</span>").root();

        const actual = createSerializer(pluginOptions).print(target);

        expect(actual).toBe(new DomSerializer().print(target));
    });
});
