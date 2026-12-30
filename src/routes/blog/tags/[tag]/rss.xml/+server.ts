import { tagFeedResponse } from "#lib/server/feed-response.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = ({ params }) => tagFeedResponse("rss", params.tag);
