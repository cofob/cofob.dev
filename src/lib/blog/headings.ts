import type { TableOfContentsItem } from "@cofob2/design-system-svelte";
import type { PostHeading } from "./types";

const MINIMUM_HEADINGS = 3;

/** Second-level headings with their third-level headings. A short post gets no table of contents. */
export function tableOfContents(headings: PostHeading[]): TableOfContentsItem[] {
	const visible = headings.filter(({ depth }) => depth === 2 || depth === 3);
	if (visible.length < MINIMUM_HEADINGS) return [];
	const items: Array<{ id: string; label: string; children: TableOfContentsItem[] }> = [];
	for (const { id, label, depth } of visible) {
		const parent = items.at(-1);
		if (depth === 3 && parent) parent.children.push({ id, label });
		else items.push({ id, label, children: [] });
	}
	return items;
}
