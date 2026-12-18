/*
 * ---------------------------------------------------------------------------------------------
 *   Copyright (c) Quatico Solutions AG. All rights reserved.
 *   Licensed under the MIT License. See LICENSE in the project root for license information.
 * ---------------------------------------------------------------------------------------------
 */
import { create } from "./custom-element";
import { DomSerializer } from "./DomSerializer";

const serializer = jest.requireActual<DomSerializer>("./serializer");

describe("serializer", () => {
    it("exports a DomSerializer instance", () => {
        expect(serializer).toBeInstanceOf(DomSerializer);
    });

    it("renders an element with shadow root as Jest snapshot serializer", () => {
        expect.addSnapshotSerializer(serializer);
        const target = create("my-host").shadowHtml("<p>inside</p>").root();

        expect(target).toMatchInlineSnapshot(`
<my-host>
    <template shadowrootmode="open">
        <p>
            inside
        </p>
    </template>
</my-host>
`);
    });
});
