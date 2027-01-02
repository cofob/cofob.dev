<script lang="ts">
	import { resolve } from "$app/paths";
	import { siteSocialImage } from "#lib/blog/catalog.ts";
	import { languageName } from "#lib/blog/format.ts";
	import { archiveHref, blogHref, tagsHref } from "#lib/blog/links.ts";
	import { BlueLine, Container, Heading, Inline, Link, Meta, Section, Stack, Text } from "#lib/components/index.ts";
	import LegacyListQuery from "#lib/components/blog/LegacyListQuery.svelte";
	import LanguageNav from "#lib/components/blog/LanguageNav.svelte";
	import PostBrowser from "#lib/components/blog/PostBrowser.svelte";
	import { lineRainbowStore } from "#lib/store.ts";
	import { blogStructuredData } from "#lib/seo/structured-data.ts";
	import type { PageData } from "./$types";

	let { data }: { data: PageData } = $props();
	const languageNames = new Intl.DisplayNames("en", { type: "language" });
	let title = $derived(
		[
			"Blog",
			...(data.lang === "en" ? [] : [languageName(data.lang)]),
			...(data.page > 1 ? [`page ${data.page}`] : []),
		].join(", "),
	);
</script>

<LegacyListQuery lang={data.lang} section="blog" number={data.page} />

<!-- eslint-disable svelte/no-navigation-without-resolve -- the link helpers use resolved routes -->
<Meta
	{title}
	description="Writing and notes from cofob."
	url={blogHref({ page: data.page, lang: data.lang })}
	alternates={data.page > 1 ? [] : data.languages.map((lang) => ({ lang, path: blogHref({ lang }) }))}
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
							<Link href={tagsHref({ lang: data.lang })}>Tags</Link>
							<Link href={archiveHref({ lang: data.lang })}>Archive</Link>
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

			<LanguageNav languages={data.languages} current={data.lang} getHref={(lang) => blogHref({ lang })} />

			<PostBrowser
				lang={data.lang}
				posts={data.posts}
				tags={data.tags}
				page={data.page}
				pageCount={data.pageCount}
				total={data.total}
			/>
		</Stack>
	</Section>
</Container>
