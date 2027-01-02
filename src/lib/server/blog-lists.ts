import { error } from "@sveltejs/kit";
import { getPublicPosts } from "#lib/blog/catalog.ts";
import { DEFAULT_LANGUAGE, blogLanguages, preferLanguage } from "#lib/blog/language.ts";
import { filterPostsByTag, paginatePosts } from "#lib/blog/list.ts";
import { listPathFor, parseListPath } from "#lib/blog/list-path.ts";

export function listEntries(tag?: string, paginate = false) {
	const posts = getPublicPosts();
	const languages = new Set([DEFAULT_LANGUAGE, ...blogLanguages(posts)]);
	const matching = tag ? filterPostsByTag(posts, tag) : posts;
	return [...languages].flatMap((lang) => {
		const pageCount = paginate ? paginatePosts(preferLanguage(matching, lang), 1).pageCount : 1;
		return Array.from({ length: pageCount }, (_, index) => ({ list: listPathFor({ lang, page: index + 1 }) }));
	});
}

export function loadList(path: string) {
	const allPosts = getPublicPosts();
	const languages = blogLanguages(allPosts);
	const { lang, page } = parseListPath(path);
	if (path !== listPathFor({ lang, page }) || (lang !== DEFAULT_LANGUAGE && !languages.includes(lang))) {
		error(404, "List not found");
	}
	return { lang, page, languages, allPosts, posts: preferLanguage(allPosts, lang) };
}
