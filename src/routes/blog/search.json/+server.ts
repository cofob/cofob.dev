import { getPublicPosts } from "#lib/blog/catalog.ts";
import { getPostText } from "#lib/server/post-text.ts";
import type { SearchDocument } from "#lib/blog/types.ts";

export const prerender = true;

export function GET() {
	const posts: SearchDocument[] = getPublicPosts().map(
		({ slug, title, description, published, updated, lang, tags, readingMinutes, translationKey }) => ({
			slug,
			title,
			description,
			published,
			updated,
			lang,
			tags,
			readingMinutes,
			translationKey,
			sections: getPostText(slug).sections,
		}),
	);

	return Response.json(posts, {
		headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
	});
}
