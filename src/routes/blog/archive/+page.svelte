<script lang="ts">
	import { resolve } from "$app/paths";
	import { formatPostDate } from "#lib/blog/format.ts";
	import { Container, Heading, Link, Meta, Prose, Section, Stack } from "#lib/components/index.ts";
	import type { PageData } from "./$types";

	let { data }: { data: PageData } = $props();
</script>

<Meta title="Archive" description="All posts of the cofob.dev blog by year." url="/blog/archive/" />

<Container>
	<Section>
		<Stack gap="lg">
			<Link href={resolve("/blog")} underline="hover">← All posts</Link>
			<Heading level={1} size="2xl">Archive</Heading>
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
