import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { SLUG_PATTERN, readSourcePosts } from "./blog-content.js";

function localTimestamp(date) {
	const pad = (value) => String(Math.abs(value)).padStart(2, "0");
	const offset = -date.getTimezoneOffset();
	const local = new Date(date.getTime() + offset * 60_000).toISOString().slice(0, 19);
	return `${local}${offset < 0 ? "-" : "+"}${pad(Math.trunc(offset / 60))}:${pad(offset % 60)}`;
}

/** Create a draft post and its media directory. A translation takes the tags and the series of the original. */
export async function createPost({ root = process.cwd(), slug, title, lang = "en", translationOf, now = new Date() }) {
	if (!slug || !SLUG_PATTERN.test(slug)) throw new Error("The slug must be lower-kebab-case, for example my-new-post");
	if (!title?.trim()) throw new Error('A title is necessary: --title "My new post"');
	const posts = readSourcePosts(root, now.toISOString(), true);
	const owner = posts.find((post) => post.slug === slug || post.aliases.includes(slug));
	if (owner) throw new Error(`${slug} is already used by ${owner.slug}.md`);

	const directory = path.resolve(root, "src/lib/blog/posts");
	const lines = [
		`title: ${JSON.stringify(title.trim())}`,
		'description: "TODO"',
		`published: ${localTimestamp(now)}`,
		`lang: ${lang}`,
	];
	let tags = [];
	let original;
	if (translationOf) {
		original = posts.find((post) => post.slug === translationOf);
		if (!original) throw new Error(`There is no post ${translationOf}`);
		const key = original.translationKey ?? original.slug;
		const translation = posts.find(
			(post) =>
				(post.slug === original.slug || post.translationKey === key) && post.lang.toLowerCase() === lang.toLowerCase(),
		);
		if (translation) throw new Error(`${translation.slug}.md is already in ${lang}`);
		tags = original.tags;
		lines.push(`translationKey: ${key}`);
		if (original.series)
			lines.push(`series: ${JSON.stringify(original.series)}`, `seriesOrder: ${original.seriesOrder}`);
	}
	lines.push(`tags: ${JSON.stringify(tags)}`, "draft: true");

	const file = path.join(directory, `${slug}.md`);
	await writeFile(file, `---\n${lines.join("\n")}\n---\n\nTODO\n`, { flag: "wx" });
	const assets = path.resolve(root, "static/blog", slug);
	await mkdir(assets, { recursive: true });

	const changed = [file];
	if (original && !original.translationKey) {
		const originalFile = path.join(directory, `${original.slug}.md`);
		const source = await readFile(originalFile, "utf8");
		const updated = source.replace(/^---\r?\n/, (start) => `${start}translationKey: ${original.slug}\n`);
		if (matter(updated).data.translationKey !== original.slug) throw new Error(`Could not update ${originalFile}`);
		await writeFile(originalFile, updated);
		changed.push(originalFile);
	}
	return { changed, assets };
}
