<script lang="ts">
	import { blogHref } from "#lib/blog/links.ts";
	import { siteSocialImage } from "#lib/blog/catalog.ts";
	import { Meta, BlueLine, Container, Heading, Link, Section, Stack, Text } from "#lib/components/index.ts";
	import LatestPostLink from "#lib/components/blog/LatestPostLink.svelte";
	import { homeStructuredData } from "#lib/seo/structured-data.ts";
	import { lineRainbowStore } from "#lib/store.ts";
	import type { PageData } from "./$types";

	let { data }: { data: PageData } = $props();
</script>

<Meta
	title="Home"
	description="cofob's personal website"
	url="/"
	structuredData={homeStructuredData(siteSocialImage)}
/>

<Container>
	<Section data-spacing="lg">
		<Stack align="center" gap="sm">
			<Heading level={1} size="2xl">
				Hi! I'm <BlueLine animate rainbow={$lineRainbowStore}>cofob</BlueLine>.
			</Heading>
			<Text size="lg" tone="muted">Python developer.</Text>
		</Stack>
	</Section>

	{#if data.latestPost}
		<Section>
			<Stack gap="sm">
				<LatestPostLink post={data.latestPost} />
				<Link href={blogHref()} underline="hover">All posts</Link>
			</Stack>
		</Section>
	{/if}
</Container>
