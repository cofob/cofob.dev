import { getPublicPosts } from "#lib/blog/catalog.ts";
import { blogLanguages, preferLanguage, requestedLanguage } from "#lib/blog/language.ts";
import { collectTags, filterPostsByTag } from "#lib/blog/list.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ setHeaders, url }) => {
	setHeaders({ "cache-control": "public, max-age=300" });
	const allPosts = getPublicPosts();
	const lang = requestedLanguage(url, allPosts);
	const posts = preferLanguage(allPosts, lang);
	return {
		lang,
		languages: blogLanguages(allPosts),
		tags: collectTags(posts).map((tag) => ({ tag, count: filterPostsByTag(posts, tag).length })),
	};
};
