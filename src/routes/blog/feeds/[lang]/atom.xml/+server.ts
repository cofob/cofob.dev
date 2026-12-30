import { languageFeedResponse } from "#lib/server/feed-response.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = ({ params }) => languageFeedResponse("atom", params.lang);
