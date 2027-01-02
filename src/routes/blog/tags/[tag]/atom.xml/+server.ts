import { getPublicPosts } from "#lib/blog/catalog.ts";
import { collectTags } from "#lib/blog/list.ts";
import { tagSlug } from "#lib/blog/tag-slug.ts";
import { tagFeedResponse } from "#lib/server/feed-response.ts";
import type { EntryGenerator, RequestHandler } from "./$types";

export const prerender = true;

export const GET: RequestHandler = ({ params }) => tagFeedResponse("atom", params.tag);

export const entries: EntryGenerator = () => collectTags(getPublicPosts()).map((tag) => ({ tag: tagSlug(tag) }));
