import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { tagSlug } from "../src/lib/blog/tag-slug.ts";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const MARKDOWN_IMAGE_PATTERN = /!\[([^\]]*)\]\((<[^>]+>|[^\s)]+)(?:\s+["'][^"']*["'])?\)/g;
export const MARKDOWN_LINK_PATTERN = /(?<!!)\[([^\]]+)\]\((<[^>]+>|[^\s)]+)(?:\s+["'][^"']*["'])?\)/g;

/** Addresses below /blog/ that belong to site pages. */
const RESERVED_SLUGS = new Set(["archive", "feeds", "tags"]);
const LANGUAGE_PATTERN = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;
const dateTimeSchema = z.preprocess(
	(value) => (value instanceof Date ? value.toISOString() : value),
	z.iso.datetime({ offset: true }),
);

const postSchema = z
	.object({
		title: z.string().trim().min(1),
		description: z.string().trim().min(1),
		published: dateTimeSchema,
		updated: dateTimeSchema.optional(),
		lang: z.string().regex(LANGUAGE_PATTERN).default("en"),
		tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
		draft: z.boolean(),
		cover: z.string().trim().min(1).optional(),
		coverAlt: z.string().trim().min(1).optional(),
		coverDark: z.string().trim().min(1).optional(),
		socialImage: z.string().trim().min(1).optional(),
		socialImageAlt: z.string().trim().min(1).optional(),
		comments: z.url().optional(),
		aliases: z.array(z.string().regex(SLUG_PATTERN, "aliases must be lower-kebab-case slugs")).default([]),
		translationKey: z.string().regex(SLUG_PATTERN, "translationKey must be lower-kebab-case").optional(),
		series: z.string().trim().min(1).max(80).optional(),
		seriesOrder: z.number().int().positive().optional(),
	})
	.strict()
	.superRefine((post, context) => {
		const normalizedTags = post.tags.map((tag) => tag.toLocaleLowerCase());
		if (new Set(normalizedTags).size !== normalizedTags.length) {
			context.addIssue({ code: "custom", path: ["tags"], message: "tags must be unique (case-insensitive)" });
		}
		if (post.tags.some((tag) => !tagSlug(tag))) {
			context.addIssue({ code: "custom", path: ["tags"], message: "tags must contain a letter or a digit" });
		}
		validatePair(post, context, "series", "seriesOrder");
		validatePair(post, context, "cover", "coverAlt");
		validatePair(post, context, "socialImage", "socialImageAlt");
		if (post.coverDark && !post.cover) {
			context.addIssue({ code: "custom", path: ["coverDark"], message: "coverDark needs a cover" });
		}
		if (post.coverDark && isRemoteAsset(post.coverDark)) {
			context.addIssue({ code: "custom", path: ["coverDark"], message: "coverDark must reference a local post asset" });
		}
		if (post.cover && isRemoteAsset(post.cover)) {
			context.addIssue({
				code: "custom",
				path: ["cover"],
				message: "cover must reference a local post asset",
			});
		}
		if (post.socialImage && isRemoteAsset(post.socialImage)) {
			context.addIssue({
				code: "custom",
				path: ["socialImage"],
				message: "socialImage must reference a local post asset",
			});
		}
		if (post.updated && Date.parse(post.updated) < Date.parse(post.published)) {
			context.addIssue({ code: "custom", path: ["updated"], message: "updated must not be earlier than published" });
		}
	});

function validatePair(post, context, valueKey, altKey) {
	if (post[valueKey] && !post[altKey]) {
		context.addIssue({ code: "custom", path: [altKey], message: `${altKey} is required when ${valueKey} is set` });
	}
	if (!post[valueKey] && post[altKey]) {
		context.addIssue({ code: "custom", path: [valueKey], message: `${valueKey} is required when ${altKey} is set` });
	}
}

export function isRemoteAsset(value) {
	return /^(?:https?:)?\/\//i.test(value) || /^(?:data|mailto|tel):/i.test(value) || value.startsWith("#");
}

export function splitAssetReference(value) {
	const normalized = value.replace(/^<|>$/g, "");
	const separator = normalized.search(/[?#]/);
	return separator === -1
		? { pathname: normalized, suffix: "" }
		: { pathname: normalized.slice(0, separator), suffix: normalized.slice(separator) };
}

export function resolvePostAsset(root, slug, assetUrl, { required = true } = {}) {
	if (isRemoteAsset(assetUrl)) return;

	const staticRoot = path.resolve(root, "static");
	const postAssetRoot = path.resolve(staticRoot, "blog", slug);
	const sharedStickerRoot = path.resolve(staticRoot, "stickers");
	const { pathname, suffix } = splitAssetReference(assetUrl);
	let decoded;
	try {
		decoded = decodeURIComponent(pathname);
	} catch {
		throw new Error(`Invalid percent encoding in asset URL ${assetUrl}`);
	}
	const assetPath = decoded.startsWith("/")
		? path.resolve(staticRoot, `.${decoded}`)
		: path.resolve(postAssetRoot, decoded);

	const isPostAsset = assetPath === postAssetRoot || assetPath.startsWith(`${postAssetRoot}${path.sep}`);
	const isSharedSticker = assetPath === sharedStickerRoot || assetPath.startsWith(`${sharedStickerRoot}${path.sep}`);
	if (!isPostAsset && !isSharedSticker) {
		if (!required) return;
		throw new Error(`Blog asset ${assetUrl} must stay inside static/blog/${slug}/ or static/stickers/`);
	}
	if (!statSafe(assetPath)) {
		if (!required) return;
		throw new Error(`Blog asset does not exist: ${path.relative(root, assetPath)}`);
	}

	return {
		path: assetPath,
		sourceKey: path.relative(staticRoot, assetPath).split(path.sep).join("/"),
		suffix,
	};
}

/** Find the dark-theme image next to an image: `chart.png` has `chart.dark.png` or `chart.dark.svg`. */
export function findDarkVariant(root, slug, resolved) {
	const { dir, name } = path.parse(resolved.path);
	if (name.endsWith(".dark")) return;
	const variants = readdirSync(dir).filter((file) => path.parse(file).name === `${name}.dark`);
	if (variants.length > 1) throw new Error(`${slug}: ${name} has more than one dark image: ${variants.join(", ")}`);
	if (variants.length === 0) return;
	const sourceKey = path.posix.join(path.posix.dirname(resolved.sourceKey), variants[0]);
	return resolvePostAsset(root, slug, `/${sourceKey.split("/").map(encodeURIComponent).join("/")}`);
}

function statSafe(filePath) {
	try {
		return statSync(filePath).isFile();
	} catch {
		return false;
	}
}

function isFediverseStatusUrl(value) {
	if (!value) return true;

	try {
		const url = new URL(value);
		if (url.protocol !== "https:" || url.username || url.password || (url.port && url.port !== "443")) return false;
		return (
			/^\/@[^/]+\/[^/]+\/?$/.test(url.pathname) ||
			/^\/users\/[^/]+\/statuses\/[^/]+\/?$/.test(url.pathname) ||
			/^\/notice\/[^/]+\/?$/.test(url.pathname)
		);
	} catch {
		return false;
	}
}

function formatZodError(error) {
	return error.issues.map((issue) => `${issue.path.join(".") || "frontmatter"}: ${issue.message}`).join("; ");
}

function validateMarkdownImages(root, slug, source) {
	const prose = source.replace(/^(?:```|~~~)[^\n]*\n[^]*?^(?:```|~~~)\s*$/gm, "");
	for (const match of prose.matchAll(MARKDOWN_IMAGE_PATTERN)) {
		const [, alt, url] = match;
		if (!alt.trim()) {
			throw new Error(`Markdown image ${url} needs meaningful alt text; use an explicit <img alt=""> for decoration`);
		}
		if (isRemoteAsset(url)) throw new Error(`Markdown image ${url} must reference a local post asset`);
		resolvePostAsset(root, slug, url);
	}
}

/** Check the rules that need more than one post. Drafts take part, so that a conflict shows before publication. */
function validateCollection(posts) {
	const claim = (owners, key, slug, describe) => {
		if (owners.has(key)) throw new Error(`${slug}.md: ${describe(owners.get(key))}`);
		owners.set(key, slug);
	};
	const slugs = new Map(posts.map((post) => [post.slug, post.slug]));
	const translations = new Map();
	const seriesParts = new Map();
	const tags = new Map();

	for (const post of posts) {
		for (const slug of [post.slug, ...post.aliases]) {
			if (RESERVED_SLUGS.has(slug)) throw new Error(`${post.slug}.md: ${slug} is a reserved blog address`);
		}
		for (const alias of post.aliases) {
			claim(slugs, alias, post.slug, (owner) => `alias ${alias} is already used by ${owner}.md`);
		}
		if (post.translationKey) {
			const language = post.lang.toLowerCase();
			claim(
				translations,
				`${post.translationKey}\n${language}`,
				post.slug,
				(owner) => `${owner}.md is already the ${language} translation of ${post.translationKey}`,
			);
		}
		if (post.series) {
			// Translations of one part share its number.
			const key = `${post.series.toLowerCase()}\n${post.lang.toLowerCase()}\n${post.seriesOrder}`;
			claim(
				seriesParts,
				key,
				post.slug,
				(owner) => `${owner}.md is already part ${post.seriesOrder} of ${post.series}`,
			);
		}
		for (const tag of post.tags) {
			const slug = tagSlug(tag);
			const label = tag.toLocaleLowerCase();
			if ((tags.get(slug) ?? label) !== label) {
				throw new Error(`${post.slug}.md: tags "${tag}" and "${tags.get(slug)}" have the same address ${slug}`);
			}
			tags.set(slug, label);
		}
	}
}

export function readSourcePosts(root, buildTime, includePreviews) {
	const directory = path.resolve(root, "src/lib/blog/posts");
	const buildTimestamp = Date.parse(buildTime);

	const posts = readdirSync(directory, { withFileTypes: true })
		.filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
		.map((entry) => {
			const slug = entry.name.slice(0, -3);
			if (!SLUG_PATTERN.test(slug)) throw new Error(`${entry.name}: post filename must be lower-kebab-case`);

			const modulePath = path.join(directory, entry.name);
			const source = readFileSync(modulePath, "utf8");
			const parsed = matter(source);
			const result = postSchema.safeParse(parsed.data);
			if (!result.success) throw new Error(`${entry.name}: ${formatZodError(result.error)}`);

			const metadata = result.data;
			if (!isFediverseStatusUrl(metadata.comments)) {
				throw new Error(`${entry.name}: comments must be a Mastodon status or Pleroma /notice/ HTTPS URL`);
			}
			if (metadata.cover) resolvePostAsset(root, slug, metadata.cover);
			if (metadata.coverDark) resolvePostAsset(root, slug, metadata.coverDark);
			if (metadata.socialImage) resolvePostAsset(root, slug, metadata.socialImage);
			validateMarkdownImages(root, slug, parsed.content);

			const isPublic = !metadata.draft && Date.parse(metadata.published) <= buildTimestamp;
			return {
				slug,
				...metadata,
				isPublic,
				modulePath: `/src/lib/blog/posts/${entry.name}`,
				source: parsed.content,
			};
		});
	validateCollection(posts);

	return posts
		.filter((post) => includePreviews || post.isPublic)
		.sort(
			(left, right) => Date.parse(right.published) - Date.parse(left.published) || (left.slug < right.slug ? -1 : 1),
		);
}
