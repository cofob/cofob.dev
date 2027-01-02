import { buildTime, getPublicPosts, siteSocialImage } from "#lib/blog/catalog.ts";
import { postTranslations } from "#lib/blog/addresses.ts";
import { archiveHref, blogHref, tagHref, tagsHref } from "#lib/blog/links.ts";
import { collectTags, filterPostsByTag } from "#lib/blog/list.ts";
import { absoluteSiteUrl } from "#lib/blog/url.ts";
import { escapeXml } from "#lib/blog/xml.ts";
import { blogLanguages } from "#lib/blog/language.ts";
import { parseListPath } from "#lib/blog/list-path.ts";
import { listEntries } from "#lib/server/blog-lists.ts";

export const prerender = true;

export async function GET() {
	const headers = {
		"Cache-Control": "public, max-age=3600",
		"Content-Type": "application/xml",
	};
	const posts = getPublicPosts();
	const latestPostChange =
		posts.length === 0
			? buildTime
			: posts
					.slice(1)
					.reduce(
						(latest, post) =>
							Date.parse(post.updated ?? post.published) > Date.parse(latest)
								? (post.updated ?? post.published)
								: latest,
						posts[0].updated ?? posts[0].published,
					);

	const staticPages = [
		{
			path: "/",
			priority: "1",
			changefreq: "weekly",
			lastmod: latestPostChange.slice(0, 10),
			images: siteSocialImage ? [siteSocialImage.src] : [],
			alternates: [],
		},
	];
	const changed = (post: { published: string; updated?: string }) => (post.updated ?? post.published).slice(0, 10);
	const languages = blogLanguages(posts);
	const entries = (href: typeof blogHref, lists: ReturnType<typeof listEntries>, lastmod: string) =>
		lists.map(({ list }) => {
			const options = parseListPath(list);
			return {
				path: href(options),
				lastmod,
				priority: href === blogHref ? "0.8" : "0.4",
				changefreq: "weekly",
				images: [],
				alternates: options.page === 1 ? languages.map((lang) => ({ lang, path: href({ lang }) })) : [],
			};
		});
	const lastmod = latestPostChange.slice(0, 10);
	const listPages = [
		...entries(blogHref, listEntries(undefined, true), lastmod),
		...entries(archiveHref, listEntries(), lastmod),
		...entries(tagsHref, listEntries(), lastmod),
		...collectTags(posts).flatMap((tag) =>
			entries(
				(options) => tagHref(tag, options),
				listEntries(tag, true),
				filterPostsByTag(posts, tag).map(changed).sort().at(-1) ?? lastmod,
			),
		),
	];
	const postPages = posts.map((post) => ({
		path: `/blog/${post.slug}/`,
		alternates: postTranslations(posts, post),
		priority: "0.7",
		changefreq: "monthly",
		lastmod: (post.updated ?? post.published).slice(0, 10),
		images: [...new Set([post.cover?.src, post.socialImage?.src].filter((value): value is string => Boolean(value)))],
	}));
	const urls = [...staticPages, ...postPages, ...listPages]
		.map(
			(page) => `<url>
		<loc>${escapeXml(absoluteSiteUrl(page.path))}</loc>
		<changefreq>${page.changefreq}</changefreq>
		<priority>${page.priority}</priority>
		<lastmod>${page.lastmod}</lastmod>
		${page.images.map((image) => `<image:image><image:loc>${escapeXml(absoluteImageUrl(image))}</image:loc></image:image>`).join("\n\t\t")}
		${page.alternates.map(({ lang, path }) => `<xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(absoluteSiteUrl(path))}" />`).join("\n\t\t")}
	</url>`,
		)
		.join("\n\t");

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">
	${urls}
</urlset>`,
		{ headers: headers },
	);
}

function absoluteImageUrl(value: string): string {
	return value.startsWith("http://") || value.startsWith("https://") ? value : absoluteSiteUrl(value);
}
