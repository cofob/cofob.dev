import { error } from "@sveltejs/kit";
import { getPublicPosts } from "#lib/blog/catalog.ts";
import { renderAtomFeed, renderRssFeed, type FeedOptions } from "#lib/blog/feed.ts";
import { tagHref } from "#lib/blog/links.ts";
import { filterPostsByTag, findTag } from "#lib/blog/list.ts";
import { languageOf } from "#lib/blog/language.ts";

const FORMATS = {
	rss: { render: renderRssFeed, type: "application/rss+xml" },
	atom: { render: renderAtomFeed, type: "application/atom+xml" },
};
export type FeedFormat = keyof typeof FORMATS;

export async function feedResponse(format: FeedFormat, options?: FeedOptions): Promise<Response> {
	const { render, type } = FORMATS[format];
	return new Response(await render(options), {
		headers: { "cache-control": "public, max-age=600", "content-type": `${type}; charset=utf-8` },
	});
}

export function tagFeedResponse(format: FeedFormat, slug: string): Promise<Response> {
	const posts = getPublicPosts();
	const tag = findTag(posts, slug);
	if (!tag) error(404, "Tag not found");
	return feedResponse(format, {
		posts: filterPostsByTag(posts, tag),
		title: `cofob.dev blog: ${tag}`,
		pagePath: tagHref(tag),
		feedPath: `${tagHref(tag)}${format}.xml`,
	});
}

export function languageFeedResponse(format: FeedFormat, lang: string): Promise<Response> {
	const posts = getPublicPosts().filter((post) => languageOf(post) === lang);
	if (posts.length === 0) error(404, "Language not found");
	return feedResponse(format, {
		posts,
		title: `cofob.dev blog (${lang})`,
		lang,
		feedPath: `/blog/feeds/${lang}/${format}.xml`,
	});
}
