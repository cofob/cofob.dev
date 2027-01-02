import { collectTags, filterPostsByTag } from "#lib/blog/list.ts";
import { error } from "@sveltejs/kit";
import { listEntries, loadList } from "#lib/server/blog-lists.ts";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => listEntries();

export const load: PageServerLoad = ({ params }) => {
	const { lang, languages, page, posts } = loadList(params.list);
	if (page !== 1) error(404, "List not found");
	return {
		lang,
		languages,
		tags: collectTags(posts).map((tag) => ({ tag, count: filterPostsByTag(posts, tag).length })),
	};
};
