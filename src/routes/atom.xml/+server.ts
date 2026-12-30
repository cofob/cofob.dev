import { feedResponse } from "#lib/server/feed-response.ts";

export const GET = () => feedResponse("atom");
