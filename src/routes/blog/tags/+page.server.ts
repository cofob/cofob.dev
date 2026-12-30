import { getPublicPosts } from "#lib/blog/catalog.ts";
import { collectTags, filterPostsByTag } from "#lib/blog/list.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ setHeaders }) => {
	setHeaders({ "cache-control": "public, max-age=300" });
	const posts = getPublicPosts();
	return { tags: collectTags(posts).map((tag) => ({ tag, count: filterPostsByTag(posts, tag).length })) };
};
