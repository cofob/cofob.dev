import { compile_text } from "mdsvex/compile";

/** Options that change the text or the heading IDs. The site build and the text analysis must agree on them. */
export const MARKDOWN_OPTIONS = { heading_ids: true, smart_punctuation: true };

const WORDS_PER_MINUTE = 200;

/** Read the plain text of a post by section. Text in component props is not part of it. */
export async function analyzePostText(slug, source) {
	const { text, sections } = await compile_text(source, {
		...MARKDOWN_OPTIONS,
		filename: `${slug}.md`,
		code_blocks: false,
	});
	const words = text.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’_-]*/gu)?.length ?? 0;
	return {
		readingMinutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
		headings: sections
			.filter((section) => section.depth > 0 && section.id)
			.map(({ id, heading, depth }) => ({ id, label: heading, depth })),
		sections: sections.map(({ id, heading, text: body }) => ({ id, heading, text: body })),
	};
}
