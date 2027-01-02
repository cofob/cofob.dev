<script lang="ts">
	import { resolve } from "$app/paths";
	import { formatPostDate } from "#lib/blog/format.ts";
	import { archiveHref, blogHref } from "#lib/blog/links.ts";
	import { Container, Heading, Link, Meta, Prose, Section, Stack } from "#lib/components/index.ts";
	import LegacyListQuery from "#lib/components/blog/LegacyListQuery.svelte";
	import LanguageNav from "#lib/components/blog/LanguageNav.svelte";
	import type { PageData } from "./$types";

	let { data }: { data: PageData } = $props();
</script>

<LegacyListQuery lang={data.lang} section="archive" />

<!-- eslint-disable svelte/no-navigation-without-resolve -- the link helpers use resolved routes -->
<Meta
	title="Archive"
	description="All posts of the cofob.dev blog by year."
	url={archiveHref({ lang: data.lang })}
	alternates={data.languages.map((lang) => ({ lang, path: archiveHref({ lang }) }))}
/>

<Container>
	<Section>
		<Stack gap="lg">
			<Link href={blogHref({ lang: data.lang })} underline="hover">← All posts</Link>
			<Heading level={1} size="2xl">Archive</Heading>
			<LanguageNav languages={data.languages} current={data.lang} getHref={(lang) => archiveHref({ lang })} />
			<Prose size="default">
				{#each data.years as { year, posts } (year)}
					<h2>{year}</h2>
					<ul>
						{#each posts as post (post.slug)}
							<li>
								<a href={resolve("/blog/[slug]", { slug: post.slug })} lang={post.lang}>{post.title}</a> —
								<time datetime={post.published}>{formatPostDate(post.published)}</time>
							</li>
						{/each}
					</ul>
				{/each}
			</Prose>
		</Stack>
	</Section>
</Container>
