<script lang="ts">
	import { resolve } from "$app/paths";
	import { siteSocialImage } from "#lib/blog/catalog.ts";
	import { createCopyController } from "@cofob2/design-system-css";
	import { blogMessages } from "#lib/blog/messages.ts";
	import { setBlogLanguage } from "#lib/blog/render-mode.ts";
	import { formatPostDate } from "#lib/blog/format.ts";
	import {
		Alert,
		Container,
		Heading,
		Inline,
		Link,
		Meta,
		Prose,
		ResponsiveImage,
		Section,
		Stack,
		TableOfContents,
		Tag,
		Text,
	} from "#lib/components/index.ts";
	import Comments from "#lib/components/blog/Comments.svelte";
	import { postStructuredData } from "#lib/seo/structured-data.ts";
	import type { PageData } from "./$types";

	let { data }: { data: PageData } = $props();
	const coverSizes = "(min-width: 800px) 1024px, calc(100vw - 2rem)";
	let Post = $derived(data.Post);
	let messages = $derived(blogMessages(data.post.lang));
	setBlogLanguage(() => data.post.lang);

	function copyButtons(node: HTMLElement) {
		const controller = createCopyController(node);
		return () => controller.destroy();
	}
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- tag links append a query to the resolved blog route -->
<Meta
	title={data.post.title}
	description={data.post.description}
	image={data.post.socialImage ?? siteSocialImage}
	url={resolve("/blog/[slug]", { slug: data.post.slug })}
	type="article"
	lang={data.post.lang}
	published={data.post.published}
	updated={data.post.updated}
	structuredData={postStructuredData(data.post, siteSocialImage)}
/>

<Container>
	<Section>
		<article lang={data.post.lang}>
			<Stack gap="xl">
				{#if !data.post.isPublic}
					<Alert title="Development preview" tone="info">
						This post is {data.post.draft ? "a draft" : "scheduled"}.
					</Alert>
				{/if}

				<header>
					<Stack gap="md">
						<Link href={resolve("/blog")} underline="hover">← {messages.allPosts}</Link>
						<Heading level={1} size="2xl">{data.post.title}</Heading>
						<Text size="lg" tone="muted">{data.post.description}</Text>
						<Inline gap="sm" align="baseline">
							<Text as="span" size="sm" tone="muted">
								{messages.published}
								<time datetime={data.post.published}>
									{formatPostDate(data.post.published, data.post.lang)}
								</time>
							</Text>
							{#if data.post.updated}
								<Text as="span" size="sm" tone="muted">
									{messages.updated}
									<time datetime={data.post.updated}>{formatPostDate(data.post.updated, data.post.lang)}</time>
								</Text>
							{/if}
							<Text as="span" size="sm" tone="muted">{messages.readingTime(data.post.readingMinutes)}</Text>
						</Inline>
						{#if data.post.tags.length > 0}
							<nav aria-label={messages.postTags}>
								<Inline gap="sm">
									{#each data.post.tags as tag (tag)}
										<a
											class="cf-link"
											data-underline="none"
											href={`${resolve("/blog")}?tag=${encodeURIComponent(tag)}`}
										>
											<Tag>{tag}</Tag>
										</a>
									{/each}
								</Inline>
							</nav>
						{/if}
					</Stack>
				</header>

				{#if data.post.cover}
					<ResponsiveImage
						image={{ ...data.post.cover, sizes: coverSizes }}
						darkImage={data.post.coverDark && { ...data.post.coverDark, sizes: coverSizes }}
						priority={!data.post.coverDark}
						fit="cover"
					/>
				{/if}

				{#if data.contents.length > 0}
					<TableOfContents items={data.contents} label={messages.tableOfContents} />
				{/if}

				<Prose size="default" {@attach copyButtons}>
					<Post />
				</Prose>

				{#if data.post.comments}
					<Comments source={data.post.comments} lang={data.post.lang} mode={data.commentMode} initial={data.comments} />
				{/if}
			</Stack>
		</article>
	</Section>
</Container>
