import { describe, expect, it } from "vitest";
import { blogHref, tagHref } from "./links";
import { findTag, groupByYear } from "./list";
import { adjacentPosts, relatedPosts, seriesPosts } from "./related";
import { searchPosts } from "./search";
import type { PostSummary, SearchDocument } from "./types";

function post(slug: string, values: Partial<PostSummary> = {}): PostSummary {
	return {
		slug,
		title: slug,
		description: "",
		published: "2026-01-01T00:00:00+00:00",
		lang: "en",
		tags: [],
		draft: false,
		aliases: [],
		readingMinutes: 1,
		isPublic: true,
		...values,
	};
}
const slugs = (posts: PostSummary[]) => posts.map(({ slug }) => slug);

describe("blog addresses", () => {
	it("builds tag and page links", () => {
		expect(tagHref("3D printing")).toBe("/blog/tags/3d-printing/");
		expect(tagHref("Самохостинг", { page: 2 })).toBe(`/blog/tags/${encodeURIComponent("самохостинг")}/?page=2`);
		expect(blogHref()).toBe("/blog/");
		expect(blogHref({ page: 3 })).toBe("/blog/?page=3");
		expect(blogHref({ page: 2, lang: "ru" })).toBe("/blog/?lang=ru&page=2");
		expect(tagHref("Codex", { lang: "en" })).toBe("/blog/tags/codex/");
	});

	it("finds tags by address and groups posts by year", () => {
		const posts = [post("b", { tags: ["C++"] }), post("a", { published: "2025-05-01T00:00:00+00:00" })];
		expect(findTag(posts, "c-plus-plus")).toBe("C++");
		expect(findTag(posts, "c")).toBeUndefined();
		expect(groupByYear(posts).map(({ year, posts: group }) => [year, slugs(group)])).toEqual([
			["2026", ["b"]],
			["2025", ["a"]],
		]);
	});
});

describe("connected posts", () => {
	const current = post("current", { tags: ["Rare", "common"], translationKey: "key" });
	const posts = [
		post("newer", { tags: ["common"] }),
		post("translation", { tags: ["rare", "common"], translationKey: "key", lang: "ru" }),
		current,
		post("rare", { tags: ["rare"] }),
		post("other-language", { tags: ["common"], lang: "ru" }),
		post("unrelated", { tags: ["else"] }),
	];

	it("ranks rare shared tags and the same language first, without translations", () => {
		expect(slugs(relatedPosts(posts, current))).toEqual(["rare", "newer", "other-language"]);
		expect(relatedPosts(posts, posts[5])).toEqual([]);
	});

	it("finds adjacent posts and skips translations", () => {
		const { older, newer } = adjacentPosts(posts, current);
		expect([older?.slug, newer?.slug]).toEqual(["rare", "newer"]);
		expect(adjacentPosts(posts, posts[0]).newer).toBeUndefined();
		expect(adjacentPosts(posts, post("draft"))).toEqual({});
	});

	it("prefers versions in the language of the post", () => {
		const versions = [
			post("a", { translationKey: "a", tags: ["x"] }),
			post("a-ru", { translationKey: "a", lang: "ru", tags: ["x"] }),
			post("b", { translationKey: "b", tags: ["x"] }),
			post("b-ru", { translationKey: "b", lang: "ru", tags: ["x"] }),
		];
		expect(adjacentPosts(versions, versions[2]).newer?.slug).toBe("a");
		expect(adjacentPosts(versions, versions[3]).newer?.slug).toBe("a-ru");
		expect(slugs(relatedPosts(versions, versions[3]))).toEqual(["a-ru"]);
	});

	it("orders the parts of a series in one language", () => {
		const parts = [
			post("two", { series: "Lab", seriesOrder: 2 }),
			post("two-ru", { series: "Lab", seriesOrder: 2, lang: "ru" }),
			post("one", { series: "lab", seriesOrder: 1 }),
		];
		expect(slugs(seriesPosts(parts, parts[0]))).toEqual(["one", "two"]);
		expect(seriesPosts(parts, post("alone"))).toEqual([]);
	});
});

describe("full-text search", () => {
	const document = (slug: string, title: string, sections: SearchDocument["sections"]): SearchDocument => ({
		...post(slug, { title, tags: ["Codex"] }),
		sections,
	});
	const documents = [
		document("text", "Notes", [
			{ heading: "", text: "Intro" },
			{ id: "setup", heading: "Setup", text: `${"filler ".repeat(60)}ещё один контейнер Docker ${"end ".repeat(60)}` },
		]),
		document("title", "Docker guide", [{ heading: "", text: "Guide" }]),
	];

	it("puts title matches first and links text matches to their section", () => {
		const hits = searchPosts(documents, "docker");
		expect(hits.map(({ post: { slug } }) => slug)).toEqual(["title", "text"]);
		expect(hits[0].section).toBeUndefined();
		expect(hits[1].section).toBe("setup");
		expect(hits[1].excerpt).toMatch(/^Setup: ….*Docker.*…$/);
		expect(hits[1].excerpt?.length).toBeLessThan(220);
	});

	it("needs all words, in any field, and treats е and ё as one letter", () => {
		expect(searchPosts(documents, "codex КОНТЕЙНЕР еще")).toHaveLength(1);
		expect(searchPosts(documents, "docker missing")).toEqual([]);
		expect(searchPosts(documents, "  ")).toEqual([]);
	});
});
