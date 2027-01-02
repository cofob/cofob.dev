<script lang="ts">
	import { getBlogMessages, getBlogRenderMode } from "#lib/blog/render-mode.ts";
	import { Heading } from "@cofob2/design-system-svelte";
	import type { Snippet } from "svelte";

	let { level, id, children }: { level: 2 | 3 | 4; id?: string; children: Snippet } = $props();
	const renderMode = getBlogRenderMode();
	const messages = getBlogMessages();
	const sizes = { 2: "xl", 3: "lg", 4: "md" } as const;
</script>

{#if renderMode === "portable" || !id}
	<svelte:element this={`h${level}`} {id}>{@render children()}</svelte:element>
{:else}
	<div class="cf-markdown__heading" data-not-prose>
		<Heading {level} size={sizes[level]} {id}>{@render children()}</Heading>
		<a
			class="cf-markdown__heading-link"
			id={`${id}-link`}
			href={`#${encodeURIComponent(id)}`}
			aria-label={messages().sectionLink}
			aria-labelledby={`${id}-link ${id}`}
		>
			<span aria-hidden="true">#</span>
		</a>
	</div>
{/if}
