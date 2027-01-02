import { groupByYear } from "#lib/blog/list.ts";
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
		years: groupByYear(posts).map(({ year, posts }) => ({
			year,
			posts: posts.map(({ slug, title, published, lang }) => ({ slug, title, published, lang })),
		})),
	};
};
