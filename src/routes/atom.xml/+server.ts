import { feedResponse } from "#lib/server/feed-response.ts";

export const prerender = true;

export const GET = () => feedResponse("atom");
