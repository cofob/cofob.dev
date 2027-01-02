import { error } from "@sveltejs/kit";
import { getPublicPosts } from "#lib/blog/catalog.ts";
import { preferLanguage } from "#lib/blog/language.ts";
import { collectTags, filterPostsByTag, findTag, paginatePosts } from "#lib/blog/list.ts";
import { tagSlug } from "#lib/blog/tag-slug.ts";
import { listEntries, loadList } from "#lib/server/blog-lists.ts";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () =>
	collectTags(getPublicPosts()).flatMap((tag) =>
		listEntries(tag, true).map(({ list }) => ({ tag: tagSlug(tag), list })),
	);

export const load: PageServerLoad = ({ params }) => {
	const { allPosts, posts, lang, languages, page } = loadList(params.list);
	const tag = findTag(allPosts, params.tag);
	if (!tag) error(404, "Tag not found");
	const pagination = paginatePosts(preferLanguage(filterPostsByTag(allPosts, tag), lang), page);
	if (pagination.page !== page) error(404, "List not found");
	return { ...pagination, tag, tags: collectTags(posts), lang, languages };
};
