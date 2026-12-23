<script lang="ts">
	import { TerminalCodeBlock as DesignSystemTerminalCodeBlock } from "@cofob2/design-system-svelte";
	import type { TerminalCodeEntry } from "@cofob2/design-system-css";
	import { getBlogRenderMode } from "#lib/blog/render-mode.ts";

	let {
		entries,
		label = "Terminal",
		prompt = "$",
	}: {
		entries: readonly TerminalCodeEntry[];
		label?: string;
		prompt?: string;
	} = $props();

	const renderMode = getBlogRenderMode();
</script>

{#if renderMode === "portable"}
	<figure aria-label={label}>
		<figcaption>{label}</figcaption>
		{#each entries as entry, index (`${entry.command}:${index}`)}
			<pre><code>{prompt} {entry.command}{entry.output === undefined ? "" : `\n${entry.output}`}</code></pre>
		{/each}
	</figure>
{:else}
	<figure aria-label={label}>
		<DesignSystemTerminalCodeBlock {entries} {label} {prompt} />
	</figure>
{/if}
