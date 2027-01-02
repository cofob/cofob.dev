import { staticAdapter } from "./scripts/static-adapter.js";
import { sveltekit } from "@sveltejs/kit/vite";
import { mdsvex } from "mdsvex";
import { defineConfig } from "vite";
import { blogContentPlugin } from "./scripts/blog-content-plugin.js";
import { MARKDOWN_OPTIONS } from "./scripts/blog-text.js";
import { createCodeHighlighter } from "./scripts/code-highlighter.js";

const buildTime = new Date().toISOString();

export default defineConfig({
	plugins: [
		// Must stay ahead of mdsvex: it rewrites local media references in the Markdown source.
		blogContentPlugin({ buildTime }),
		mdsvex({
			extensions: [".md"],
			components: "#lib/components/blog/markdown/index.ts",
			highlight: await createCodeHighlighter(),
			...MARKDOWN_OPTIONS,
		}),
		sveltekit({
			adapter: staticAdapter(),
			paths: { relative: false },
			compilerOptions: {
				cssHash: ({ css, hash }) => `css-${hash(css)}`,
			},
			...(process.env.BLOG_ASSETS_PREPARED === "1"
				? {
						files: {
							assets: ".blog-build/static",
						},
					}
				: {}),
			inlineStyleThreshold: 1024 * 16,
			prerender: {
				entries: ["*"],
				handleUnseenRoutes({ routes, message }) {
					const unexpected = routes.filter((route) => route !== "/blog/[slug]");
					if (unexpected.length > 0) throw new Error(message);
				},
			},
		}),
	],
	// Posts import sticker components through virtual blog modules that the dependency scanner cannot crawl.
	// Prebundling them on first request would force a full page reload in the dev server.
	optimizeDeps: { exclude: ["@cofob2/design-system-stickers"] },
});
