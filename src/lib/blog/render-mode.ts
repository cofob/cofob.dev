import { getContext, setContext } from "svelte";
import { blogMessages, type BlogMessages } from "./messages";

export type BlogRenderMode = "browser" | "portable";

export const BLOG_RENDER_MODE = Symbol("cofob.blog-render-mode");
const BLOG_LANGUAGE = Symbol("cofob.blog-language");

export function getBlogRenderMode(): BlogRenderMode {
	return getContext<BlogRenderMode | undefined>(BLOG_RENDER_MODE) ?? "browser";
}

/** Give the components of a post its language. The function lets the language change on navigation. */
export function setBlogLanguage(lang: () => string): void {
	setContext(BLOG_LANGUAGE, lang);
}

/** Texts in the language of the current post. Read the result in a template or in `$derived`. */
export function getBlogMessages(): () => BlogMessages {
	const lang = getContext<(() => string) | undefined>(BLOG_LANGUAGE);
	return () => blogMessages(lang?.() ?? "en");
}

/** Context for rendering a post outside its page. */
export function createBlogContext(lang: string, mode: BlogRenderMode = "browser"): Map<unknown, unknown> {
	return new Map<unknown, unknown>([
		[BLOG_RENDER_MODE, mode],
		[BLOG_LANGUAGE, () => lang],
	]);
}

export function createPortableBlogContext(lang = "en"): Map<unknown, unknown> {
	return createBlogContext(lang, "portable");
}
