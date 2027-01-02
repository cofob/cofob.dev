/** Address of a tag page. Letters of every script stay, so Russian tags keep readable addresses. */
export function tagSlug(tag: string): string {
	return tag
		.normalize("NFC")
		.toLowerCase()
		.replaceAll("+", " plus ")
		.replaceAll("#", " sharp ")
		.replaceAll(/[^\p{L}\p{M}\p{N}]+/gu, "-")
		.replaceAll(/^-+|-+$/g, "");
}
