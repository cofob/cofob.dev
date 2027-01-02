import { getPublicPosts } from "#lib/blog/catalog.ts";
import { blogLanguages } from "#lib/blog/language.ts";
import { languageFeedResponse } from "#lib/server/feed-response.ts";
import type { EntryGenerator, RequestHandler } from "./$types";

export const prerender = true;

export const GET: RequestHandler = ({ params }) => languageFeedResponse("atom", params.lang);

export const entries: EntryGenerator = () => blogLanguages(getPublicPosts()).map((lang) => ({ lang }));
