import { mkdtemp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readSourcePosts } from "./blog-content.js";
import { createPost } from "./new-post.js";

let root;
const now = new Date("2026-03-01T10:00:00.000Z");
const file = (slug) => path.join(root, `src/lib/blog/posts/${slug}.md`);

beforeEach(async () => {
	root = await mkdtemp(path.join(os.tmpdir(), "cofob-new-post-"));
	await mkdir(path.join(root, "src/lib/blog/posts"), { recursive: true });
	await writeFile(
		file("original"),
		"---\ntitle: Original\ndescription: Text\npublished: 2026-01-01T10:00:00+00:00\nlang: ru\ntags: [Codex]\ndraft: false\n---\n\nBody\n",
	);
});
afterEach(() => rm(root, { recursive: true, force: true }));

describe("new post command", () => {
	it("creates a valid draft and its media directory", async () => {
		await createPost({ root, slug: "my-post", title: 'A "quoted": title', now });
		const post = readSourcePosts(root, now.toISOString(), true).find(({ slug }) => slug === "my-post");
		expect(post).toMatchObject({ title: 'A "quoted": title', lang: "en", draft: true, isPublic: false });
		expect(Date.parse(post.published)).toBe(now.getTime());
		expect((await stat(path.join(root, "static/blog/my-post"))).isDirectory()).toBe(true);
	});

	it("connects a translation with the original", async () => {
		await createPost({ root, slug: "original-en", title: "Translation", lang: "en", translationOf: "original", now });
		const posts = readSourcePosts(root, now.toISOString(), true);
		expect(posts.map(({ translationKey }) => translationKey)).toEqual(["original", "original"]);
		expect(posts.find(({ slug }) => slug === "original-en")?.tags).toEqual(["Codex"]);
		expect(await readFile(file("original"), "utf8")).toContain("\n\nBody\n");
	});

	it("does not replace a post or accept unusable values", async () => {
		await expect(createPost({ root, slug: "original", title: "New", now })).rejects.toThrow("already used");
		await expect(createPost({ root, slug: "Bad Slug", title: "New", now })).rejects.toThrow("lower-kebab-case");
		await expect(createPost({ root, slug: "new", now })).rejects.toThrow("title is necessary");
		await expect(createPost({ root, slug: "new", title: "New", translationOf: "none", now })).rejects.toThrow(
			"no post",
		);
		await expect(
			createPost({ root, slug: "new", title: "New", lang: "ru", translationOf: "original", now }),
		).rejects.toThrow("already in ru");
	});
});
