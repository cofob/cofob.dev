<script lang="ts">
	import { blogHref } from "#lib/blog/links.ts";
	import { Alert, Container, Heading, Link, Section, Stack } from "@cofob2/design-system-svelte";
	import AsciinemaPlayer from "#lib/components/blog/AsciinemaPlayer.svelte";
	import { browser } from "$app/env";
	import { page } from "$app/state";
	import { getAsciinemaPageData } from "#lib/blog/asciinema.ts";

	let data = $derived(browser ? getAsciinemaPageData(page.url) : undefined);
</script>

<svelte:head>
	<title>Terminal recording — cofob.dev</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Container>
	<Section>
		<article>
			<Stack gap="lg">
				<Link href={blogHref()}>← All posts</Link>
				<Heading level={1} size="2xl">Terminal recording</Heading>
				{#if data?.source}
					<AsciinemaPlayer src={data.source} label="Terminal recording" directFallback />
				{:else if data}
					<Alert title="Recording unavailable" tone="danger">{data.error}</Alert>
				{/if}
				<noscript>Enable JavaScript to play this terminal recording.</noscript>
			</Stack>
		</article>
	</Section>
</Container>
