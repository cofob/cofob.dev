import { getPublicPosts } from "#lib/blog/catalog.ts";
import { preferLanguage, requestedLanguage } from "#lib/blog/language.ts";
import { archiveHref, blogHref, tagHref, tagsHref } from "#lib/blog/links.ts";
import { filterPostsByTag, findTag, paginatePosts, parsePage } from "#lib/blog/list.ts";
import { tagSlug } from "#lib/blog/tag-slug.ts";

export interface LegacyList {
	lang: string;
	number: number;
	tag?: string;
	section: "blog" | "archive" | "tags" | "tag";
}

export function legacyListTarget(href: string, { lang, number, tag, section }: LegacyList) {
	const url = new URL(href);
	const parameters = new URLSearchParams(url.search);
	const legacyTag = section === "blog" ? parameters.get("tag") : null;
	if (legacyTag === null && !parameters.has("lang") && !parameters.has("page")) return;

	const posts = getPublicPosts();
	const selectedLanguage = parameters.has("lang") ? requestedLanguage(url, posts) : lang;
	const slug = tagSlug(legacyTag ?? "");
	const selectedTag = slug ? (findTag(posts, slug) ?? legacyTag ?? undefined) : tag;
	const matching = selectedTag ? filterPostsByTag(posts, selectedTag) : posts;
	const requestedPage = parameters.has("page") ? parsePage(parameters.get("page")) : number;
	const selectedPage = paginatePosts(preferLanguage(matching, selectedLanguage), requestedPage).page;
	const options = { lang: selectedLanguage, page: selectedPage };
	const path = selectedTag
		? tagHref(selectedTag, options)
		: section === "archive"
			? archiveHref({ lang: selectedLanguage })
			: section === "tags"
				? tagsHref({ lang: selectedLanguage })
				: blogHref(options);

	parameters.delete("lang");
	parameters.delete("page");
	if (section === "blog") parameters.delete("tag");
	const target = new URL(path, url);
	target.search = parameters.toString();
	target.hash = url.hash;
	return target;
}
