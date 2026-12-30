import { resolve } from "$app/paths";
import { DEFAULT_LANGUAGE } from "./language";
import { tagSlug } from "./tag-slug";

export interface ListOptions {
	page?: number;
	lang?: string;
}

export function blogHref(options?: ListOptions): string {
	return listHref(resolve("/blog"), options);
}

export function tagsHref(options?: ListOptions): string {
	return listHref(resolve("/blog/tags"), options);
}

export function archiveHref(options?: ListOptions): string {
	return listHref(resolve("/blog/archive"), options);
}

export function tagHref(tag: string, options?: ListOptions): string {
	return listHref(resolve("/blog/tags/[tag]", { tag: encodeURIComponent(tagSlug(tag)) }), options);
}

/** Links and canonical addresses have the final slash, because the router redirects without it. */
function listHref(path: string, { page = 1, lang = DEFAULT_LANGUAGE }: ListOptions = {}): string {
	const parameters = [];
	if (lang !== DEFAULT_LANGUAGE) parameters.push(`lang=${encodeURIComponent(lang)}`);
	if (page > 1) parameters.push(`page=${page}`);
	return `${path.replace(/\/$/, "")}/${parameters.length > 0 ? `?${parameters.join("&")}` : ""}`;
}
