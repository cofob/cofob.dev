<script lang="ts">
	import { languageName } from "#lib/blog/format.ts";
	import { TabNav } from "@cofob2/design-system-svelte";

	let { languages, current, getHref }: { languages: string[]; current: string; getHref: (lang: string) => string } =
		$props();
	let links = $derived(
		languages.map((lang) => ({ label: languageName(lang), href: getHref(lang), current: lang === current })),
	);
</script>

{#if languages.length > 1}
	<TabNav label="Post language" {links} />
{/if}
