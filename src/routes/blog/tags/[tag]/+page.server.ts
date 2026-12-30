import { error } from "@sveltejs/kit";
import { getPublicPosts } from "#lib/blog/catalog.ts";
import { collectTags, filterPostsByTag, findTag, paginatePosts, parsePage } from "#lib/blog/list.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ params, setHeaders, url }) => {
	const posts = getPublicPosts();
	const tag = findTag(posts, params.tag);
	if (!tag) error(404, "Tag not found");

	setHeaders({ "cache-control": "public, max-age=300" });
	return {
		...paginatePosts(filterPostsByTag(posts, tag), parsePage(url.searchParams.get("page"))),
		tag,
		tags: collectTags(posts),
	};
};
