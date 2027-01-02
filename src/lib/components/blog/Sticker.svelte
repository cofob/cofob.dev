<script lang="ts">
	import { getBlogMessages, getBlogRenderMode } from "#lib/blog/render-mode.ts";
	import { Link, Stack, Text } from "@cofob2/design-system-svelte";
	import type { Component } from "svelte";

	type StickerComponent = Component<{
		alt: string;
		rotation?: -6 | -3 | 0 | 3 | 6;
		style?: string;
	}>;

	let {
		sticker: StickerComponent,
		alt,
		rotation = -3,
		sourceName,
		sourceUrl,
		opaque = false,
	}: {
		sticker: StickerComponent;
		alt: string;
		rotation?: -6 | -3 | 0 | 3 | 6;
		sourceName: string;
		sourceUrl: string;
		/** The image fills its square, such as a photo. Only then it gets a shadow, because the shadow is a square. */
		opaque?: boolean;
	} = $props();
	// The design system adds the shadow to all image stickers. Use `data-transparent` after its next release.
	let style = $derived(opaque ? undefined : "--cf-shadow-sm: none");
	const renderMode = getBlogRenderMode();
	const messages = getBlogMessages();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -->
{#if renderMode === "portable"}
	<figure>
		<StickerComponent {alt} {rotation} />
		<figcaption>{messages().source}: <a href={sourceUrl}>{sourceName}</a></figcaption>
	</figure>
{:else}
	<figure>
		<Stack align="center" gap="xs">
			<StickerComponent {alt} {rotation} {style} />
			<figcaption>
				<Text as="span" size="sm" tone="muted">
					{messages().source}: <Link href={sourceUrl} external rel="noopener noreferrer">{sourceName}</Link>
				</Text>
			</figcaption>
		</Stack>
	</figure>
{/if}
