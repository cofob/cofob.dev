<script lang="ts">
	import { page } from "$app/state";
	import { legacyListTarget, type LegacyList } from "#lib/blog/legacy-list.ts";

	let { lang, number = 1, tag, section }: Omit<LegacyList, "number"> & { number?: number } = $props();

	$effect(() => {
		const target = legacyListTarget(page.url.href, { lang, number, tag, section });
		if (target) window.location.replace(target);
	});
</script>
