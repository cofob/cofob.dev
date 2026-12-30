<script lang="ts">
	import { resolve } from "$app/paths";
	import { siteSocialImage } from "#lib/blog/catalog.ts";
	import { blogHref } from "#lib/blog/links.ts";
	import { BlueLine, Container, Heading, Inline, Link, Meta, Section, Stack, Text } from "#lib/components/index.ts";
	import PostBrowser from "#lib/components/blog/PostBrowser.svelte";
	import { lineRainbowStore } from "#lib/store.ts";
	import { blogStructuredData } from "#lib/seo/structured-data.ts";
	import type { PageData } from "./$types";

	let { data }: { data: PageData } = $props();
	const languageNames = new Intl.DisplayNames("en", { type: "language" });
</script>

<Meta
	title={data.page > 1 ? `Blog, page ${data.page}` : "Blog"}
	description="Writing and notes from cofob."
	url={blogHref(data.page)}
	structuredData={blogStructuredData(data.posts, siteSocialImage)}
/>

<Container>
	<Section>
		<Stack gap="xl">
			<header>
				<Stack align="center" gap="sm">
					<Heading level={1} size="2xl"><BlueLine rainbow={$lineRainbowStore}>Blog</BlueLine></Heading>
					<Text size="lg" tone="muted">Writing and notes from cofob.</Text>
					<nav aria-label="Blog sections">
						<Inline gap="sm" justify="center">
							<Link href={resolve("/blog/tags")}>Tags</Link>
							<Link href={resolve("/blog/archive")}>Archive</Link>
						</Inline>
					</nav>
					<nav aria-label="Blog feeds">
						<Inline gap="sm" justify="center">
							<Link href={resolve("/rss.xml")}>RSS</Link>
							<Link href={resolve("/atom.xml")}>Atom</Link>
							{#if data.languages.length > 1}
								{#each data.languages as lang (lang)}
									<Link href={resolve("/blog/feeds/[lang]/rss.xml", { lang })}>RSS in {languageNames.of(lang)}</Link>
								{/each}
							{/if}
						</Inline>
					</nav>
				</Stack>
			</header>

			<PostBrowser posts={data.posts} tags={data.tags} page={data.page} pageCount={data.pageCount} total={data.total} />
		</Stack>
	</Section>
</Container>
