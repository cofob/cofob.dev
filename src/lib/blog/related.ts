import type { PostSummary } from "./types";

const SAME_LANGUAGE_FACTOR = 1.5;

export function languageOf(post: Pick<PostSummary, "lang">): string {
	return post.lang.toLowerCase().split("-")[0];
}

function isTranslation(post: PostSummary, other: PostSummary): boolean {
	return Boolean(post.translationKey) && post.translationKey === other.translationKey;
}

/** One version of each post: the one in the language of `post` if it exists, otherwise all other languages. */
function readableVersions(posts: PostSummary[], post: PostSummary): PostSummary[] {
	const language = languageOf(post);
	const translated = new Set(
		posts.filter((candidate) => languageOf(candidate) === language).map(({ translationKey }) => translationKey),
	);
	return posts.filter(
		(candidate) =>
			candidate.slug === post.slug ||
			(!isTranslation(post, candidate) &&
				(languageOf(candidate) === language || !candidate.translationKey || !translated.has(candidate.translationKey))),
	);
}

/** Posts that share tags. A rare tag counts more than a common one, and posts in the same language come first. */
export function relatedPosts(posts: PostSummary[], post: PostSummary, limit = 3): PostSummary[] {
	const normalize = (tag: string) => tag.toLocaleLowerCase();
	const usage = new Map<string, number>();
	for (const tag of posts.flatMap((candidate) => candidate.tags.map(normalize))) {
		usage.set(tag, (usage.get(tag) ?? 0) + 1);
	}
	const tags = new Set(post.tags.map(normalize));

	return readableVersions(posts, post)
		.filter((candidate) => candidate.slug !== post.slug)
		.map((candidate) => {
			const shared = candidate.tags.map(normalize).filter((tag) => tags.has(tag));
			const weight = shared.reduce((sum, tag) => sum + 1 / (usage.get(tag) ?? 1), 0);
			return { candidate, score: weight * (languageOf(candidate) === languageOf(post) ? SAME_LANGUAGE_FACTOR : 1) };
		})
		.filter(({ score }) => score > 0)
		.sort(
			(left, right) =>
				right.score - left.score || Date.parse(right.candidate.published) - Date.parse(left.candidate.published),
		)
		.slice(0, limit)
		.map(({ candidate }) => candidate);
}

/** The posts before and after a post by date. `posts` are in the order of the blog, from new to old. */
export function adjacentPosts(posts: PostSummary[], post: PostSummary): { older?: PostSummary; newer?: PostSummary } {
	const others = readableVersions(posts, post);
	const index = others.findIndex((candidate) => candidate.slug === post.slug);
	if (index === -1) return {};
	return { older: others[index + 1], newer: others[index - 1] };
}

/** All parts of the series of a post in its language, in the order of the series. */
export function seriesPosts(posts: PostSummary[], post: PostSummary): PostSummary[] {
	if (!post.series) return [];
	const series = post.series.toLowerCase();
	return posts
		.filter((candidate) => candidate.series?.toLowerCase() === series && languageOf(candidate) === languageOf(post))
		.sort((left, right) => (left.seriesOrder ?? 0) - (right.seriesOrder ?? 0));
}
