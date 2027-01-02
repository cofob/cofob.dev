import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readSourcePosts } from "./blog-content.js";
import { analyzePostText } from "./blog-text.js";

const temporaryDirectories = [];

afterEach(async () => {
	await Promise.all(temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

async function readPosts(files) {
	const root = await mkdtemp(path.join(os.tmpdir(), "cofob-blog-content-"));
	temporaryDirectories.push(root);
	const directory = path.join(root, "src/lib/blog/posts");
	await mkdir(directory, { recursive: true });
	for (const [slug, frontmatter] of Object.entries(files)) {
		const lines = ["title: Post", "description: Text", "published: 2026-01-01T10:00:00+00:00", ...frontmatter];
		if (!frontmatter.some((line) => line.startsWith("draft:"))) lines.push("draft: false");
		await writeFile(path.join(directory, `${slug}.md`), `---\n${lines.join("\n")}\n---\n\nBody\n`);
	}
	return readSourcePosts(root, "2026-02-01T00:00:00.000Z", false);
}

describe("post collection rules", () => {
	it("accepts aliases, translations, and series", async () => {
		const posts = await readPosts({
			first: ["lang: en", "aliases: [old-first]", "translationKey: first", "series: Homelab", "seriesOrder: 1"],
			"first-ru": ["lang: ru", "translationKey: first", "series: Homelab", "seriesOrder: 1"],
			second: ["series: Homelab", "seriesOrder: 2"],
		});
		expect(posts).toHaveLength(3);
		expect(posts.find((post) => post.slug === "first")).toMatchObject({ aliases: ["old-first"], seriesOrder: 1 });
		expect(posts.find((post) => post.slug === "second")?.aliases).toEqual([]);
	});

	it.each([
		["an alias of another post", { a: ["aliases: [old]"], b: ["aliases: [old]"] }, "alias old is already used"],
		["an alias with the slug of a post", { a: ["aliases: [b]"], b: [] }, "alias b is already used by b.md"],
		["an alias with the slug of a draft", { a: ["aliases: [b]"], b: ["draft: true"] }, "already used by b.md"],
		["a reserved slug", { archive: [] }, "archive is a reserved blog address"],
		["a reserved alias", { a: ["aliases: [tags]"] }, "tags is a reserved blog address"],
		[
			"two translations in one language",
			{ a: ["translationKey: key"], b: ["translationKey: key"] },
			"is already the en translation of key",
		],
		[
			"a repeated part of a series",
			{ a: ["series: Lab", "seriesOrder: 1"], b: ["series: lab", "seriesOrder: 1"] },
			"is already part 1 of lab",
		],
		["a series without a number", { a: ["series: Lab"] }, "seriesOrder is required when series is set"],
		["tags with one address", { a: ["tags: [3D printing]"], b: ["tags: [3d-printing]"] }, "have the same address"],
		["a dark cover without a cover", { a: ["coverDark: dark.png"] }, "coverDark needs a cover"],
		["a tag without letters", { a: ['tags: ["..."]'] }, "tags must contain a letter or a digit"],
	])("rejects %s", async (_name, files, message) => {
		await expect(readPosts(files)).rejects.toThrow(message);
	});
});

describe("post text analysis", () => {
	it("returns sections with unique heading IDs and leaves out code", async () => {
		const text = await analyzePostText(
			"post",
			"Intro\n\n## Привет, мир\n\nТекст\n\n```ts\nconst hidden = 1;\n```\n\n## Привет, мир\n\nEnd\n",
		);
		expect(text.headings).toEqual([
			{ id: "привет-мир", label: "Привет, мир", depth: 2 },
			{ id: "привет-мир-1", label: "Привет, мир", depth: 2 },
		]);
		expect(text.sections[0]).toMatchObject({ heading: "", text: "Intro" });
		expect(JSON.stringify(text)).not.toContain("hidden");
		expect(text.readingMinutes).toBe(1);
	});

	it("rounds the reading time up", async () => {
		expect((await analyzePostText("post", "word ".repeat(201))).readingMinutes).toBe(2);
	});
});
