import { createRequire } from "node:module";
import { createShikiTransformer } from "@cofob2/design-system-markdown";
import { bundledLanguagesInfo, createCssVariablesTheme, createHighlighter } from "shiki";

const require = createRequire(import.meta.url);
const theme = createCssVariablesTheme({ name: "css-variables", variablePrefix: "--shiki-", fontStyle: true });
const languageIds = new Map(
	bundledLanguagesInfo.flatMap(({ id, aliases = [] }) => [id, ...aliases].map((n) => [n, id])),
);

/**
 * Create the MDsveX highlighter. The colors are design-system variables, so one output fits both themes.
 * MDsveX calls the highlighter synchronously. Each language loads at its first use.
 */
export async function createCodeHighlighter() {
	const highlighter = await createHighlighter({ themes: [theme], langs: [] });
	const loaded = new Set();

	return function highlightCode(code, { lang, meta, inline }) {
		if (inline) return null;
		const id = languageIds.get(lang.toLowerCase());
		if (lang && !id && lang !== "text") throw new Error(`Unknown code language "${lang}"; use "text" for plain text`);
		if (id && !loaded.has(id)) {
			highlighter.loadLanguageSync(require(`shiki/langs/${id}.mjs`).default);
			loaded.add(id);
		}
		const html = highlighter.codeToHtml(code.replace(/\n$/, ""), {
			lang: id ? lang.toLowerCase() : "text",
			theme: "css-variables",
			structure: "classic",
			meta: { __raw: meta ?? "" },
			transformers: [createShikiTransformer({ showLanguage: Boolean(lang) })],
		});
		return `<!-- svelte-ignore a11y_no_noninteractive_tabindex -->${html}`;
	};
}
