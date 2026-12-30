<script lang="ts">
	import { resolve } from "$app/paths";
	import { blogHref, tagHref } from "#lib/blog/links.ts";
	import { preferLanguage } from "#lib/blog/language.ts";
	import { toPostModel } from "#lib/blog/post-model.ts";
	import { searchPosts } from "#lib/blog/search.ts";
	import type { PostSummary, SearchDocument } from "#lib/blog/types.ts";
	import {
		Card,
		EmptyState,
		Inline,
		Pagination,
		SearchResultCard,
		Stack,
		Tag,
		Text,
		TextField,
	} from "#lib/components/index.ts";
	import PostCard from "./PostCard.svelte";

	let {
		lang,
		posts,
		tags,
		selectedTag,
		page,
		pageCount,
		total,
	}: {
		lang: string;
		posts: PostSummary[];
		tags: string[];
		selectedTag?: string;
		page: number;
		pageCount: number;
		total: number;
	} = $props();
	let query = $state("");
	let searchIndex = $state.raw<SearchDocument[] | undefined>();
	let searchLoading = $state(false);
	let searchError = $state(false);
	let searching = $derived(query.trim().length > 0);
	// The search reads all languages. If two versions of a post match, the one in the current language shows.
	let matches = $derived(
		searchPosts(
			(searchIndex ?? []).filter(
				(post) => !selectedTag || post.tags.some((tag) => tagHref(tag) === tagHref(selectedTag)),
			),
			query,
		),
	);
	let searchResults = $derived.by(() => {
		const shown = new Set(
			preferLanguage(
				matches.map(({ post }) => post),
				lang,
			),
		);
		return matches.filter(({ post }) => shown.has(post));
	});

	async function loadSearchIndex() {
		if (searchIndex || searchLoading) return;
		searchLoading = true;
		searchError = false;
		try {
			const response = await fetch(resolve("/blog/search.json"));
			if (!response.ok) throw new Error(`Search index returned ${response.status}`);
			searchIndex = (await response.json()) as SearchDocument[];
		} catch {
			searchError = true;
		} finally {
			searchLoading = false;
		}
	}

	function handleSearch(event: Event) {
		query = (event.currentTarget as HTMLInputElement).value;
		if (query.trim()) void loadSearchIndex();
	}

	function resultModel({ post, section, excerpt }: (typeof searchResults)[number]) {
		const href = resolve("/blog/[slug]", { slug: post.slug });
		return {
			...toPostModel(post, section ? `${href}#${encodeURIComponent(section)}` : href),
			...(excerpt ? { excerpt } : {}),
		};
	}
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- the link helpers use resolved routes -->
{#snippet tagLink(label: string, href: string, current: boolean)}
	<a class="cf-link" data-underline="none" {href} aria-current={current ? "page" : undefined}>
		<Tag tone={current ? "accent" : "neutral"}>{label}</Tag>
	</a>
{/snippet}

<Card variant="outlined" padding="lg">
	<Stack gap="md">
		<TextField
			id="blog-search"
			type="search"
			label="Search posts"
			placeholder="Title, tag, or text"
			bind:value={query}
			oninput={handleSearch}
			autocomplete="off"
		/>

		{#if tags.length > 0}
			<nav aria-label="Filter posts by tag">
				<Inline gap="sm">
					{@render tagLink("All", blogHref({ lang }), !selectedTag)}
					{#each tags as tag (tag)}
						{@render tagLink(tag, tagHref(tag, { lang }), selectedTag === tag)}
					{/each}
				</Inline>
			</nav>
		{/if}
	</Stack>
</Card>

{#if searching}
	<Text size="sm" tone="muted" aria-live="polite">
		{#if searchLoading}
			Loading search index…
		{:else if searchError}
			Search could not be loaded.
		{:else}
			{searchResults.length} {searchResults.length === 1 ? "result" : "results"}
		{/if}
	</Text>

	{#if !searchLoading && !searchError}
		<Stack gap="md">
			{#each searchResults as result (result.post.slug)}
				<SearchResultCard result={resultModel(result)} query={query.trim()} headingLevel={2} />
			{/each}
		</Stack>
	{/if}
{:else if posts.length > 0}
	<Text size="sm" tone="muted">Showing {posts.length} of {total} posts</Text>
	<Stack gap="lg">
		{#each posts as post (post.slug)}
			<PostCard {post} />
		{/each}
	</Stack>

	{#if pageCount > 1}
		<Pagination
			{page}
			totalPages={pageCount}
			getHref={(target) =>
				selectedTag ? tagHref(selectedTag, { page: target, lang }) : blogHref({ page: target, lang })}
			label="Blog pages"
		/>
	{/if}
{:else}
	<EmptyState title="No posts" description="No posts have been published yet." />
{/if}
