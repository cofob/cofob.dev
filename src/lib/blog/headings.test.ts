import { describe, expect, it } from "vitest";
import { tableOfContents } from "./headings";

const heading = (id: string, depth: number) => ({ id, label: id.toUpperCase(), depth });

describe("table of contents", () => {
	it("nests third-level headings and leaves out deeper ones", () => {
		expect(tableOfContents([heading("a", 2), heading("b", 3), heading("c", 4), heading("d", 2)])).toEqual([
			{ id: "a", label: "A", children: [{ id: "b", label: "B" }] },
			{ id: "d", label: "D", children: [] },
		]);
	});

	it("is empty for a short post", () => {
		expect(tableOfContents([heading("a", 2), heading("b", 2)])).toEqual([]);
	});
});
