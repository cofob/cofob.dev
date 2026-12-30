import { getPublicPosts } from "#lib/blog/catalog.ts";
import { groupByYear } from "#lib/blog/list.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ setHeaders }) => {
	setHeaders({ "cache-control": "public, max-age=300" });
	return {
		years: groupByYear(getPublicPosts()).map(({ year, posts }) => ({
			year,
			posts: posts.map(({ slug, title, published, lang }) => ({ slug, title, published, lang })),
		})),
	};
};
