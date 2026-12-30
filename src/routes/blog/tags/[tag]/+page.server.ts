import { error } from "@sveltejs/kit";
import { getPublicPosts } from "#lib/blog/catalog.ts";
import { blogLanguages, preferLanguage, requestedLanguage } from "#lib/blog/language.ts";
import { collectTags, filterPostsByTag, findTag, paginatePosts, parsePage } from "#lib/blog/list.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ params, setHeaders, url }) => {
	const allPosts = getPublicPosts();
	const lang = requestedLanguage(url, allPosts);
	const tag = findTag(allPosts, params.tag);
	if (!tag) error(404, "Tag not found");

	setHeaders({ "cache-control": "public, max-age=300" });
	return {
		...paginatePosts(preferLanguage(filterPostsByTag(allPosts, tag), lang), parsePage(url.searchParams.get("page"))),
		tag,
		tags: collectTags(preferLanguage(allPosts, lang)),
		lang,
		languages: blogLanguages(allPosts),
	};
};
