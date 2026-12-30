import { describe, expect, it } from "vitest";
import { blogLanguages, preferLanguage, requestedLanguage } from "./language";

const posts = [
	{ slug: "a", lang: "en", translationKey: "a" },
	{ slug: "a-ru", lang: "ru", translationKey: "a" },
	{ slug: "only-ru", lang: "ru" },
	{ slug: "b-ru", lang: "ru-RU", translationKey: "b" },
	{ slug: "b", lang: "en", translationKey: "b" },
];
const slugs = (lang: string) => preferLanguage(posts, lang).map(({ slug }) => slug);

describe("blog languages", () => {
	it("shows one version of each post and keeps posts without a translation", () => {
		expect(slugs("en")).toEqual(["a", "only-ru", "b"]);
		expect(slugs("ru")).toEqual(["a-ru", "only-ru", "b-ru"]);
		expect(slugs("de")).toEqual(["a", "only-ru", "b-ru"]);
	});

	it("reads the language from the address", () => {
		expect(blogLanguages(posts)).toEqual(["en", "ru"]);
		const requested = (search: string) => requestedLanguage(new URL(`https://cofob.dev/blog/${search}`), posts);
		expect([requested("?lang=ru"), requested("?lang=de"), requested("")]).toEqual(["ru", "en", "en"]);
	});
});
