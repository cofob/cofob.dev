import { getPublicPosts } from "#lib/blog/catalog.ts";
import { collectTags, filterPostsByTag, paginatePosts, parsePage } from "#lib/blog/list.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ setHeaders, url }) => {
	setHeaders({ "cache-control": "public, max-age=300" });
	const allPosts = getPublicPosts();
	const requestedTag = url.searchParams.get("tag")?.trim() ?? "";
	const canonicalTag =
		collectTags(allPosts).find((tag) => tag.toLocaleLowerCase() === requestedTag.toLocaleLowerCase()) ?? "";
	const filtered = filterPostsByTag(allPosts, canonicalTag || requestedTag);
	const pagination = paginatePosts(filtered, parsePage(url.searchParams.get("page")));

	return {
		posts: pagination.posts,
		tags: collectTags(allPosts),
		selectedTag: canonicalTag || requestedTag,
		page: pagination.page,
		pageCount: pagination.pageCount,
		total: pagination.total,
	};
};
