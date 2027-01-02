<script lang="ts">
	import { tagHref, tagsHref } from "#lib/blog/links.ts";
	import { Container, Heading, Inline, Link, Meta, Section, Stack } from "#lib/components/index.ts";
	import LegacyListQuery from "#lib/components/blog/LegacyListQuery.svelte";
	import LanguageNav from "#lib/components/blog/LanguageNav.svelte";
	import PostBrowser from "#lib/components/blog/PostBrowser.svelte";
	import type { PageData } from "./$types";

	let { data }: { data: PageData } = $props();
	let path = $derived(tagHref(data.tag));
</script>

<LegacyListQuery lang={data.lang} section="tag" number={data.page} tag={data.tag} />

<!-- eslint-disable svelte/no-navigation-without-resolve -- tagHref uses the resolved route -->
<Meta
	title={data.page > 1 ? `${data.tag}, page ${data.page}` : data.tag}
	description={`Posts about ${data.tag} in the cofob.dev blog.`}
	url={tagHref(data.tag, { page: data.page, lang: data.lang })}
	alternates={data.page > 1 ? [] : data.languages.map((lang) => ({ lang, path: tagHref(data.tag, { lang }) }))}
/>
<svelte:head>
	<link rel="alternate" type="application/rss+xml" title={`cofob.dev blog: ${data.tag} RSS`} href={`${path}rss.xml`} />
	<link
		rel="alternate"
		type="application/atom+xml"
		title={`cofob.dev blog: ${data.tag} Atom`}
		href={`${path}atom.xml`}
	/>
</svelte:head>

<Container>
	<Section>
		<Stack gap="xl">
			<header>
				<Stack gap="sm">
					<Link href={tagsHref({ lang: data.lang })} underline="hover">← All tags</Link>
					<Heading level={1} size="2xl">{data.tag}</Heading>
					<nav aria-label="Tag feeds">
						<Inline gap="sm">
							<Link href={`${path}rss.xml`}>RSS</Link>
							<Link href={`${path}atom.xml`}>Atom</Link>
						</Inline>
					</nav>
				</Stack>
			</header>

			<LanguageNav languages={data.languages} current={data.lang} getHref={(lang) => tagHref(data.tag, { lang })} />

			<PostBrowser
				lang={data.lang}
				posts={data.posts}
				tags={data.tags}
				selectedTag={data.tag}
				page={data.page}
				pageCount={data.pageCount}
				total={data.total}
			/>
		</Stack>
	</Section>
</Container>
