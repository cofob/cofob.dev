import { dev } from "$app/env";
import { error, redirect } from "@sveltejs/kit";
import { getPost, getPublicPostEntries, getPublicPosts } from "#lib/blog/catalog.ts";
import { tableOfContents } from "#lib/blog/headings.ts";
import { adjacentPosts, relatedPosts, seriesPosts } from "#lib/blog/related.ts";
import { getPostText } from "#lib/server/post-text.ts";
import { findPostByAlias, postTranslations } from "#lib/blog/addresses.ts";
import { getServerComments } from "#lib/server/fediverse-comments.ts";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => getPublicPostEntries();

export const load: PageServerLoad = async ({ params, fetch, setHeaders, url }) => {
	const posts = getPublicPosts();
	const post = getPost(params.slug);
	const renamed = post ? undefined : findPostByAlias(posts, params.slug);
	if (renamed) redirect(301, `/blog/${renamed.slug}/${url.search}`);
	if (!post || (!dev && !post.isPublic)) error(404, "Post not found");

	setHeaders({ "cache-control": "public, max-age=300, stale-while-revalidate=600" });
	const commentMode: "manual" | "automatic" = process.env.COMMENTS_MODE === "manual" ? "manual" : "automatic";
	const comments =
		post.comments && commentMode === "automatic" ? await getServerComments(post.comments, fetch) : undefined;

	const { older, newer } = adjacentPosts(posts, post);
	const link = ({ slug, title }: { slug: string; title: string }) => ({ slug, title });
	return {
		post,
		contents: tableOfContents(getPostText(post.slug).headings),
		translations: postTranslations(posts, post),
		series: seriesPosts(posts, post).map(link),
		older: older && link(older),
		newer: newer && link(newer),
		related: relatedPosts(posts, post),
		commentMode,
		comments,
	};
};
