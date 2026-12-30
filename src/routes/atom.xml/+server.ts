import { renderAtomFeed } from "#lib/blog/feed.ts";

export async function GET() {
	return new Response(await renderAtomFeed(), {
		headers: {
			"cache-control": "public, max-age=600",
			"content-type": "application/atom+xml; charset=utf-8",
		},
	});
}
