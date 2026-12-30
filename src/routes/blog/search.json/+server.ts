import { getPublicPosts } from "#lib/blog/catalog.ts";
import type { SearchPost } from "#lib/blog/types.ts";

export const prerender = true;

export function GET() {
	const posts: SearchPost[] = getPublicPosts().map(
		({ slug, title, description, published, updated, lang, tags, readingMinutes }) => ({
			slug,
			title,
			description,
			published,
			updated,
			lang,
			tags,
			readingMinutes,
		}),
	);

	return Response.json(posts, {
		headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
	});
}
