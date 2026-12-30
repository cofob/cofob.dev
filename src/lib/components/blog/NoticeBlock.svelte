<script lang="ts">
	import { getBlogMessages, getBlogRenderMode } from "#lib/blog/render-mode.ts";
	import { Alert } from "@cofob2/design-system-svelte";
	import type { Snippet } from "svelte";

	let { children, portableTitle = "Note:" }: { children: Snippet; portableTitle?: string } = $props();
	const renderMode = getBlogRenderMode();
	const messages = getBlogMessages();
</script>

{#if renderMode === "portable"}
	<blockquote>
		<p><strong>{portableTitle}</strong></p>
		<div>{@render children()}</div>
	</blockquote>
{:else}
	<Alert title="Note" tone="info" aria-label={messages().note}>{@render children()}</Alert>
{/if}
