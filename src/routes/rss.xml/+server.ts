import { renderRssFeed } from "#lib/blog/feed.ts";

export async function GET() {
	return new Response(await renderRssFeed(), {
		headers: {
			"cache-control": "public, max-age=600",
			"content-type": "application/rss+xml; charset=utf-8",
		},
	});
}
