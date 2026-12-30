import type { AnyNode } from "domhandler";
import { parseDocument } from "htmlparser2";

/** Replace highlighted code blocks with basic HTML, because feeds have no styles and no copy buttons. */
export function simplifyCodeBlocks(html: string): string {
	const document = parseDocument(html, { withStartIndices: true, withEndIndices: true });
	let result = "";
	let position = 0;

	function visit(nodes: AnyNode[]) {
		for (const node of nodes) {
			if (!("attribs" in node)) continue;
			if (!(node.attribs.class ?? "").split(/\s+/).includes("cf-code-block")) {
				visit(node.children);
				continue;
			}
			const code = find(node.children, "code");
			if (!code || node.startIndex === null || node.endIndex === null) continue;
			const title = findClass(node.children, "cf-code-block__title");
			const language = node.attribs["data-language"];
			const caption = title ? `<p><strong>${escapeHtml(textOf(title))}</strong></p>` : "";
			result += `${html.slice(position, node.startIndex)}${caption}<pre><code${
				language && language !== "text" ? ` class="language-${escapeHtml(language)}"` : ""
			}>${escapeHtml(textOf(code))}</code></pre>`;
			position = node.endIndex + 1;
		}
	}

	visit(document.children);
	return result + html.slice(position);
}

function find(nodes: AnyNode[], name: string): AnyNode | undefined {
	return search(nodes, (node) => "name" in node && node.name === name);
}

function findClass(nodes: AnyNode[], name: string): AnyNode | undefined {
	return search(nodes, (node) => "attribs" in node && node.attribs.class === name);
}

function search(nodes: AnyNode[], matches: (node: AnyNode) => boolean): AnyNode | undefined {
	for (const node of nodes) {
		if (matches(node)) return node;
		const found = "children" in node ? search(node.children, matches) : undefined;
		if (found) return found;
	}
}

function textOf(node: AnyNode): string {
	if (node.type === "text") return node.data;
	return "children" in node ? node.children.map(textOf).join("") : "";
}

function escapeHtml(value: string): string {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
