<script lang="ts">
	import type { Snippet } from "svelte";
	import SectionHeading from "./SectionHeading.svelte";

	let props: { id?: string; children: Snippet } = $props();
</script>

<SectionHeading level={4} {...props} />
