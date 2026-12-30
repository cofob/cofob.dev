import { getPublicPosts } from "#lib/blog/catalog.ts";
import { blogLanguages, preferLanguage, requestedLanguage } from "#lib/blog/language.ts";
import { groupByYear } from "#lib/blog/list.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ setHeaders, url }) => {
	setHeaders({ "cache-control": "public, max-age=300" });
	const allPosts = getPublicPosts();
	const lang = requestedLanguage(url, allPosts);
	return {
		lang,
		languages: blogLanguages(allPosts),
		years: groupByYear(preferLanguage(allPosts, lang)).map(({ year, posts }) => ({
			year,
			posts: posts.map(({ slug, title, published, lang }) => ({ slug, title, published, lang })),
		})),
	};
};
