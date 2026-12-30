import { describe, expect, it } from "vitest";
import { tagSlug } from "./tag-slug";

describe("tag addresses", () => {
	it.each([
		["3D printing", "3d-printing"],
		["Самохостинг", "самохостинг"],
		["C", "c"],
		["C++", "c-plus-plus"],
		["C#", "c-sharp"],
		["...", ""],
	])("turns %s into %s", (tag, slug) => expect(tagSlug(tag)).toBe(slug));
});
