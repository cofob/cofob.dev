import { error } from "@sveltejs/kit";
import { collectTags, paginatePosts } from "#lib/blog/list.ts";
import { listEntries, loadList } from "#lib/server/blog-lists.ts";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => listEntries(undefined, true);

export const load: PageServerLoad = ({ params }) => {
	const { posts, lang, languages, page } = loadList(params.list);
	const pagination = paginatePosts(posts, page);
	if (pagination.page !== page) error(404, "List not found");
	return { ...pagination, tags: collectTags(posts), lang, languages };
};
