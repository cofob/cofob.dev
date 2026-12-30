import type { PageLoad } from "./$types";
import { DEFAULT_LANGUAGE, preferLanguage } from "#lib/blog/language.ts";
import { getPublicPosts } from "#lib/blog/catalog.ts";

export const ssr = true;

export const load: PageLoad = async ({ setHeaders }) => {
	setHeaders({
		"cache-control": "public, max-age=300",
	});

	return { latestPost: preferLanguage(getPublicPosts(), DEFAULT_LANGUAGE)[0] };
};
