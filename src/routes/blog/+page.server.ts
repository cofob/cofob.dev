import { redirect } from "@sveltejs/kit";
import { getPublicPosts } from "#lib/blog/catalog.ts";
import { tagHref } from "#lib/blog/links.ts";
import { collectTags, paginatePosts, parsePage } from "#lib/blog/list.ts";
import { blogLanguages, preferLanguage, requestedLanguage } from "#lib/blog/language.ts";
import { tagSlug } from "#lib/blog/tag-slug.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ setHeaders, url }) => {
	const page = parsePage(url.searchParams.get("page"));
	// Earlier versions of the site had tag pages at /blog/?tag=name.
	const tag = url.searchParams.get("tag") ?? "";
	if (tagSlug(tag)) {
		// Route links can be relative during server rendering.
		const target = new URL(tagHref(tag, { page }), url);
		redirect(301, target.pathname + target.search);
	}

	setHeaders({ "cache-control": "public, max-age=300" });
	const allPosts = getPublicPosts();
	const lang = requestedLanguage(url, allPosts);
	const posts = preferLanguage(allPosts, lang);
	return {
		...paginatePosts(posts, page),
		tags: collectTags(posts),
		lang,
		languages: blogLanguages(allPosts),
	};
};
