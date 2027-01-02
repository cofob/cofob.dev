import type { PostMetadata, PostSummary } from "./types";

/** The current post for an earlier slug. */
export function findPostByAlias<Post extends Pick<PostMetadata, "aliases">>(
	posts: Post[],
	alias: string,
): Post | undefined {
	return posts.find((post) => post.aliases.includes(alias));
}

/** The first address of a post. Feed IDs use it, so that a renamed post is not new for subscribers. */
export function originalPostPath(post: Pick<PostSummary, "slug" | "aliases">): string {
	return `/blog/${post.aliases[0] ?? post.slug}/`;
}

/** All public versions of a post, itself included, or nothing if there is no translation. */
export function postTranslations(
	posts: PostSummary[],
	post: Pick<PostSummary, "translationKey">,
): Array<{ slug: string; lang: string; path: string }> {
	if (!post.translationKey) return [];
	const versions = posts.filter((candidate) => candidate.translationKey === post.translationKey);
	if (versions.length < 2) return [];
	return versions
		.map(({ slug, lang }) => ({ slug, lang, path: `/blog/${slug}/` }))
		.sort((left, right) => left.lang.localeCompare(right.lang));
}
