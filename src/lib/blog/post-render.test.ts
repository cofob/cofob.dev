import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import PostCard from "#lib/components/blog/PostCard.svelte";
import LatestPostLink from "#lib/components/blog/LatestPostLink.svelte";
import Sticker from "#lib/components/blog/Sticker.svelte";
import { RedFoxVicksy042 } from "@cofob2/design-system-stickers/svelte/red-fox-vicksy";
import CommentThread from "#lib/components/blog/CommentThread.svelte";
import { SearchResultCard } from "@cofob2/design-system-svelte";
import { createBlogContext, createPortableBlogContext } from "./render-mode";
import { simplifyPortableHtml } from "./portable-html";
import type { PostSummary } from "./types";
import CodexStart from "./posts/codex-start.md";
import ExamplePost, { metadata } from "./posts/example-post.md";
import FilamentSettings from "./posts/bambu-lab-p2s-filament-settings.md";

describe("MDsveX post rendering", () => {
	it("renders the draft template as semantic server HTML", () => {
		const output = render(ExamplePost).body;
		expect(metadata.title).toBe("Example blog post");
		expect(metadata.draft).toBe(true);
		expect(output).toContain('id="a-section-heading"');
		expect(output).toContain('<pre class="cf-code-block__pre" role="group" aria-label="ts code" tabindex="0"');
	});

	it("links to sections in the browser and renders plain headings in feeds", () => {
		const browser = render(CodexStart, { context: createBlogContext("ru") }).body;
		expect(browser).toContain(`href="#${encodeURIComponent("до-этого-был-pi-start")}"`);
		expect(browser).toContain('aria-label="Ссылка на раздел"');
		const portable = render(CodexStart, { context: createPortableBlogContext("ru") }).body;
		expect(portable).toContain('<h2 id="до-этого-был-pi-start">');
		expect(portable).not.toContain("cf-markdown__heading");
	});

	it("simplifies highlighted code for feeds", () => {
		const portable = simplifyPortableHtml(render(ExamplePost, { context: createPortableBlogContext() }).body);
		expect(portable).toContain('<pre><code class="language-ts">const supportsMdsvex = true;</code></pre>');
		expect(portable).not.toContain("--shiki");
		expect(portable).not.toContain("<button");
		expect(portable).toContain("Place an image at");
		expect(portable).toContain('alt="Diagram of the blog build"');
		expect(portable.match(/<img/g)).toHaveLength(1);
	});

	it("renders accessible Markdown tables without exposing Svelte directives as text", () => {
		const output = render(FilamentSettings).body;
		expect(output).toContain(
			'<div class="cf-table-container" tabindex="0" role="group" aria-label="Scrollable table"><table class="cf-table">',
		);
		expect(output).not.toContain("svelte-ignore a11y_no_noninteractive_tabindex");
	});

	it("renders published and updated dates without changing the post model", () => {
		const post: PostSummary = {
			slug: "updated-post",
			title: "Updated post",
			description: "A post with a later modification date.",
			published: "2026-01-01T10:00:00+00:00",
			updated: "2026-02-02T10:00:00+00:00",
			lang: "en",
			tags: ["testing"],
			draft: false,
			aliases: [],
			readingMinutes: 1,
			isPublic: true,
		};
		const output = render(PostCard, { props: { post } }).body;
		expect(output).toContain("Published");
		expect(output).toContain("Updated");
		expect(output).toContain('datetime="2026-02-02T10:00:00+00:00"');
	});

	it("renders the compact latest-post link", () => {
		const post: PostSummary = {
			slug: "compact-post",
			title: "A compact post",
			description: "A short description for the compact link.",
			published: "2026-01-01T10:00:00+00:00",
			lang: "en",
			tags: ["testing"],
			draft: false,
			aliases: [],
			readingMinutes: 1,
			isPublic: true,
		};
		const output = render(LatestPostLink, { props: { post } }).body;
		expect(output).toContain('href="/blog/compact-post"');
		expect(output).toContain("Latest post");
		expect(output).toContain("A compact post");
		expect(output).toContain(post.description);
		expect(output).toContain('datetime="2026-01-01T10:00:00+00:00"');
	});

	it("server-renders updated search results with highlighted tags", () => {
		const output = render(SearchResultCard, {
			props: {
				query: "design",
				result: {
					href: "/blog/design-system",
					title: "A design system",
					description: "Shared components",
					published: "1 July 2026",
					publishedAt: "2026-07-01T00:00:00Z",
					updated: "2 July 2026",
					updatedAt: "2026-07-02T00:00:00Z",
					tags: ["design systems"],
				},
			},
		}).body;

		expect(output).toContain('<time datetime="2026-07-01T00:00:00Z">1 July 2026</time>');
		expect(output).toContain('<time datetime="2026-07-02T00:00:00Z">2 July 2026</time>');
		expect(output).toContain('class="cf-tag"');
		expect(output).toContain("<mark>design</mark>");
		expect(output).toContain("systems");
	});

	it("server-renders comment avatars, emoji, and responsive media through DS contracts", () => {
		const output = render(CommentThread, {
			props: {
				lang: "en",
				comments: [
					{
						id: "comment",
						url: "https://social.example/@reader/comment",
						createdAt: "2026-07-10T12:00:00.000Z",
						author: {
							name: "Reader Name",
							acct: "reader@social.example",
							url: "https://social.example/@reader",
							avatar: "https://cdn.example/avatar.png",
						},
						content: [
							{ type: "text", value: "Hello " },
							{ type: "emoji", src: "https://cdn.example/wave.png", alt: ":wave:" },
						],
						sensitive: false,
						attachments: [
							{
								type: "image",
								url: "https://cdn.example/image.jpg",
								description: "A mountain at sunrise",
							},
						],
						replies: [],
					},
				],
			},
		}).body;

		expect(output).toContain('class="cf-avatar"');
		expect(output).toContain('referrerpolicy="no-referrer"');
		expect(output).toContain('class="cf-inline-emoji"');
		expect(output).toContain('class="cf-media-grid"');
		expect(output).toContain('alt="A mountain at sunrise"');
	});

	it("renders the codex-start chat excerpt as semantic server HTML", () => {
		const output = render(CodexStart, { context: createBlogContext("ru") }).body;
		expect(output).toContain('<ol class="cf-chat-thread"');
		expect(output).toContain('aria-label="Мои сообщения о первой версии pi-start"');
		expect(output).toContain('<p class="cf-chat__author"><strong>cofob</strong>');
		expect(output).toContain('class="cf-chat__avatar"');
		expect(output).toContain('alt=""');
		expect(output).toContain("вайб на баше");
		expect(output).toContain("/blog/play_asciinema/?url=%2Fblog%2Fcodex-start%2Fpi-start.64b0f412daf9.cast");
		expect(output).toContain("/blog/play_asciinema/?url=%2Fblog%2Fcodex-start%2Fcodex-start-demo.0607f3aebac2.cast");
		expect(output).toContain('aria-label="Демонстрация codex-start в терминале"');
		expect(output).toContain("Терминальная запись");
		expect(output).not.toContain("data-cf-asciinema-player-stage");
		expect(output).toContain("Открыть запись в плеере");
		expect(output).toContain('class="cf-terminal-code-block"');
		expect(output).toContain('<figure aria-label="Установка codex-start">');
		expect(output).toContain('<figure aria-label="Демонстрация codex-start в терминале">');
		expect(output).toContain('data-language="bash"');
		expect(output).toContain("--proto");
		expect(output).toContain("Installed codex-start 0.1.6");
		expect(output).not.toContain("Загрузка плеера");
		expect(output).toContain('aria-label="Предупреждение"');
		expect(output).toContain("Это вайбкод");
		expect(output).toContain("https://t.me/addstickers/the_gates_of_orgrimmar");
		expect(output).toContain('alt="Персонаж просит завалить ебало"');
		expect(output).toContain("Источник:");
		expect(output).toContain('class="cf-alert" data-tone="info"');
		expect(output).toContain('aria-label="Примечание"');
		expect(output).toContain('class="cf-sticker"');
		expect(output).toContain('src="https://sticks.cfb.wtf/the-gates-of-orgrimmar/005.3de660f58515.webp"');
		expect(output).toContain('alt="Персонаж заявляет, что он не долбоёб"');
		expect(output).toContain('alt="Лис доволен собой"');
		expect(output).toContain("https://t.me/addstickers/PhSilver");
	});

	it("gives a shadow only to opaque stickers", () => {
		const props = { sticker: RedFoxVicksy042, alt: "Fox", sourceName: "Pack", sourceUrl: "https://example.com/" };
		expect(render(Sticker, { props }).body).toContain("--cf-shadow-sm: none");
		expect(render(Sticker, { props: { ...props, opaque: true } }).body).not.toContain("--cf-shadow-sm");
	});

	it("keeps block components out of paragraphs so browsers do not repair the HTML", () => {
		for (const context of [createBlogContext("ru"), createPortableBlogContext("ru")]) {
			const output = render(CodexStart, { context }).body;
			expect(output).not.toMatch(/<p(?:\s[^>]*)?>(?:(?!<\/p>)[^])*<(?:figure|div|blockquote|table|pre)\b/);
		}
	});

	it("renders complex post components as portable HTML when requested", () => {
		const output = render(CodexStart, { context: createPortableBlogContext("ru") }).body.replaceAll(
			/<!--[^]*?-->/g,
			"",
		);
		expect(output).toContain("<blockquote");
		expect(output).toMatch(/<strong[^>]*>Warning!<\/strong>/);
		expect(output).toMatch(/<strong[^>]*>Note:<\/strong>/);
		expect(output).toMatch(/<strong[^>]*>@cofob wrote:<\/strong>/);
		expect(output).toMatch(/вайб на баше<br[^>]*>ужасный\)<br[^>]*>но работает/);
		expect(output).toContain("https://gist.github.com/cofob/4c9a7e2fdd71410fae65005633378a5c");
		expect(output).not.toContain("chat-avatar");
		expect(output).not.toContain('class="recording');
		expect(output).not.toContain("Загрузка плеера");
		expect(output).not.toContain('class="cf-terminal-code-block"');
		expect(output).not.toContain("Copy command");
		expect(output).not.toContain("opens in a new tab");
		expect(output).toContain('src="https://sticks.cfb.wtf/the-gates-of-orgrimmar/005.3de660f58515.webp"');
		expect(output).not.toContain("MesloLGS");
		expect(output).toContain('<figure aria-label="Установка codex-start"><figcaption>');
		expect(output).not.toContain('<figure aria-label="Демонстрация codex-start в терминале">');
		expect(output).toContain("Установка codex-start");
		expect(output).toContain("Installed codex-start 0.1.6");
		expect(output).toContain(
			'href="/blog/play_asciinema/?url=%2Fblog%2Fcodex-start%2Fcodex-start-demo.0607f3aebac2.cast"',
		);
		expect(output).toContain('alt="Персонаж просит завалить ебало"');
		expect(output).toContain("https://t.me/addstickers/the_gates_of_orgrimmar");
	});
});
