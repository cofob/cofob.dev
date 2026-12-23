<script lang="ts">
	import { resolve } from "$app/paths";
	import { toPostModel } from "#lib/blog/post-model.ts";
	import type { PostSummary } from "#lib/blog/types.ts";
	import { LatestPostCard } from "@cofob2/design-system-svelte";

	let { post }: { post: PostSummary } = $props();
	let model = $derived(toPostModel(post, resolve("/blog/[slug]", { slug: post.slug })));
</script>

<!-- The design system labels the card with its title only; the accessible name must include all visible text (WCAG 2.5.3). -->
<LatestPostCard post={model} headingLevel={2} aria-label={undefined} />
