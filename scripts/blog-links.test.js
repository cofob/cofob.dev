import { describe, expect, it } from "vitest";
import { validatePostLinks } from "./blog-links.js";

const post = (slug, source, values = {}) => ({ slug, source, aliases: [], tags: [], isPublic: true, ...values });
const others = [
	post("other", "## Раздел\n\nText\n", { aliases: ["old-other"], tags: ["3D printing"] }),
	post("hidden", "Text", { isPublic: false }),
];
const check = (source, values) => validatePostLinks(process.cwd(), [post("post", source, values), ...others]);

describe("links between posts", () => {
	it("accepts pages, sections, aliases, and links outside the blog", async () => {
		const source = `## Own part

[a](#own-part) [b](/blog/other/) [c](/blog/other/#раздел) [d](https://cofob.dev/blog/old-other) [e](../other/)
[f](/blog/tags/3d-printing/) [g](/blog/) [h](https://example.com/blog/none/) [i](mailto:a@example.com) [j](/pgp)
<a href="/blog/other/#%D1%80%D0%B0%D0%B7%D0%B4%D0%B5%D0%BB">k</a> \`[l](/blog/none/)\` <b id="mark">m</b> [n](#mark)

\`\`\`md
[code](/blog/none/)
\`\`\`
`;
		await expect(check(source)).resolves.toBeUndefined();
	});

	it.each([
		["[a](/blog/none/)", "there is no such post or file"],
		["[a](missing.pdf)", "there is no such post or file"],
		["[a](#none)", "post.md has no section #none"],
		["[a](/blog/other/#none)", "other.md has no section #none"],
		['<a href="/blog/none/">a</a>', "there is no such post or file"],
		["[a][ref]\n\n[ref]: /blog/none/", "there is no such post or file"],
		["[a](/blog/tags/none/)", "no public post has this tag"],
		["[a](/blog/hidden/)", "hidden.md is not public"],
	])("rejects %s", async (source, reason) => {
		await expect(check(source)).rejects.toThrow(reason);
	});

	it("lets a draft link to a draft", async () => {
		await expect(check("[a](/blog/hidden/)", { isPublic: false })).resolves.toBeUndefined();
	});
});
