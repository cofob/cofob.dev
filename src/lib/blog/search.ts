import type { SearchDocument, SearchPost } from "./types";

const EXCERPT_LENGTH = 180;
const WEIGHTS = { title: 8, tags: 4, description: 2, text: 1 };

export interface SearchHit {
	post: SearchPost;
	/** Heading ID of the section with the match, when only the text of the post matches. */
	section?: string;
	excerpt?: string;
}

/** The result has the same length as the value, so that positions fit the original text. */
function normalize(value: string): string {
	return [...value]
		.map((character) => {
			const lower = character.toLocaleLowerCase();
			return lower.length === character.length ? lower : character;
		})
		.join("")
		.replaceAll("ё", "е");
}

/** Find posts that contain all words of the query. Matches in titles come before matches in the text. */
export function searchPosts(documents: SearchDocument[], query: string): SearchHit[] {
	const terms = [...new Set(normalize(query).split(/\s+/).filter(Boolean))];
	if (terms.length === 0) return [];

	return documents
		.flatMap((document) => {
			const { sections, ...post } = document;
			const metadata = {
				title: normalize(post.title),
				tags: normalize(post.tags.join("\n")),
				description: normalize(post.description),
			};
			const texts = sections.map(({ heading, text }) => normalize(`${heading}\n${text}`));
			let score = 0;
			let inMetadata = true;
			for (const term of terms) {
				const fields = (["title", "tags", "description"] as const).filter((field) => metadata[field].includes(term));
				const inText = texts.some((text) => text.includes(term));
				if (fields.length === 0 && !inText) return [];
				if (fields.length === 0) inMetadata = false;
				score += fields.reduce((sum, field) => sum + WEIGHTS[field], 0) + (inText ? WEIGHTS.text : 0);
			}
			if (inMetadata) return [{ hit: { post } as SearchHit, score }];

			const matches = texts.map((text) => terms.filter((term) => text.includes(term)).length);
			const best = matches.indexOf(Math.max(...matches));
			const { id, heading, text } = sections[best];
			return [{ hit: { post, section: id, excerpt: excerpt(heading, text, terms) }, score }];
		})
		.sort((left, right) => right.score - left.score)
		.map(({ hit }) => hit);
}

function excerpt(heading: string, text: string, terms: string[]): string {
	const plain = text.replaceAll(/\s+/g, " ").trim();
	const normalized = normalize(plain);
	const positions = terms.map((term) => normalized.indexOf(term)).filter((position) => position !== -1);
	const match = positions.length > 0 ? Math.min(...positions) : 0;
	let start = Math.max(0, match - EXCERPT_LENGTH / 3);
	if (start > 0) start = plain.indexOf(" ", start) + 1 || start;
	if (start > match) start = match;
	let end = Math.min(plain.length, start + EXCERPT_LENGTH);
	if (end < plain.length) end = Math.max(plain.lastIndexOf(" ", end), match + 1);
	const part = `${start > 0 ? "…" : ""}${plain.slice(start, end)}${end < plain.length ? "…" : ""}`;
	return heading ? `${heading}: ${part}` : part;
}
