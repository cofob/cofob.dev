import path from "node:path";
import { MARKDOWN_LINK_PATTERN, resolvePostAsset } from "./blog-content.js";
import { analyzePostText } from "./blog-text.js";
import { tagSlug } from "../src/lib/blog/tag-slug.ts";

const SITE_ORIGIN = "https://cofob.dev";
const BLOG_PAGES = new Set(["/blog", "/blog/archive", "/blog/tags", "/blog/search.json", "/blog/play_asciinema"]);
/** IDs that the article layout adds. */
const LAYOUT_IDS = ["comments-heading", "related-heading", "series-heading"];

function removeCode(source) {
	return source
		.replace(/^\s*(`{3,}|~{3,})[^\n]*\n[^]*?^\s*\1[`~]*\s*$/gm, "")
		.replace(/(`+)(?!`)[^]*?[^`]\1(?!`)/g, "");
}

function collectLinks(source) {
	const prose = removeCode(source);
	return [
		...[...prose.matchAll(MARKDOWN_LINK_PATTERN)].map((match) => match[2].replace(/^<|>$/g, "")),
		...[...prose.matchAll(/^\s{0,3}\[[^\]^]+\]:\s*<?([^\s>]+)/gm)].map((match) => match[1]),
		...[...prose.matchAll(/<a\b[^>]*?\bhref=(['"])([^'"]+)\1/gi)].map((match) => match[2]),
	];
}

/**
 * Check links from posts to the blog: the post, its section, or the local file must exist. A public post must not link
 * to a draft or a scheduled post.
 */
export async function validatePostLinks(root, posts) {
	const targets = new Map();
	for (const post of posts) {
		const { headings } = await analyzePostText(post.slug, post.source);
		const authored = [...post.source.matchAll(/\sid=(['"])([^'"]+)\1/g)].map((match) => match[2]);
		const target = { post, ids: new Set([...headings.map(({ id }) => id), ...authored, ...LAYOUT_IDS]) };
		for (const slug of [post.slug, ...post.aliases]) targets.set(slug, target);
	}
	const tags = new Set(posts.filter((post) => post.isPublic).flatMap((post) => post.tags.map(tagSlug)));

	for (const post of posts) {
		const fail = (link, reason) => {
			throw new Error(`${post.slug}.md: broken link ${link}: ${reason}`);
		};
		for (const link of collectLinks(post.source)) {
			if (link.includes("{")) continue;
			let url;
			try {
				url = new URL(link, `${SITE_ORIGIN}/blog/${post.slug}/`);
			} catch {
				fail(link, "the address is not valid");
			}
			if (url.origin !== SITE_ORIGIN || !/^\/blog(?:\/|$)/.test(url.pathname)) continue;
			if (
				!/^[a-z]+:/i.test(link) &&
				!link.startsWith("#") &&
				resolvePostAsset(root, post.slug, link, { required: false })
			) {
				continue;
			}

			const pathname = decodeURIComponent(url.pathname).replace(/\/$/, "");
			if (BLOG_PAGES.has(pathname) || pathname.startsWith("/blog/feeds/")) continue;
			const tag = pathname.match(/^\/blog\/tags\/([^/]+)/)?.[1];
			if (tag) {
				if (!tags.has(tag)) fail(link, "no public post has this tag");
				continue;
			}
			const target = path.posix.dirname(pathname) === "/blog" && targets.get(path.posix.basename(pathname));
			if (!target) fail(link, "there is no such post or file");
			if (post.isPublic && !target.post.isPublic) fail(link, `${target.post.slug}.md is not public`);
			const id = decodeURIComponent(url.hash.slice(1));
			if (id && !target.ids.has(id)) fail(link, `${target.post.slug}.md has no section #${id}`);
		}
	}
}
