<script lang="ts">
	import { resolve } from "$app/paths";
	import { tagHref } from "#lib/blog/links.ts";
	import { Container, Heading, Link, Meta, Prose, Section, Stack } from "#lib/components/index.ts";
	import type { PageData } from "./$types";

	let { data }: { data: PageData } = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- tagHref uses the resolved route -->
<Meta title="Tags" description="Topics of the cofob.dev blog." url="/blog/tags/" />

<Container>
	<Section>
		<Stack gap="lg">
			<Link href={resolve("/blog")} underline="hover">← All posts</Link>
			<Heading level={1} size="2xl">Tags</Heading>
			<Prose size="default">
				<ul>
					{#each data.tags as { tag, count } (tag)}
						<li><a href={tagHref(tag)}>{tag}</a> — {count} {count === 1 ? "post" : "posts"}</li>
					{/each}
				</ul>
			</Prose>
		</Stack>
	</Section>
</Container>
