import { describe, expect, it } from "vitest";
import { createCodeHighlighter } from "./code-highlighter.js";

const highlight = await createCodeHighlighter();

describe("code highlighting", () => {
	it("renders themed, copyable, and keyboard-focusable code", () => {
		const html = highlight('const a = "<b>";\nlet c;\n', { lang: "ts", meta: 'title="a.ts" {2}', inline: false });
		expect(html).toContain("var(--shiki-token-keyword)");
		expect(html).toContain('data-cf-copy-button=""');
		expect(html).toContain('tabindex="0"');
		expect(html).toContain('aria-label="a.ts"');
		expect(html.match(/data-highlighted/g)).toHaveLength(1);
		expect(html).not.toContain("<b>");
	});

	it("supports aliases and code without a language", () => {
		expect(highlight("echo hi\n", { lang: "sh", meta: "", inline: false })).toContain("--shiki-token");
		expect(highlight("plain\n", { lang: "", meta: "", inline: false })).not.toContain("cf-code-block__language");
	});

	it("leaves code spans alone and rejects a misspelled language", () => {
		expect(highlight("a", { lang: "ts", meta: "", inline: true })).toBeNull();
		expect(() => highlight("a", { lang: "typscript", meta: "", inline: false })).toThrow("Unknown code language");
	});
});
