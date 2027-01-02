import type { PostSummary } from "./types";

/** Language of the lists without a `lang` parameter. */
export const DEFAULT_LANGUAGE = "en";

type Version = Pick<PostSummary, "lang" | "translationKey">;

export function languageOf(post: Pick<PostSummary, "lang">): string {
	return post.lang.toLowerCase().split("-")[0];
}

export function blogLanguages(posts: Version[]): string[] {
	return [...new Set(posts.map(languageOf))].sort();
}

/** The language of a list page. An unknown language gives the default one. */
export function requestedLanguage(url: { searchParams: Pick<URLSearchParams, "get"> }, posts: Version[]): string {
	const lang = url.searchParams.get("lang")?.toLowerCase() ?? "";
	return blogLanguages(posts).includes(lang) ? lang : DEFAULT_LANGUAGE;
}

/**
 * One version of each post: the one in this language, or the first one if there is no such translation. A post without
 * a translation stays, so that a language does not hide posts.
 */
export function preferLanguage<Post extends Version>(posts: Post[], lang: string): Post[] {
	const chosen = new Map<string, Post>();
	for (const post of posts) {
		if (!post.translationKey) continue;
		const current = chosen.get(post.translationKey);
		if (!current || (languageOf(current) !== lang && languageOf(post) === lang)) chosen.set(post.translationKey, post);
	}
	return posts.filter((post) => !post.translationKey || chosen.get(post.translationKey) === post);
}
