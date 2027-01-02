import { resolve } from "$app/paths";
import { listPathFor, type ListOptions } from "./list-path";
import { tagSlug } from "./tag-slug";

export function blogHref(options?: ListOptions): string {
	return withSlash(resolve("/blog/[...list=blogList]", { list: listPathFor(options) }));
}

export function tagsHref(options?: ListOptions): string {
	return withSlash(resolve("/blog/tags/[...list=blogList]", { list: listPathFor(options) }));
}

export function archiveHref(options?: ListOptions): string {
	return withSlash(resolve("/blog/archive/[...list=blogList]", { list: listPathFor(options) }));
}

export function tagHref(tag: string, options?: ListOptions): string {
	return withSlash(
		resolve("/blog/tags/[tag]/[...list=blogList]", {
			tag: encodeURIComponent(tagSlug(tag)),
			list: listPathFor(options),
		}),
	);
}

function withSlash(path: string) {
	return path.endsWith("/") ? path : `${path}/`;
}
