function escapeHtml(value) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

/** Render fenced code as a labeled, keyboard-focusable scroll region. MDsveX escapes braces in the result. */
export function accessibleCodeHighlighter(code, { lang, inline }) {
	if (inline) return null;
	const language = escapeHtml(lang);
	const label = language ? `Scrollable code example in ${language}` : "Scrollable code example";
	const languageClass = language ? ` class="language-${language}"` : "";
	return `<!-- svelte-ignore a11y_no_noninteractive_tabindex --><pre tabindex="0" role="region" aria-label="${label}"${languageClass}><code${languageClass}>${escapeHtml(code)}</code></pre>`;
}
