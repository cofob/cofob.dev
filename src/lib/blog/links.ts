import { resolve } from "$app/paths";
import { tagSlug } from "./tag-slug";

export function tagHref(tag: string, page = 1): string {
	const path = resolve("/blog/tags/[tag]", { tag: encodeURIComponent(tagSlug(tag)) });
	// The router adds the slash too, but links and canonical addresses must not need a redirect.
	return withPage(path.endsWith("/") ? path : `${path}/`, page);
}

export function blogHref(page = 1): string {
	return withPage(`${resolve("/blog").replace(/\/$/, "")}/`, page);
}

function withPage(path: string, page: number): string {
	return page > 1 ? `${path}?page=${page}` : path;
}
