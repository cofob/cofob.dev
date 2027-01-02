import { describe, expect, it } from "vitest";
import { findPostByAlias, originalPostPath, postTranslations } from "./addresses";
import type { PostSummary } from "./types";

const post = (slug: string, values: Partial<PostSummary> = {}): PostSummary => ({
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
});

describe("post addresses", () => {
	const renamed = post("new", { aliases: ["first", "second"] });

	it("finds renamed posts and keeps their first address as the ID", () => {
		expect(findPostByAlias([post("a"), renamed], "second")).toBe(renamed);
		expect(findPostByAlias([renamed], "new")).toBeUndefined();
		expect(originalPostPath(renamed)).toBe("/blog/first/");
		expect(originalPostPath(post("a"))).toBe("/blog/a/");
	});

	it("lists all versions only when a post has a translation", () => {
		const russian = post("a-ru", { translationKey: "a", lang: "ru" });
		const english = post("a", { translationKey: "a" });
		expect(postTranslations([russian, english, post("b")], russian).map(({ lang }) => lang)).toEqual(["en", "ru"]);
		expect(postTranslations([russian], russian)).toEqual([]);
		expect(postTranslations([post("b"), post("c")], post("b"))).toEqual([]);
	});
});
