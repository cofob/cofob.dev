import { postTexts } from "virtual:blog-text";
import type { PostText } from "#lib/blog/types.ts";

/** Headings and complete text of a post. This module stays on the server to keep the text out of browser code. */
export function getPostText(slug: string): PostText {
	const text = postTexts[slug];
	if (!text) throw new Error(`Missing text for post ${slug}`);
	return text;
}
