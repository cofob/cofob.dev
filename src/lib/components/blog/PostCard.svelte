<script lang="ts">
	import { resolve } from "$app/paths";
	import { toPostModel, type PostModelSource } from "#lib/blog/post-model.ts";
	import { PostCard as DesignSystemPostCard } from "@cofob2/design-system-svelte";

	let {
		post,
		latest = false,
		headingLevel = 2,
	}: { post: PostModelSource; latest?: boolean; headingLevel?: 2 | 3 | 4 } = $props();
	let model = $derived(toPostModel(post, resolve("/blog/[slug]", { slug: post.slug })));
</script>

<!-- The design system labels the card with its title only; the accessible name must include all visible text (WCAG 2.5.3). -->
<DesignSystemPostCard post={model} {headingLevel} data-latest={latest || undefined} aria-label={undefined} />
