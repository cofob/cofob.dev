<script lang="ts">
	import { blogHref, tagHref, tagsHref } from "#lib/blog/links.ts";
	import { Container, Heading, Link, Meta, Prose, Section, Stack } from "#lib/components/index.ts";
	import LegacyListQuery from "#lib/components/blog/LegacyListQuery.svelte";
	import LanguageNav from "#lib/components/blog/LanguageNav.svelte";
	import type { PageData } from "./$types";

	let { data }: { data: PageData } = $props();
</script>

<LegacyListQuery lang={data.lang} section="tags" />

<!-- eslint-disable svelte/no-navigation-without-resolve -- the link helpers use resolved routes -->
<Meta
	title="Tags"
	description="Topics of the cofob.dev blog."
	url={tagsHref({ lang: data.lang })}
	alternates={data.languages.map((lang) => ({ lang, path: tagsHref({ lang }) }))}
/>

<Container>
	<Section>
		<Stack gap="lg">
			<Link href={blogHref({ lang: data.lang })} underline="hover">← All posts</Link>
			<Heading level={1} size="2xl">Tags</Heading>
			<LanguageNav languages={data.languages} current={data.lang} getHref={(lang) => tagsHref({ lang })} />
			<Prose size="default">
				<ul>
					{#each data.tags as { tag, count } (tag)}
						<li><a href={tagHref(tag, { lang: data.lang })}>{tag}</a> — {count} {count === 1 ? "post" : "posts"}</li>
					{/each}
				</ul>
			</Prose>
		</Stack>
	</Section>
</Container>
